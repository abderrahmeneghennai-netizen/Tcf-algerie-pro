#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { SeedService } from '../src/v4/services/SeedService.js';
import { ExercisePackImportService } from '../src/v4/services/ExercisePackImportService.js';
import { ExerciseService } from '../src/v4/services/ExerciseService.js';
import { ProgressService } from '../src/v4/services/ProgressService.js';
import { ExpressionEcriteService } from '../src/v4/services/ExpressionEcriteService.js';
import { ExpressionOraleService } from '../src/v4/services/ExpressionOraleService.js';
import { CorrectionEcriteService } from '../src/v4/services/CorrectionEcriteService.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCHEMA_PATH = path.join(ROOT, 'database', 'schema-v4.sql');

class NodeSqliteAdapter {
  constructor() {
    this.db = new DatabaseSync(':memory:');
    const rawSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    const cleanSql = rawSql.replace(/^\s*PRAGMA\b[^;]*;\s*/gim, '').trim();
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec(cleanSql);
  }

  async query(statement, values = []) {
    const stmt = this.db.prepare(statement);
    return { values: stmt.all(...values) };
  }

  async run(statement, values = []) {
    const stmt = this.db.prepare(statement);
    const info = stmt.run(...values);
    return { changes: { changes: info.changes, lastId: Number(info.lastInsertRowid || 0) } };
  }

  async execute(statement) {
    this.db.exec(statement);
    return { changes: { changes: 0 } };
  }

  async transaction(callback) {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = await callback(this);
      this.db.exec('COMMIT;');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }
  }

  close() {
    this.db.close();
  }
}

