/**
 * TCF ALGÉRIE PRO V4.0 — Historique, statistiques, répétition espacée,
 * favoris et progression verrouillée A1 → C2.
 * Utilise exclusivement les tables existantes du schéma SQLite V4 validé.
 */

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const LEVEL_PASS_MIN_ATTEMPTS = 5;
export const LEVEL_PASS_MIN_RATE = 0.7;

const SPACED_INTERVAL_DAYS = [1, 3, 7, 14, 30];

export function computeNextReviewAt(consecutiveSuccesses, isCorrect, now = new Date()) {
  const baseMs = now instanceof Date ? now.getTime() : Date.now();
  if (!isCorrect) {
    return new Date(baseMs).toISOString();
  }
  const idx = Math.min(Math.max(Number(consecutiveSuccesses) - 1, 0), SPACED_INTERVAL_DAYS.length - 1);
  const days = SPACED_INTERVAL_DAYS[idx];
  return new Date(baseMs + days * 86_400_000).toISOString();
}

function buildLevelProgressFromRows(rows) {
  const byLevel = new Map(CEFR_LEVELS.map((lvl) => [lvl, { attempts: 0, correct: 0 }]));
  for (const row of rows ?? []) {
    if (byLevel.has(row.niveau)) {
      byLevel.set(row.niveau, {
        attempts: Number(row.attempts ?? 0),
        correct: Number(row.correct ?? 0)
      });
    }
  }

  const summary = [];
  let prevPassed = true;

  for (let i = 0; i < CEFR_LEVELS.length; i += 1) {
    const level = CEFR_LEVELS[i];
    const stats = byLevel.get(level);
    const rate = stats.attempts > 0 ? stats.correct / stats.attempts : 0;
    const passed = stats.attempts >= LEVEL_PASS_MIN_ATTEMPTS && rate >= LEVEL_PASS_MIN_RATE;
    const unlocked = i === 0 ? true : prevPassed;
    const prevLevel = i > 0 ? CEFR_LEVELS[i - 1] : null;

    let reason;
    if (i === 0) {
      reason = passed
        ? 'Palier A1 validé : A2 est débloqué.'
        : `Niveau de départ ouvert · ${Math.max(0, LEVEL_PASS_MIN_ATTEMPTS - stats.attempts)} exercice(s) restants (seuil 70 %).`;
    } else if (unlocked) {
      reason = passed
        ? `Palier ${level} validé (${Math.round(rate * 100)} %).`
        : `Débloqué après validation de ${prevLevel} · ${stats.attempts}/${LEVEL_PASS_MIN_ATTEMPTS} tentés.`;
    } else {
      reason = `Verrouillé : réussissez ${prevLevel} (≥ ${LEVEL_PASS_MIN_ATTEMPTS} questions et ≥ ${Math.round(LEVEL_PASS_MIN_RATE * 100)} %).`;
    }

    summary.push({
      level,
      unlocked,
      passed,
      attempts: stats.attempts,
      correct: stats.correct,
      rate,
      requiredAttempts: LEVEL_PASS_MIN_ATTEMPTS,
      requiredRate: LEVEL_PASS_MIN_RATE,
      reason
    });

    prevPassed = unlocked && passed;
  }

  return summary;
}

export class ProgressService {
  constructor(database) {
    this.database = database;
  }

