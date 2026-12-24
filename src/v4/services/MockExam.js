/** Examen blanc TCF Canada : compréhension orale puis écrite, chronométrées. */
export const SECTIONS = Object.freeze([
  { code: 'CO', name: 'Compréhension orale', total: 39, minutes: 35 },
  { code: 'CE', name: 'Compréhension écrite', total: 39, minutes: 60 }
]);
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const clean = (v) => String(v ?? '').toLocaleLowerCase('fr').replace(/\s+/g, ' ').trim();

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Choisit des questions sans doublon, réparties entre les niveaux, du plus facile au plus difficile. */
export function pickQuestions(rows, total, random = Math.random) {
  const seen = new Set();
  const byLevel = new Map(LEVELS.map((l) => [l, []]));
  for (const row of shuffle([...rows], random)) {
    let options;
    try { options = JSON.parse(row.options_json); } catch { continue; }
    if (!Array.isArray(options) || options.length < 2 || !options.some((o) => clean(o) === clean(row.bonne_reponse))) continue;
    // Deux questions avec les mêmes choix et la même réponse sont considérées identiques.
    const keys = [clean(row.enonce) + '|' + (row.audio_id ?? row.support_ecrit_id),
      options.map(clean).sort().join('|') + '>' + clean(row.bonne_reponse)];
    if (keys.some((k) => seen.has(k))) continue;
    keys.forEach((k) => seen.add(k));
    byLevel.get(row.niveau)?.push({ ...row, options: shuffle([...options], random) });
  }
  const picked = [];
  const queues = [...byLevel.values()];
  while (picked.length < total && queues.some((q) => q.length)) {
    for (const queue of queues) if (queue.length && picked.length < total) picked.push(queue.shift());
  }
  return picked.sort((a, b) => LEVELS.indexOf(a.niveau) - LEVELS.indexOf(b.niveau));
}

export async function loadSection(database, section) {
  const result = await database.query(
    `SELECT e.id, e.niveau, e.enonce, e.options_json, e.bonne_reponse, e.audio_id, e.support_ecrit_id
     FROM exercices e INNER JOIN modules m ON m.id = e.module_id
     WHERE m.code = ? AND e.is_archived = 0 AND e.options_json IS NOT NULL
       AND (CASE WHEN m.code = 'CO' THEN e.audio_id ELSE e.support_ecrit_id END) IS NOT NULL`,
    [section.code]
  );
  return pickQuestions(result.values ?? [], section.total);
}

export function score(questions, answers) {
  return questions.filter((q) => answers.has(q.id) && clean(answers.get(q.id)) === clean(q.bonne_reponse)).length;
}

export function formatTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