test('V4 services integration against exact 14-table SQLite schema', async (t) => {
  const db = new NodeSqliteAdapter();
  t.after(() => db.close());

  // 1. Verify exact 14 tables
  const tablesRes = await db.query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  );
  assert.equal(tablesRes.values.length, 14);

  // 2. Seed + 6 batches import & pack_versions fast-skip
  const seed = new SeedService(db);
  const importer = new ExercisePackImportService(db);

  const s1 = await seed.ensureInitialContent();
  assert.equal(s1.skipped, false);
  const b1 = await importer.importInitialBatch();
  const b2 = await importer.importSecondBatch();
  const b3 = await importer.importThirdBatch();
  const b4 = await importer.importFourthBatch();
  const b5 = await importer.importFifthBatch();
  const b6 = await importer.importSixthBatch();

  assert.equal(b1.imported, 30);
  assert.equal(b2.imported, 500);
  assert.equal(b3.imported, 500);
  assert.equal(b4.imported, 100);
  assert.equal(b5.imported, 100);
  assert.equal(b6.imported, 28);

  // Second startup pass must skip all packs via pack_versions checksums
  const s2 = await seed.ensureInitialContent();
  assert.equal(s2.skipped, true);
  assert.equal((await importer.importInitialBatch()).skipped, true);
  assert.equal((await importer.importSecondBatch()).skipped, true);
  assert.equal((await importer.importThirdBatch()).skipped, true);
  assert.equal((await importer.importFourthBatch()).skipped, true);
  assert.equal((await importer.importFifthBatch()).skipped, true);
  assert.equal((await importer.importSixthBatch()).skipped, true);

  // Ambiguous collègue sentence must not remain anywhere in batch-003
  const legacyCollegue = await db.query(
    "SELECT COUNT(*) AS total FROM exercices WHERE enonce LIKE '%collègue avec ___ je travaille%'"
  );
  assert.equal(Number(legacyCollegue.values[0].total), 0);

  // 3. Verify EE & EO services across A1..C2 and audio_path persistence
  const ee = new ExpressionEcriteService(db);
  const eo = new ExpressionOraleService(db);
  const a1Ee = await ee.listSubjects('A1');
  const c2Ee = await ee.listSubjects('C2');
  const a1Eo = await eo.listSubjects('A1');
  const c2Eo = await eo.listSubjects('C2');
  assert.ok(a1Ee.length >= 1 && Number(a1Ee[0].duree_minutes) > 0);
  assert.ok(c2Ee.length >= 1);
  assert.ok(a1Eo.length >= 1);
  assert.ok(c2Eo.length >= 1);

  await eo.saveProduction({
    subject: a1Eo[0],
    transcript: '',
    audioPath: 'file:///data/user/0/dz.tcfalgerie.pro/files/tcf-eo/sample.webm',
    selfAssessment: 'Satisfaisant'
  });
  const eoProds = await eo.listProductions(10);
  assert.equal(eoProds.length, 1);
  assert.equal(eoProds[0].audio_path, 'file:///data/user/0/dz.tcfalgerie.pro/files/tcf-eo/sample.webm');

  // 4. CorrectionEcriteService: paragraph count + decimal/time punctuation preservation
  const corrector = new CorrectionEcriteService();
  const analysis = corrector.analyzeLocally({
    text: 'Bonjour, il est 10:30 et il fait 12,5 degrés.\n\nPar conséquent, tout va bien.',
    subject: a1Ee[0]
  });
  assert.ok(analysis.corrected.includes('10:30'));
  assert.ok(analysis.corrected.includes('12,5'));
  assert.equal(analysis.evaluation[1].label, 'Organisation visible');

  // 5. ExerciseService editorial filter (excludeBulkPacks) + locked progression A1->A2 + spaced repetition + favoris
  const exSvc = new ExerciseService(db);
  const prog = new ProgressService(db);

  const initialProg = await prog.getLevelProgress();
  assert.equal(initialProg.find((l) => l.level === 'A1').unlocked, true);
  assert.equal(initialProg.find((l) => l.level === 'A2').unlocked, false);

  const modsRes = await db.query("SELECT id, code FROM modules WHERE code IN ('GRAM', 'CE', 'CO')");
  const modMap = Object.fromEntries(modsRes.values.map((m) => [m.code, m.id]));

  const gramA1 = await exSvc.getNextBatch({ moduleId: modMap.GRAM, level: 'A1', limit: 6, excludeBulkPacks: true });
  assert.equal(gramA1.length, 6);

  // Favorite toggle + list
  assert.equal(await prog.isFavorite(gramA1[0].id), false);
  assert.equal(await prog.toggleFavorite(gramA1[0].id), true);
  assert.equal(await prog.isFavorite(gramA1[0].id), true);
  assert.equal((await prog.listFavorites()).length, 1);

  // Record 5 A1 answers: 4 correct, 1 incorrect -> 80% >= 70% -> A2 unlocks!
  for (let i = 0; i < 5; i += 1) {
    const item = gramA1[i];
    const isCorrect = i !== 0; // first wrong (due immediately), next 4 correct (+1 day)
    await prog.recordAnswer({
      exercise: item,
      questionSnapshot: { stable_id: item.stable_id, module_code: 'GRAM', niveau: item.niveau, enonce: item.enonce, bonne_reponse: item.bonne_reponse },
      answer: isCorrect ? item.bonne_reponse : 'mauvaise',
      isCorrect,
      elapsedSeconds: 5
    });
  }

  const afterProg = await prog.getLevelProgress();
  assert.equal(afterProg.find((l) => l.level === 'A1').passed, true);
  assert.equal(afterProg.find((l) => l.level === 'A2').unlocked, true);
  assert.equal(afterProg.find((l) => l.level === 'B1').unlocked, false);

  const globalStats = await prog.getModuleStats(modMap.GRAM);
  assert.equal(globalStats.niveau_estime, 'A2');

  // Spaced repetition: item 0 was answered wrongly -> due immediately
  const dueCount = await prog.getDueReviewCount({ moduleId: modMap.GRAM, level: 'A1' });
  assert.equal(dueCount, 1);
  const dueList = await prog.listDueReviewExercises({ moduleId: modMap.GRAM, level: 'A1' });
  assert.equal(dueList[0].id, gramA1[0].id);

  // Verify excludeBulkPacks excludes lot 002 & 003 for B1
  const b1TotalAll = await exSvc.getAvailableCount({ moduleId: modMap.GRAM, level: 'B1', excludeBulkPacks: false });
  const b1TotalEditorial = await exSvc.getAvailableCount({ moduleId: modMap.GRAM, level: 'B1', excludeBulkPacks: true });
  assert.ok(b1TotalAll > b1TotalEditorial + 300);

  // 6. Confirm zero external network URLs inside src/v4/app for offline readiness
  const appFiles = ['index.html', 'main.js', 'style.css'].map((f) =>
    fs.readFileSync(path.join(ROOT, 'src', 'v4', 'app', f), 'utf8')
  );
  for (const content of appFiles) {
    assert.equal(/fetch\s*\(\s*['"]https?:/i.test(content), false);
    assert.equal(/<script[^>]+src=['"]https?:/i.test(content), false);
  }
});