  async recordAnswer({
    exercise,
    questionSnapshot,
    answer,
    isCorrect,
    elapsedSeconds = 0,
    nextReviewAt = null
  }) {
    if (!exercise || !Number.isInteger(exercise.id) || !Number.isInteger(exercise.module_id)) {
      throw new TypeError('Un exercice valide est requis.');
    }
    if (typeof questionSnapshot !== 'object' || questionSnapshot === null) {
      throw new TypeError('Le snapshot de la question est obligatoire.');
    }
    if (!Number.isInteger(elapsedSeconds) || elapsedSeconds < 0) {
      throw new RangeError('Le temps passé doit être un entier positif ou nul.');
    }

    const correct = isCorrect ? 1 : 0;
    const snapshotJson = JSON.stringify(questionSnapshot);

    return this.database.transaction(async (db) => {
      const prevStatResult = await db.query(
        'SELECT consecutive_succes FROM user_exercise_stats WHERE exercice_id = ? LIMIT 1',
        [exercise.id]
      );
      const prevConsecutive = Number(prevStatResult.values?.[0]?.consecutive_succes ?? 0);
      const nextConsecutive = isCorrect ? prevConsecutive + 1 : 0;
      const resolvedNextReviewAt = nextReviewAt ?? computeNextReviewAt(nextConsecutive, Boolean(isCorrect));

      await db.run(
        `INSERT INTO user_history
          (exercice_id, question_snapshot_json, reponse_donnee, est_correct, temps_passe_secondes)
         VALUES (?, ?, ?, ?, ?)`,
        [exercise.id, snapshotJson, answer ?? null, correct, elapsedSeconds]
      );

      await db.run(
        `INSERT INTO user_exercise_stats
          (exercice_id, derniere_vue, nombre_essais, nombre_succes,
           consecutive_succes, prochaine_revision)
         VALUES (?, datetime('now'), 1, ?, ?, ?)
         ON CONFLICT(exercice_id) DO UPDATE SET
           derniere_vue = datetime('now'),
           nombre_essais = user_exercise_stats.nombre_essais + 1,
           nombre_succes = user_exercise_stats.nombre_succes + excluded.nombre_succes,
           consecutive_succes = CASE
             WHEN ? = 1 THEN user_exercise_stats.consecutive_succes + 1
             ELSE 0
           END,
           prochaine_revision = excluded.prochaine_revision`,
        [exercise.id, correct, correct, resolvedNextReviewAt, correct]
      );

      const levelRows = await db.query(
        `SELECT e.niveau AS niveau,
                COUNT(*) AS attempts,
                COALESCE(SUM(h.est_correct), 0) AS correct
         FROM user_history h
         INNER JOIN exercices e ON e.id = h.exercice_id
         GROUP BY e.niveau`
      );
      const levelProgress = buildLevelProgressFromRows(levelRows.values);
      const highestUnlocked = [...levelProgress].reverse().find((item) => item.unlocked)?.level ?? 'A1';

      await db.run(
        `INSERT INTO user_global_stats
          (module_id, total_tentees, total_reussies, niveau_estime)
         VALUES (?, 1, ?, ?)
         ON CONFLICT(module_id) DO UPDATE SET
           total_tentees = user_global_stats.total_tentees + 1,
           total_reussies = user_global_stats.total_reussies + excluded.total_reussies,
           niveau_estime = excluded.niveau_estime`,
        [exercise.module_id, correct, highestUnlocked]
      );

      return {
        nextReviewAt: resolvedNextReviewAt,
        consecutiveSuccesses: nextConsecutive,
        highestUnlocked,
        levelProgress
      };
    });
  }

  async getLevelProgress() {
    const result = await this.database.query(
      `SELECT e.niveau AS niveau,
              COUNT(*) AS attempts,
              COALESCE(SUM(h.est_correct), 0) AS correct
       FROM user_history h
       INNER JOIN exercices e ON e.id = h.exercice_id
       GROUP BY e.niveau`
    );
    return buildLevelProgressFromRows(result.values);
  }

  async getModuleLevelStats(moduleId, level) {
    const result = await this.database.query(
      `SELECT COUNT(*) AS total_tentees,
              COALESCE(SUM(h.est_correct), 0) AS total_reussies
       FROM user_history h
       INNER JOIN exercices e ON e.id = h.exercice_id
       WHERE e.module_id = ? AND e.niveau = ?`,
      [moduleId, level]
    );
    const row = result.values?.[0];
    return {
      module_id: moduleId,
      niveau: level,
      total_tentees: Number(row?.total_tentees ?? 0),
      total_reussies: Number(row?.total_reussies ?? 0)
    };
  }

  async listHistory({ limit = 50, offset = 0 } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
    const safeOffset = Math.max(Number(offset) || 0, 0);
    const result = await this.database.query(
      `SELECT h.*, e.stable_id, e.module_id, e.niveau
       FROM user_history h
       INNER JOIN exercices e ON e.id = h.exercice_id
       ORDER BY h.id DESC
       LIMIT ? OFFSET ?`,
      [safeLimit, safeOffset]
    );
    return result.values ?? [];
  }

