import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { SeedService } from '../src/v4/services/SeedService.js';
import { ExercisePackImportService } from '../src/v4/services/ExercisePackImportService.js';
import { SECTIONS, loadSection, score, formatTime } from '../src/v4/services/MockExam.js';

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync('database/schema-v4.sql', 'utf8').replace(/^\s*PRAGMA\b[^;]*;\s*/gim, ''));
const db = {
  query: async (s, v = []) => ({ values: sqlite.prepare(s).all(...v) }),
  run: async (s, v = []) => { const r = sqlite.prepare(s).run(...v); return { changes: { changes: r.changes, lastId: Number(r.lastInsertRowid) } }; },
  execute: async (s) => sqlite.exec(s),
  transaction: async (fn) => { sqlite.exec('BEGIN'); try { const r = await fn(db); sqlite.exec('COMMIT'); return r; } catch (e) { sqlite.exec('ROLLBACK'); throw e; } }
};
await new SeedService(db).ensureInitialContent();
const packs = new ExercisePackImportService(db);
for (const f of ['importInitialBatch', 'importSecondBatch', 'importThirdBatch', 'importFourthBatch', 'importFifthBatch', 'importSixthBatch']) await packs[f]();

for (const section of SECTIONS) {
  const questions = await loadSection(db, section);
  const levels = questions.reduce((a, q) => ({ ...a, [q.niveau]: (a[q.niveau] || 0) + 1 }), {});
  console.log(section.code, questions.length + '/' + section.total, JSON.stringify(levels));
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  assert.ok(questions.length > 0);
  assert.equal(score(questions, new Map(questions.map((q) => [q.id, q.bonne_reponse]))), questions.length);
  assert.equal(score(questions, new Map()), 0);
}
assert.equal(formatTime(35 * 60_000), '35:00');
assert.equal(formatTime(-5), '00:00');
