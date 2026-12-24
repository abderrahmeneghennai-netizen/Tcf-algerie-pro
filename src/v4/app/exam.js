import { SECTIONS, loadSection, score, formatTime } from '../services/MockExam.js';

const make = (tag, text = '', className = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
};

/** Ajoute le bouton « Examen blanc » et gère l'écran d'examen. N'écrit rien dans la progression. */
export function initMockExam({ database, content, speak, stopSpeaking }) {
  const anchor = document.querySelector('#modulesTitle');
  if (!anchor) return;
  const launch = make('button', '⏱ Examen blanc TCF Canada (compréhension)', 'subscription-continue');
  launch.type = 'button';
  anchor.after(launch);

  let screen = null;
  let timer = null;
  let run = 0;

  function close() {
    run += 1;
    clearInterval(timer);
    stopSpeaking();
    screen?.remove();
    screen = null;
    document.body.style.overflow = '';
  }

  function view(...nodes) {
    screen.replaceChildren(...nodes);
    screen.scrollTop = 0;
  }

  function button(label, action, className = 'answer-button') {
    const node = make('button', label, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function open() {
    close();
    screen = make('section', '', 'exam-screen');
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    document.body.append(screen);
    document.body.style.overflow = 'hidden';
    view(
      make('h2', 'Examen blanc TCF Canada'),
      make('p', 'Compréhension orale puis compréhension écrite. Chaque épreuve est chronométrée et chaque audio ne peut être écouté qu’une fois. À la fin du temps, on passe automatiquement à la suite.'),
      make('p', 'Entraînement non officiel : le résultat est un nombre de bonnes réponses, pas un score TCF.'),
      button('Commencer', () => start(0, []), 'subscription-continue'),
      button('Retour', close)
    );
  }

  async function start(position, results) {
    const token = run;
    const section = SECTIONS[position];
    view(make('p', 'Préparation de l’épreuve…'));
    let questions;
    try {
      questions = await loadSection(database, section);
    } catch (error) {
      console.error('[TCF] Examen blanc', error);
      questions = [];
    }
    if (token !== run) return;
    if (!questions.length) {
      view(make('p', 'Impossible de préparer cette épreuve.'), button('Fermer', close));
      return;
    }
    const answers = new Map();
    const played = new Set();
    const end = Date.now() + section.minutes * 60_000;
    let index = 0;
    let finished = false;
    const clock = make('strong', formatTime(end - Date.now()), 'exam-clock');

    const finish = () => {
      if (finished || token !== run) return;
      finished = true;
      clearInterval(timer);
      stopSpeaking();
      const done = [...results, { name: section.name, good: score(questions, answers), total: questions.length }];
      if (position + 1 < SECTIONS.length) {
        start(position + 1, done);
        return;
      }
      view(make('h2', 'Résultats'),
        ...done.map((r) => make('p', r.name + ' : ' + r.good + ' / ' + r.total + ' bonnes réponses')),
        button('Fermer', close, 'subscription-continue'));
    };

    const show = async () => {
      stopSpeaking();
      const current = index;
      const q = questions[current];
      const body = make('div');
      view(
        clock,
        make('p', section.name + ' · Question ' + (current + 1) + ' / ' + questions.length),
        body,
        button(current + 1 < questions.length ? 'Question suivante' : 'Terminer l’épreuve', () => {
          if (current + 1 < questions.length) { index += 1; show(); } else finish();
        }, 'subscription-continue'),
        button('Quitter l’examen', () => { if (window.confirm('Quitter l’examen ? Les réponses seront perdues.')) close(); })
      );
      const stale = () => token !== run || finished || current !== index;
      try {
        if (section.code === 'CE') {
          const support = await content.getWrittenSupport(q.support_ecrit_id);
          if (stale()) return;
          body.append(make('h3', support.titre), make('p', support.texte_contenu));
        } else {
          const audio = await content.getAudio(q.audio_id);
          if (stale()) return;
          const listen = button('▶ Écouter (une seule fois)', async () => {
            played.add(q.id);
            listen.disabled = true;
            listen.textContent = 'Écoute utilisée';
            try {
              await speak(audio.transcription);
            } catch (error) {
              if (stale()) return;
              played.delete(q.id);
              listen.disabled = false;
              listen.textContent = 'Lecture impossible, réessayer';
            }
          }, 'subscription-continue');
          if (played.has(q.id)) { listen.disabled = true; listen.textContent = 'Écoute utilisée'; }
          body.append(listen);
        }
      } catch (error) {
        console.error('[TCF] Support introuvable', error);
        body.append(make('p', 'Support indisponible pour cette question.'));
      }
      body.append(make('p', q.enonce));
      const choices = q.options.map((option) => {
        const choice = button(option, () => {
          answers.set(q.id, option);
          choices.forEach((c) => c.classList.toggle('is-chosen', c === choice));
        });
        choice.classList.toggle('is-chosen', answers.get(q.id) === option);
        return choice;
      });
      body.append(...choices);
    };

    timer = setInterval(() => {
      clock.textContent = formatTime(end - Date.now());
      if (Date.now() >= end) finish();
    }, 500);
    show();
  }

  launch.addEventListener('click', open);
}