  async getModuleStats(moduleId) {
    const result = await this.database.query(
      `SELECT module_id, total_tentees, total_reussies, niveau_estime
       FROM user_global_stats WHERE module_id = ? LIMIT 1`,
      [moduleId]
    );
    return result.values?.[0] ?? null;
  }

  async isFavorite(exerciseId) {
    const result = await this.database.query(
      `SELECT 1 AS present FROM favoris WHERE exercice_id = ? LIMIT 1`,
      [exerciseId]
    );
    return Boolean(result.values?.[0]?.present);
  }

  async setFavorite(exerciseId) {
    return this.database.run(
      `INSERT OR IGNORE INTO favoris (exercice_id) VALUES (?)`,
      [exerciseId]
    );
  }

  async removeFavorite(exerciseId) {
    return this.database.run(
      `DELETE FROM favoris WHERE exercice_id = ?`,
      [exerciseId]
    );
  }

  async toggleFavorite(exerciseId) {
    const exists = await this.isFavorite(exerciseId);
    if (exists) {
      await this.removeFavorite(exerciseId);
      return false;
    }
    await this.setFavorite(exerciseId);
    return true;
  }

  async listFavorites() {
    const result = await this.database.query(
      `SELECT e.*, f.date_ajout, m.code AS module_code, m.name AS module_name
       FROM favoris f
       INNER JOIN exercices e ON e.id = f.exercice_id
       INNER JOIN modules m ON m.id = e.module_id
       WHERE e.is_archived = 0
       ORDER BY f.date_ajout DESC, f.id DESC`
    );
    return result.values ?? [];
  }

  async listDueReviewExercises({
    moduleId = null,
    level = null,
    limit = 10,
    nowIso = new Date().toISOString()
  } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const params = [nowIso];
    let filterSql = '';
    if (Number.isInteger(moduleId) && moduleId > 0) {
      filterSql += ' AND e.module_id = ?';
      params.push(moduleId);
    }
    if (CEFR_LEVELS.includes(level)) {
      filterSql += ' AND e.niveau = ?';
      params.push(level);
    }
    params.push(safeLimit);

    const result = await this.database.query(
      `SELECT e.*, p.code AS pack_code, p.is_premium,
              m.code AS module_code, m.name AS module_name,
              ues.consecutive_succes, ues.prochaine_revision, ues.nombre_essais
       FROM user_exercise_stats ues
       INNER JOIN exercices e ON e.id = ues.exercice_id
       INNER JOIN modules m ON m.id = e.module_id
       INNER JOIN packs p ON p.id = e.pack_id
       WHERE e.is_archived = 0
         AND p.is_premium = 0
         AND ues.prochaine_revision IS NOT NULL
         AND ues.prochaine_revision <= ?${filterSql}
       ORDER BY ues.prochaine_revision ASC, ues.consecutive_succes ASC, e.id ASC
       LIMIT ?`,
      params
    );
    return result.values ?? [];
  }

  async getDueReviewCount({ moduleId = null, level = null, nowIso = new Date().toISOString() } = {}) {
    const params = [nowIso];
    let filterSql = '';
    if (Number.isInteger(moduleId) && moduleId > 0) {
      filterSql += ' AND e.module_id = ?';
      params.push(moduleId);
    }
    if (CEFR_LEVELS.includes(level)) {
      filterSql += ' AND e.niveau = ?';
      params.push(level);
    }
    const result = await this.database.query(
      `SELECT COUNT(*) AS total
       FROM user_exercise_stats ues
       INNER JOIN exercices e ON e.id = ues.exercice_id
       INNER JOIN packs p ON p.id = e.pack_id
       WHERE e.is_archived = 0
         AND p.is_premium = 0
         AND ues.prochaine_revision IS NOT NULL
         AND ues.prochaine_revision <= ?${filterSql}`,
      params
    );
    return Number(result.values?.[0]?.total ?? 0);
  }
}
