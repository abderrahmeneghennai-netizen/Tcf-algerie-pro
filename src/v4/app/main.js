import './style.css';
import { initSettings, getSpeechRate, isWelcomeSoundEnabled } from './settings.js';
import { initReminder } from './reminder.js';
import schemaSql from '../../../database/schema-v4.sql?raw';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { sqliteDatabase } from '../database/SQLiteDatabase.js';
import { ExerciseService } from '../services/ExerciseService.js';
import { ProgressService } from '../services/ProgressService.js';
import { SeedService } from '../services/SeedService.js';
import { ExercisePackImportService } from '../services/ExercisePackImportService.js';
import { ContentService } from '../services/ContentService.js';
import { ExpressionOraleService } from '../services/ExpressionOraleService.js';
import { ExpressionEcriteService } from '../services/ExpressionEcriteService.js';
import { CorrectionEcriteService } from '../services/CorrectionEcriteService.js';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition as NativeSpeechRecognition } from '@capacitor-community/speech-recognition';

const el = {
  statusCard: document.querySelector('#statusCard') || document.querySelector('.status-card'),
  title: document.querySelector('#statusTitle'),
  message: document.querySelector('#statusMessage'),
  technical: document.querySelector('#technicalMessage'),
  dot: document.querySelector('#statusDot'),
  panel: document.querySelector('#exercisePanel'),
  chapter: document.querySelector('#chapterLabel'),
  favoriteToggle: document.querySelector('#favoriteToggleButton'),
  question: document.querySelector('#questionText'),
  answers: document.querySelector('#answers'),
  feedback: document.querySelector('#feedback'),
  next: document.querySelector('#nextButton'),
  progress: document.querySelector('#progressLabel'),
  score: document.querySelector('#scoreLabel'),
  historyButton: document.querySelector('#historyButton'),
  historyPanel: document.querySelector('#historyPanel'),
  historyList: document.querySelector('#historyList'),
  favoritesButton: document.querySelector('#favoritesButton'),
  favoritesPanel: document.querySelector('#favoritesPanel'),
  favoritesList: document.querySelector('#favoritesList'),
  favoritesCountLabel: document.querySelector('#favoritesCountLabel'),
  exerciseTitle: document.querySelector('#exerciseTitle'),
  levelChip: document.querySelector('#levelChip'),
  progressionSummary: document.querySelector('#progressionSummary'),
  dueReviewCount: document.querySelector('#dueReviewCount'),
  dueReviewButton: document.querySelector('#dueReviewButton'),
  editorialFilterToggle: document.querySelector('#editorialFilterToggle'),
  moduleCards: document.querySelectorAll('[data-module]'),
  writingPanel: document.querySelector('#writingPanel'),
  writingSubject: document.querySelector('#writingSubjectSelect'),
  writingTaskLabel: document.querySelector('#writingTaskLabel'),
  writingPrompt: document.querySelector('#writingPrompt'),
  writingGuidance: document.querySelector('#writingGuidance'),
  writingAnswer: document.querySelector('#writingAnswer'),
  writingWordCount: document.querySelector('#writingWordCount'),
  writingWordHint: document.querySelector('#writingWordHint'),
  writingSelfAssessment: document.querySelector('#writingSelfAssessment'),
  writingSave: document.querySelector('#writingSaveButton'),
  writingAnalyze: document.querySelector('#writingAnalyzeButton'),
  writingCorrectionPanel: document.querySelector('#writingCorrectionPanel'),
  writingCorrectionSummary: document.querySelector('#writingCorrectionSummary'),
  writingCorrectionsList: document.querySelector('#writingCorrectionsList'),
  writingEvaluationList: document.querySelector('#writingEvaluationList'),
  writingSuggestionsList: document.querySelector('#writingSuggestionsList'),
  writingCorrectedText: document.querySelector('#writingCorrectedText'),
  writingApplyCorrections: document.querySelector('#writingApplyCorrections'),
  writingApplyConfirm: document.querySelector('#writingApplyConfirm'),
  writingApplyConfirmYes: document.querySelector('#writingApplyConfirmYes'),
  writingApplyConfirmNo: document.querySelector('#writingApplyConfirmNo'),
  writingSaveStatus: document.querySelector('#writingSaveStatus'),
  writingProductionsToggle: document.querySelector('#writingProductionsToggle'),
  writingProductionsPanel: document.querySelector('#writingProductionsPanel'),
  writingProductionsList: document.querySelector('#writingProductionsList'),
  oralPanel: document.querySelector('#oralPanel'),
  oralSubject: document.querySelector('#oralSubjectSelect'),
  oralDuration: document.querySelector('#oralDuration'),
  oralPrompt: document.querySelector('#oralPrompt'),
  oralRecord: document.querySelector('#oralRecordButton'),
  oralStop: document.querySelector('#oralStopButton'),
  oralRecordStatus: document.querySelector('#oralRecordStatus'),
  oralPlayback: document.querySelector('#oralPlayback'),
  oralTranscript: document.querySelector('#oralTranscript'),
  oralSpeech: document.querySelector('#oralSpeechButton'),
  oralSpeechStop: document.querySelector('#oralSpeechStopButton'),
  oralSpeechStatus: document.querySelector('#oralSpeechStatus'),
  oralSelfAssessment: document.querySelector('#oralSelfAssessment'),
  oralSave: document.querySelector('#oralSaveButton'),
  oralSaveStatus: document.querySelector('#oralSaveStatus'),
  oralProductionsToggle: document.querySelector('#oralProductionsToggle'),
  oralProductionsPanel: document.querySelector('#oralProductionsPanel'),
  oralProductionsList: document.querySelector('#oralProductionsList'),
  questionCard: document.querySelector('.question-card'),
  progressLine: document.querySelector('.progress-line'),
  levelButtons: document.querySelectorAll('[data-level]'),
  readingSupport: document.querySelector('#readingSupport'),
  readingTitle: document.querySelector('#readingTitle'),
  readingText: document.querySelector('#readingText'),
  audioSupport: document.querySelector('#audioSupport'),
  audioTitle: document.querySelector('#audioTitle'),
  audioPlay: document.querySelector('#audioPlayButton'),
  audioStop: document.querySelector('#audioStopButton'),
  audioStatus: document.querySelector('#audioStatus'),
  transcriptionButton: document.querySelector('#transcriptionButton'),
  audioTranscript: document.querySelector('#audioTranscript'),
  examProfileCards: document.querySelectorAll('[data-exam-profile]'),
  examProfileTitle: document.querySelector('#examProfileTitle'),
  examProfileBreakdown: document.querySelector('#examProfileBreakdown'),
  examProfileTotal: document.querySelector('#examProfileTotal'),
  bankCompletePanel: document.querySelector('#bankCompletePanel'),
  bankCompleteTitle: document.querySelector('#bankCompleteTitle'),
  bankCompleteMessage: document.querySelector('#bankCompleteMessage'),
  bankFeedbackButton: document.querySelector('#bankFeedbackButton'),
  restartModuleButton: document.querySelector('#restartModuleButton'),
  feedbackType: document.querySelector('#feedbackType'),
  feedbackRating: document.querySelector('#feedbackRating'),
  feedbackMessage: document.querySelector('#feedbackMessage'),
  feedbackShareButton: document.querySelector('#feedbackShareButton'),
  feedbackStatus: document.querySelector('#feedbackStatus'),
  feedbackExport: document.querySelector('#feedbackExport'),
  feedbackSection: document.querySelector('#feedbackSection'),
  subscriptionModal: document.querySelector('#subscriptionModal'),
  subscriptionClose: document.querySelector('#subscriptionClose'),
  subscriptionStatus: document.querySelector('#subscriptionStatus'),
  paymentProof: document.querySelector('#paymentProof'),
  paymentProofPhoto: document.querySelector('#paymentProofPhoto'),
  paymentPhotoName: document.querySelector('#paymentPhotoName'),
  paymentShareButton: document.querySelector('#paymentShareButton')
};

const exercises = new ExerciseService(sqliteDatabase);
const progress = new ProgressService(sqliteDatabase);
const content = new ContentService(sqliteDatabase);
const oralService = new ExpressionOraleService(sqliteDatabase);
const writingService = new ExpressionEcriteService(sqliteDatabase);
const correctionService = new CorrectionEcriteService();

const moduleIds = {};
let activeModule = 'GRAM';
let activeLevel = 'A1';
let activeExamProfile = 'canada';
let moduleId = null;
let batch = [];
let index = 0;
let answered = false;
let correct = 0;
let attempted = 0;
let startedAt = 0;
let currentAudio = null;
let audioPlaybackToken = 0;
let audioStopPromise = Promise.resolve();
let oralSubjects = [];
let currentOralSubject = null;
let writingSubjects = [];
let currentWritingSubject = null;
let mediaRecorder = null;
let mediaStream = null;
let recordedChunks = [];
let recognition = null;
let recognitionStopTimer = null;
let recognitionGeneration = 0;
let oralStopRequested = false;
let recordedAudioUrl = null;
let recordedAudioBlob = null;
let cachedLevelProgress = [];
let reviewMode = false;
let editorialFilterOnly = false;
let paymentPhotoFile = null;
const PAYMENT_CAMERA_STATE_KEY = 'tcf-payment-camera-pending';

function status(kind, heading, detail, diagnostic = '') {
  if (el.title) el.title.textContent = heading;
  if (el.message) el.message.textContent = detail;
  if (el.technical) el.technical.textContent = diagnostic;
  if (el.dot) el.dot.className = 'status-dot ' + kind;
  if (el.statusCard) el.statusCard.hidden = kind === 'success';
}

function normalize(value) {
  return String(value ?? '').trim().toLocaleLowerCase('fr');
}

const TCF_UPDATE_MANIFEST_URL = 'https://github.com/abderrahmeneghennai-netizen/Tcf-algerie-pro/releases/download/apk-v4-latest/version.json';
const TCF_UPDATE_APK_URL = 'https://github.com/abderrahmeneghennai-netizen/Tcf-algerie-pro/releases/download/apk-v4-latest/TCF-Pro.apk';

async function checkForAppUpdate() {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  try {
    // Lire le vrai versionCode Android installé (et non une constante du code).
    const installedInfo = await App.getInfo();
    const installedCode = Number(installedInfo?.build);
    if (!Number.isInteger(installedCode) || installedCode < 1) return;

    const response = await fetch(TCF_UPDATE_MANIFEST_URL + '?t=' + Date.now(), {
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return;
    const remote = await response.json();
    const remoteCode = Number(remote?.versionCode);
    if (!Number.isInteger(remoteCode) || remoteCode <= installedCode) return;
    const modal = document.querySelector('#appUpdateModal');
    const message = document.querySelector('#appUpdateMessage');
    const install = document.querySelector('#appUpdateInstall');
    const later = document.querySelector('#appUpdateLater');
    if (!modal || !install || !later) return;
    if (message) message.textContent = 'La version ' + String(remote.versionName || 'récente') + ' de TCF Pro est disponible. Installez-la pour profiter des améliorations.';
    modal.hidden = false;
    install.onclick = async () => {
      install.disabled = true;
      try {
        await Browser.open({ url: TCF_UPDATE_APK_URL });
      } catch (error) {
        console.warn('[TCF Pro] Ouverture du téléchargement impossible', error);
        window.location.href = TCF_UPDATE_APK_URL;
      } finally {
        install.disabled = false;
      }
    };
    later.onclick = () => { modal.hidden = true; };
  } catch (error) {
    console.info('[TCF Pro] Vérification de mise à jour indisponible', error);
  }
}

const EXAM_PROFILES = {
  canada: {
    name: 'TCF Canada',
    rows: [
      'Compréhension orale : 39 questions · 35 minutes',
      'Compréhension écrite : 39 questions · 60 minutes',
      'Expression écrite : 3 tâches · 60 minutes',
      'Expression orale : 3 tâches · 12 minutes'
    ],
    total: 'Durée totale : 2 h 47 · Seuil recommandé : B2+'
  },
  quebec: {
    name: 'TCF Québec',
    rows: [
      'Compréhension orale : 29 questions · 25 minutes',
      'Compréhension écrite : 29 questions · 45 minutes',
      'Expression écrite : 3 tâches · 60 minutes',
      'Expression orale : 3 tâches · 12 minutes'
    ],
    total: 'Durée totale : 2 h 22 · Compétences modulaires'
  },
  irn: {
    name: 'TCF IRN',
    rows: [
      'Compréhension orale : 20 questions · 20 minutes',
      'Compréhension écrite : 20 questions · 20 minutes',
      'Expression écrite : 3 tâches · 30 minutes',
      'Expression orale : 3 tâches · 10 minutes'
    ],
    total: 'Durée totale : 1 h 20 · Niveaux visés A2 / B1 / B2'
  },
  public: {
    name: 'TCF Tout Public',
    rows: [
      'Compréhension orale : 29 questions · 25 minutes',
      'Maîtrise des structures de la langue : 18 questions · 15 minutes',
      'Compréhension écrite : 29 questions · 45 minutes',
      'Épreuves complémentaires EE / EO selon inscription'
    ],
    total: 'Durée tronc commun : 1 h 25 · A1 à C2'
  }
};

function updateExamProfile(profileCode) {
  if (!EXAM_PROFILES[profileCode]) return;
  activeExamProfile = profileCode;
  const profile = EXAM_PROFILES[profileCode];
  if (el.examProfileTitle) el.examProfileTitle.textContent = 'Parcours ' + profile.name + ' sélectionné';
  if (el.examProfileBreakdown) {
    el.examProfileBreakdown.replaceChildren();
    profile.rows.forEach((row) => {
      const item = document.createElement('li');
      item.textContent = row;
      el.examProfileBreakdown.append(item);
    });
  }
  if (el.examProfileTotal) el.examProfileTotal.textContent = profile.total;
  el.examProfileCards.forEach((card) => {
    const selected = card.dataset.examProfile === profileCode;
    card.classList.toggle('selected-profile', selected);
    card.setAttribute('aria-pressed', String(selected));
  });
}

async function shareFeedback() {
  const message = el.feedbackMessage?.value.trim() || '';
  const category = el.feedbackType?.value || 'Avis général';
  const rating = el.feedbackRating?.value || 'Non renseignée';
  if (!message) {
    el.feedbackStatus.textContent = 'Écris un court message avant de partager ton avis.';
    el.feedbackMessage?.focus();
    return;
  }
  const profileName = EXAM_PROFILES[activeExamProfile]?.name || 'Non sélectionné';
  const report = [
    'Avis TCF ALGÉRIE PRO V4.0',
    'Parcours : ' + profileName,
    'Compétence : ' + activeModule,
    'Niveau : ' + activeLevel,
    'Catégorie : ' + category,
    'Note : ' + rating,
    'Message : ' + message
  ].join('\n');
  if (el.feedbackExport) {
    el.feedbackExport.value = report;
    el.feedbackExport.hidden = true;
  }
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Avis TCF ALGÉRIE PRO', text: report });
      el.feedbackStatus.textContent = "Le menu de partage a été ouvert. Choisis l’application à utiliser pour nous transmettre ton avis.";
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(report);
      el.feedbackStatus.textContent = 'Avis copié. Tu peux le coller dans ton application de messagerie ou ton e-mail.';
    } else {
      el.feedbackExport.hidden = false;
      el.feedbackExport.focus();
      el.feedbackExport.select();
      el.feedbackStatus.textContent = "La fonction de partage n’est pas disponible. Le texte est affiché ci-dessous pour être copié.";
    }
  } catch (error) {
    if (error?.name === 'AbortError') {
      el.feedbackStatus.textContent = 'Partage annulé. Ton message est toujours disponible dans le formulaire.';
    } else {
      el.feedbackExport.hidden = false;
      el.feedbackStatus.textContent = 'Partage indisponible. Le texte de ton avis est affiché ci-dessous.';
      console.warn('[TCF V4.0] Partage de l’avis indisponible', error);
    }
  }
}

function formatProductionDate(value) {
  if (!value) return 'Date non disponible';
  const normalized = String(value).includes('T') ? String(value) : String(value).replace(' ', 'T') + 'Z';
  const date = new Date(normalized);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatSubjectLabel(subject, idx, fallbackPrefix) {
  const code = String(subject?.stable_code || '');
  const taskMatch = code.match(/tache(\d+)/i);
  if (taskMatch) {
    const tail = code.split('-').slice(3).join(' ');
    return 'Tâche ' + taskMatch[1] + (tail ? ' — ' + tail : ' (' + subject.niveau + ')');
  }
  if (/^(EE|EO)-BRIDGE/i.test(code)) {
    return fallbackPrefix + ' ' + (idx + 1) + ' — Pont ' + subject.niveau;
  }
  const snippet = String(subject?.consigne || '').trim().slice(0, 44);
  return fallbackPrefix + ' ' + (idx + 1) + ' (' + subject.niveau + ')' + (snippet ? ' — ' + snippet + '…' : '');
}

function updateScore() {
  el.score.textContent = correct + ' bonne(s) réponse(s) sur ' + attempted + ' (' + activeLevel + ')';
}

let frenchTtsLanguagePromise = null;
async function getFrenchTtsLanguage() {
  if (!frenchTtsLanguagePromise) {
    frenchTtsLanguagePromise = (async () => {
      const supported = await TextToSpeech.isLanguageSupported({ lang: 'fr-FR' });
      if (supported.supported) return 'fr-FR';
      const available = await TextToSpeech.getSupportedLanguages();
      const frenchLanguage = (available.languages || []).find((language) => /^fr([_-]|$)/i.test(language));
      if (!frenchLanguage) {
        throw new Error('Aucune voix française n’est proposée par le moteur vocal Android.');
      }
      return frenchLanguage;
    })().catch((error) => {
      frenchTtsLanguagePromise = null;
      throw error;
    });
  }
  return frenchTtsLanguagePromise;
}

let welcomeMessagePlayed = false;

async function playWelcomeMessage() {
  if (welcomeMessagePlayed || !isWelcomeSoundEnabled() || !Capacitor?.isNativePlatform?.()) return;
  welcomeMessagePlayed = true;
  try {
    // Ne pas attendre les vérifications de langue : elles retardent le tout premier son.
    // Le moteur Android reçoit immédiatement la demande avec la langue française standard.
    await TextToSpeech.speak({
      text: 'Bienvenue sur TCF Pro !',
      lang: 'fr-FR',
      rate: 0.92,
      pitch: 1.08,
      volume: 1
    });
  } catch (error) {
    console.warn('[TCF V4.0] Message de bienvenue indisponible', error);
  }
}

async function stopAudio() {
  audioPlaybackToken += 1;
  if (el.audioPlay) el.audioPlay.disabled = false;
  audioStopPromise = (async () => {
    try {
      await TextToSpeech.stop();
    } catch (error) {
      console.warn('[TCF V4.0] Arrêt audio non confirmé', error);
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorer
      }
    }
  })();
  await audioStopPromise;
  if (el.audioStatus && currentAudio) {
    el.audioStatus.textContent = 'Lecture arrêtée. Vous pouvez relancer l’écoute.';
  }
}

async function playAudio() {
  const audioToPlay = currentAudio;
  if (!audioToPlay?.transcription) return;
  const requestToken = ++audioPlaybackToken;
  el.audioPlay.disabled = true;
  el.audioStatus.textContent = 'Préparation de la lecture audio…';
  try {
    await audioStopPromise;
    try {
      await TextToSpeech.stop();
    } catch (error) {
      console.warn('[TCF V4.0] Réinitialisation audio non confirmée', error);
    }
    if (requestToken !== audioPlaybackToken) return;
    const language = await getFrenchTtsLanguage();
    if (requestToken !== audioPlaybackToken) return;
    await TextToSpeech.speak({
      text: audioToPlay.transcription,
      lang: language,
      rate: getSpeechRate(),
      pitch: 1,
      volume: 1
    });
    if (requestToken === audioPlaybackToken) {
      el.audioStatus.textContent = 'Écoute terminée. Vous pouvez réécouter le document.';
    }
  } catch (error) {
    if (requestToken === audioPlaybackToken) {
      console.error('[TCF V4.0] Lecture native impossible', error);
      el.audioStatus.textContent = 'La lecture audio a échoué : ' + String(error?.message || error);
    }
  } finally {
    el.audioPlay.disabled = false;
  }
}

async function refreshFavoriteButton(item) {
  if (!el.favoriteToggle) return;
  if (!item?.id) {
    el.favoriteToggle.hidden = true;
    return;
  }
  el.favoriteToggle.hidden = false;
  const fav = await progress.isFavorite(item.id);
  el.favoriteToggle.classList.toggle('is-favorite', fav);
  el.favoriteToggle.setAttribute('aria-pressed', String(fav));
  el.favoriteToggle.textContent = fav ? '★ Favori' : '☆ Favori';
}

async function refreshFavoritesCount() {
  try {
    const items = await progress.listFavorites();
    if (el.favoritesButton) el.favoritesButton.textContent = 'Mes favoris (' + items.length + ')';
    if (el.favoritesCountLabel) el.favoritesCountLabel.textContent = items.length + (items.length > 1 ? ' favoris' : ' favori');
  } catch {
    // Non critique
  }
}

async function refreshDueReviewBanner() {
  if (!el.dueReviewCount || !el.dueReviewButton) return;
  try {
    const dueCount = await progress.getDueReviewCount({ moduleId, level: activeLevel });
    el.dueReviewCount.textContent = 'Révisions du jour (' + activeModule + ' ' + activeLevel + ') : ' + dueCount;
    el.dueReviewButton.hidden = dueCount === 0 && !reviewMode;
    el.dueReviewButton.textContent = reviewMode ? 'Quitter le mode révision' : 'Réviser maintenant';
  } catch {
    el.dueReviewCount.textContent = 'Révisions du jour : 0';
    el.dueReviewButton.hidden = true;
  }
}

async function displayQuestion() {
  const item = batch[index];
  if (!item) return;
  await stopAudio();
  answered = false;
  startedAt = Date.now();
  el.chapter.textContent = (reviewMode ? '🔁 Révision espacée · ' : '') + item.chapitre + ' · Difficulté ' + item.difficulte + '/5';
  await refreshFavoriteButton(item);

  if (item.support_ecrit_id && activeModule === 'CE') {
    const support = await content.getWrittenSupport(item.support_ecrit_id);
    if (!support) throw new Error('Le texte de compréhension écrite est introuvable.');
    el.readingTitle.textContent = support.titre;
    el.readingText.textContent = support.texte_contenu;
    el.readingSupport.hidden = false;
  } else {
    el.readingSupport.hidden = true;
    el.readingTitle.textContent = '';
    el.readingText.textContent = '';
  }

  if (activeModule === 'CO' && item.audio_id) {
    currentAudio = await content.getAudio(item.audio_id);
    if (!currentAudio?.transcription) throw new Error('Le support audio de compréhension orale est introuvable.');
    const audioTitles = {
      'co-b1-dialogue-gare': 'À la gare : acheter un billet',
      'co-b1-message-centre-sportif': 'Message du centre sportif',
      'co-b2-interview-teletravail': 'Interview : organiser le télétravail',
      'co-b2-reportage-mobilite': 'Reportage : un nouveau plan de mobilité'
    };
    el.audioTitle.textContent = audioTitles[currentAudio.stable_code] || item.chapitre || 'Document de compréhension orale';
    el.audioTranscript.textContent = currentAudio.transcription;
    el.audioTranscript.hidden = true;
    el.transcriptionButton.hidden = true;
    el.audioStatus.textContent = 'Prêt à écouter. Lecture par le moteur vocal Android.';
    el.audioSupport.hidden = false;
  } else {
    currentAudio = null;
    el.audioSupport.hidden = true;
    el.audioTranscript.textContent = '';
    el.audioTranscript.hidden = true;
    el.transcriptionButton.hidden = true;
  }

  el.question.textContent = item.enonce;
  el.progress.textContent = 'Question ' + (index + 1) + ' / ' + batch.length;
  el.feedback.hidden = true;
  el.feedback.textContent = '';
  el.next.hidden = true;
  el.answers.replaceChildren();
  let options = [];
  try { options = JSON.parse(item.options_json || '[]'); } catch { /* données invalides */ }
  if (!Array.isArray(options) || options.length < 2) {
    el.feedback.textContent = 'Les choix de réponse sont indisponibles.';
    el.feedback.hidden = false;
    return;
  }
  options.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-button';
    button.textContent = option;
    button.addEventListener('click', () => submitAnswer(item, option, button));
    el.answers.append(button);
  });
}

async function submitAnswer(item, selected, selectedButton) {
  if (answered) return;
  answered = true;
  const isCorrect = normalize(selected) === normalize(item.bonne_reponse);
  [...el.answers.querySelectorAll('button')].forEach((button) => {
    button.disabled = true;
    if (normalize(button.textContent) === normalize(item.bonne_reponse)) button.classList.add('correct');
  });
  if (!isCorrect) selectedButton.classList.add('incorrect');
  const snapshot = {
    stable_id: item.stable_id,
    module_code: activeModule,
    chapitre: item.chapitre,
    niveau: item.niveau,
    enonce: item.enonce,
    options: JSON.parse(item.options_json || '[]'),
    bonne_reponse: item.bonne_reponse,
    explication: item.explication
  };
  let saved = true;
  let reviewNote = '';
  try {
    const res = await progress.recordAnswer({
      exercise: item,
      questionSnapshot: snapshot,
      answer: selected,
      isCorrect,
      elapsedSeconds: Math.max(0, Math.round((Date.now() - startedAt) / 1000))
    });
    if (res?.levelProgress) {
      cachedLevelProgress = res.levelProgress;
      updateTrainingControls();
    }
    if (res?.nextReviewAt) {
      const nextDate = new Date(res.nextReviewAt);
      if (!Number.isNaN(nextDate.getTime())) {
        reviewNote = isCorrect
          ? ' · Prochaine révision le ' + nextDate.toLocaleDateString('fr-FR') + '.'
          : ' · Ajoutée aux révisions du jour.';
      }
    }
    await refreshModuleStats();
    await refreshDueReviewBanner();
  } catch (error) {
    saved = false;
    console.error('[TCF V4.0] Enregistrement impossible', error);
  }
  el.feedback.textContent =
    (isCorrect ? 'Bonne réponse ! ' : 'Pas tout à fait. La bonne réponse est : ' + item.bonne_reponse + '. ') +
    item.explication +
    reviewNote +
    (saved ? '' : ' Attention : cette tentative n’a pas pu être enregistrée.');
  el.feedback.hidden = false;
  if (activeModule === 'CO' && el.transcriptionButton) el.transcriptionButton.hidden = false;
  el.next.hidden = false;
  el.next.textContent = index + 1 < batch.length ? 'Question suivante' : 'Charger la suite';
}

async function showHistory() {
  el.historyButton.disabled = true;
  el.historyButton.textContent = 'Chargement…';
  try {
    const entries = await progress.listHistory({ limit: 50, offset: 0 });
    el.historyList.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'Aucune réponse enregistrée pour le moment. Réalisez quelques exercices : vos tentatives apparaîtront ici.';
      el.historyList.append(empty);
    } else {
      entries.forEach((entry) => {
        let snapshot = {};
        try { snapshot = JSON.parse(entry.question_snapshot_json || '{}'); } catch { /* instantané illisible */ }
        const card = document.createElement('article');
        card.className = 'history-entry';
        const heading = document.createElement('div');
        heading.className = 'history-entry-heading';
        const title = document.createElement('h3');
        const moduleLabel = snapshot.module_code === 'CO' ? 'Compréhension orale · ' : (snapshot.module_code === 'CE' ? 'Compréhension écrite · ' : '');
        title.textContent = moduleLabel + (snapshot.chapitre || 'Exercice');
        const result = document.createElement('span');
        result.className = entry.est_correct ? 'history-result good' : 'history-result wrong';
        result.textContent = entry.est_correct ? 'Correcte' : 'À revoir';
        heading.append(title, result);
        const question = document.createElement('p');
        question.className = 'history-question';
        question.textContent = snapshot.enonce || 'Énoncé non disponible';
        const answer = document.createElement('p');
        answer.textContent = 'Votre réponse : ' + (entry.reponse_donnee ?? 'Non renseignée');
        const expected = document.createElement('p');
        expected.textContent = 'Bonne réponse : ' + (snapshot.bonne_reponse ?? 'Non disponible');
        const date = document.createElement('small');
        const parsedDate = entry.date_tentative ? new Date(entry.date_tentative.replace(' ', 'T') + 'Z') : null;
        date.textContent = parsedDate && !Number.isNaN(parsedDate.getTime())
          ? 'Tentative du ' + parsedDate.toLocaleString('fr-FR')
          : 'Date non disponible';
        card.append(heading, question, answer, expected, date);
        el.historyList.append(card);
      });
    }
    el.historyPanel.hidden = false;
    el.historyPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.historyButton.textContent = 'Actualiser mon historique';
  } catch (error) {
    console.error('[TCF V4.0] Historique impossible à charger', error);
    el.historyButton.textContent = 'Réessayer';
    status('error', 'Historique indisponible', 'Les réponses enregistrées ne peuvent pas être affichées.', String(error?.message || error));
  } finally {
    el.historyButton.disabled = false;
  }
}

async function loadFavoritesList() {
  const favorites = await progress.listFavorites();
  el.favoritesList.replaceChildren();
  await refreshFavoritesCount();
  if (!favorites.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Aucune question favorite pour le moment. Appuyez sur « ☆ Favori » pendant un exercice pour l’ajouter ici.';
    el.favoritesList.append(empty);
    return;
  }
  favorites.forEach((fav) => {
    const card = document.createElement('article');
    card.className = 'history-entry';
    const heading = document.createElement('div');
    heading.className = 'history-entry-heading';
    const title = document.createElement('h3');
    title.textContent = (fav.module_code || 'TCF') + ' · ' + fav.niveau + ' · ' + fav.chapitre;
    const date = document.createElement('small');
    date.textContent = formatProductionDate(fav.date_ajout);
    heading.append(title, date);
    const prompt = document.createElement('p');
    prompt.className = 'history-question';
    prompt.textContent = fav.enonce;
    const actions = document.createElement('div');
    actions.className = 'oral-actions';
    const practiceBtn = document.createElement('button');
    practiceBtn.type = 'button';
    practiceBtn.className = 'primary-button';
    practiceBtn.textContent = 'S’entraîner';
    practiceBtn.addEventListener('click', async () => {
      activeModule = fav.module_code || activeModule;
      moduleId = fav.module_id;
      activeLevel = fav.niveau;
      reviewMode = false;
      closeWritingModule();
      closeOralModule();
      updateTrainingControls();
      batch = [fav];
      index = 0;
      el.bankCompletePanel.hidden = true;
      el.questionCard.hidden = false;
      await displayQuestion();
      el.questionCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'secondary-button';
    removeBtn.textContent = 'Retirer';
    removeBtn.addEventListener('click', async () => {
      await progress.removeFavorite(fav.id);
      await loadFavoritesList();
      if (batch[index]?.id === fav.id) await refreshFavoriteButton(batch[index]);
    });
    actions.append(practiceBtn, removeBtn);
    card.append(heading, prompt, actions);
    el.favoritesList.append(card);
  });
}

async function toggleFavoritesPanel() {
  const opening = el.favoritesPanel.hidden;
  if (opening) {
    el.favoritesPanel.hidden = false;
    await loadFavoritesList();
    el.favoritesPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    el.favoritesPanel.hidden = true;
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve({
        base64: commaIdx >= 0 ? result.slice(commaIdx + 1) : result,
        dataUrl: result
      });
    };
    reader.onerror = () => reject(reader.error || new Error('Lecture audio impossible'));
    reader.readAsDataURL(blob);
  });
}

async function persistOralAudioBlob(blob, subjectCode) {
  if (!blob) return null;
  const { base64, dataUrl } = await blobToBase64(blob);
  const ext = (blob.type || '').includes('mp4') ? 'm4a' : ((blob.type || '').includes('ogg') ? 'ogg' : 'webm');
  const safeCode = String(subjectCode || 'eo').replace(/[^a-z0-9_-]/gi, '-').toLowerCase();
  const filePath = `tcf-eo/${safeCode}-${Date.now()}.${ext}`;
  if (Capacitor.isNativePlatform()) {
    const written = await Filesystem.writeFile({
      path: filePath,
      data: base64,
      directory: Directory.Data,
      recursive: true
    });
    return written.uri;
  }
  return dataUrl;
}

function resolveAudioSrc(audioPath) {
  if (!audioPath) return '';
  if (audioPath.startsWith('data:') || audioPath.startsWith('blob:') || audioPath.startsWith('http')) {
    return audioPath;
  }
  return Capacitor.convertFileSrc(audioPath);
}

async function deletePersistedAudioFile(audioPath) {
  if (!audioPath || audioPath.startsWith('data:') || !Capacitor.isNativePlatform()) return;
  const marker = '/tcf-eo/';
  const idx = audioPath.indexOf(marker);
  if (idx < 0) return;
  const relPath = 'tcf-eo/' + audioPath.slice(idx + marker.length);
  try {
    await Filesystem.deleteFile({ path: relPath, directory: Directory.Data });
  } catch {
    // Nettoyage facultatif si fichier déjà absent
  }
}

async function loadOralSubjects() {
  oralSubjects = await oralService.listSubjects(activeLevel);
  el.oralSubject.replaceChildren();
  if (!oralSubjects.length) {
    currentOralSubject = null;
    el.oralPrompt.textContent = 'Aucun sujet gratuit disponible pour ce niveau.';
    el.oralDuration.textContent = activeLevel;
    el.oralSave.disabled = true;
    return;
  }
  oralSubjects.forEach((subject, idx) => {
    const option = document.createElement('option');
    option.value = String(subject.id);
    option.textContent = formatSubjectLabel(subject, idx, 'Sujet EO');
    el.oralSubject.append(option);
  });
  currentOralSubject = oralSubjects[0];
  el.oralSubject.value = String(currentOralSubject.id);
  displayOralSubject();
  el.oralSave.disabled = false;
}

function displayOralSubject() {
  const subject = oralSubjects.find((item) => String(item.id) === el.oralSubject.value);
  if (!subject) return;
  currentOralSubject = subject;
  el.oralPrompt.textContent = subject.consigne;
  el.oralDuration.textContent = subject.duree_minutes + ' min';
  el.oralSaveStatus.textContent = '';
  el.oralTranscript.value = '';
  el.oralSelfAssessment.value = '';
  recordedAudioBlob = null;
  if (recordedAudioUrl) {
    URL.revokeObjectURL(recordedAudioUrl);
    recordedAudioUrl = null;
  }
  if (el.oralPlayback) {
    el.oralPlayback.src = '';
    el.oralPlayback.hidden = true;
  }
}

async function startOralRecording() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    el.oralRecordStatus.textContent = 'Cet appareil ne permet pas l’enregistrement audio dans cette version.';
    return;
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    recordedAudioBlob = null;
    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.addEventListener('dataavailable', (event) => {
      if (event.data?.size) recordedChunks.push(event.data);
    });
    mediaRecorder.addEventListener('stop', () => {
      const blob = new Blob(recordedChunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
      recordedAudioBlob = blob;
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
      recordedAudioUrl = URL.createObjectURL(blob);
      el.oralPlayback.src = recordedAudioUrl;
      el.oralPlayback.hidden = false;
      el.oralRecordStatus.textContent = 'Enregistrement terminé. Cliquez sur « Enregistrer ma production » pour le conserver hors ligne.';
      mediaStream?.getTracks().forEach((track) => track.stop());
      mediaStream = null;
      el.oralRecord.disabled = false;
      el.oralStop.disabled = true;
    });
    mediaRecorder.addEventListener('error', () => {
      el.oralRecordStatus.textContent = 'Une erreur a interrompu l’enregistrement.';
      mediaStream?.getTracks().forEach((track) => track.stop());
      mediaStream = null;
      el.oralRecord.disabled = false;
      el.oralStop.disabled = true;
    });
    mediaRecorder.start();
    el.oralRecord.disabled = true;
    el.oralStop.disabled = false;
    el.oralRecordStatus.textContent = 'Enregistrement en cours… Appuyez sur Arrêter lorsque vous avez terminé.';
  } catch (error) {
    el.oralRecordStatus.textContent = 'Microphone indisponible ou autorisation refusée : ' + String(error?.message || error);
  }
}

function stopOralRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  } else {
    mediaStream?.getTracks().forEach((track) => track.stop());
    mediaStream = null;
    el.oralRecord.disabled = false;
    el.oralStop.disabled = true;
  }
}

async function startOralTranscription() {
  if (recognition) {
    el.oralSpeechStatus.textContent = 'Une transcription est déjà en cours.';
    return;
  }
  const generation = ++recognitionGeneration;
  const initialText = el.oralTranscript.value.trim();
  oralStopRequested = false;
  try {
    el.oralSpeech.disabled = true;
    el.oralSpeechStop.disabled = false;
    el.oralSpeechStatus.textContent = 'Vérification du service vocal Android…';
    const availability = await NativeSpeechRecognition.available();
    if (!availability.available) {
      throw new Error('Aucun service de reconnaissance vocale n’est disponible sur cet appareil.');
    }
    let permission = await NativeSpeechRecognition.checkPermissions();
    if (permission.speechRecognition !== 'granted') {
      permission = await NativeSpeechRecognition.requestPermissions();
    }
    if (permission.speechRecognition !== 'granted') {
      throw new Error('L’autorisation du microphone est nécessaire pour transcrire votre réponse.');
    }
    if (generation !== recognitionGeneration) return;
    recognition = true;
    el.oralSpeechStatus.textContent = 'Écoute en cours… Parlez en français, puis appuyez sur « Arrêter la transcription ».';
    const result = await NativeSpeechRecognition.start({
      language: 'fr-FR',
      maxResults: 1,
      partialResults: false,
      popup: false
    });
    if (generation !== recognitionGeneration) return;
    const recognizedText = (result.matches || []).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    if (recognizedText) {
      el.oralTranscript.value = [initialText, recognizedText].filter(Boolean).join(' ').trim();
      el.oralTranscript.dispatchEvent(new Event('input', { bubbles: true }));
      el.oralTranscript.scrollTop = el.oralTranscript.scrollHeight;
      el.oralSpeechStatus.textContent = 'Texte reconnu : vous pouvez le relire et le corriger.';
    } else if (oralStopRequested) {
      el.oralSpeechStatus.textContent = 'Écoute arrêtée. Aucun texte n’a été transmis par le service vocal ; réessayez ou saisissez votre réponse.';
    } else {
      el.oralSpeechStatus.textContent = 'Aucun texte reconnu. Vérifiez la langue française dans le service vocal Android et réessayez.';
    }
  } catch (error) {
    if (generation === recognitionGeneration) {
      el.oralSpeechStatus.textContent = 'Reconnaissance vocale indisponible : ' + String(error?.message || error);
    }
  } finally {
    if (generation === recognitionGeneration) {
      recognition = null;
      el.oralSpeech.disabled = false;
      el.oralSpeechStop.disabled = true;
    }
  }
}

async function stopOralTranscription() {
  if (!recognition) {
    el.oralSpeechStop.disabled = true;
    el.oralSpeech.disabled = false;
    el.oralSpeechStatus.textContent = 'Aucune transcription en cours.';
    return;
  }
  oralStopRequested = true;
  el.oralSpeechStop.disabled = true;
  el.oralSpeechStatus.textContent = 'Arrêt de l’écoute… récupération du texte reconnu.';
  try {
    await NativeSpeechRecognition.stop();
  } catch (error) {
    el.oralSpeechStatus.textContent = 'L’arrêt du service vocal a échoué : ' + String(error?.message || error);
  }
}

async function saveOralProduction() {
  el.oralSave.disabled = true;
  el.oralSaveStatus.textContent = 'Enregistrement de votre production dans SQLite…';
  try {
    let savedAudioPath = null;
    if (recordedAudioBlob) {
      savedAudioPath = await persistOralAudioBlob(recordedAudioBlob, currentOralSubject?.stable_code);
    }
    await oralService.saveProduction({
      subject: currentOralSubject,
      transcript: el.oralTranscript.value,
      audioPath: savedAudioPath,
      selfAssessment: el.oralSelfAssessment.value
    });
    el.oralSaveStatus.textContent = savedAudioPath
      ? 'Votre audio et votre production orale ont été sauvegardés sur cet appareil.'
      : 'Votre production orale a été sauvegardée sur cet appareil.';
    if (!el.oralProductionsPanel.hidden) await loadOralProductions();
  } catch (error) {
    el.oralSaveStatus.textContent = String(error?.message || error);
  } finally {
    el.oralSave.disabled = false;
  }
}

function attachInlineDelete(card, onConfirm) {
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'secondary-button oral-production-delete';
  remove.textContent = 'Supprimer cette production';

  const confirmBox = document.createElement('div');
  confirmBox.className = 'inline-confirm';
  confirmBox.hidden = true;
  const confirmText = document.createElement('span');
  confirmText.textContent = 'Supprimer définitivement cette production de cet appareil ?';
  const actions = document.createElement('div');
  actions.className = 'oral-actions';
  const yesBtn = document.createElement('button');
  yesBtn.type = 'button';
  yesBtn.className = 'primary-button';
  yesBtn.textContent = 'Confirmer la suppression';
  const noBtn = document.createElement('button');
  noBtn.type = 'button';
  noBtn.className = 'secondary-button';
  noBtn.textContent = 'Annuler';
  const errorLine = document.createElement('p');
  errorLine.className = 'oral-save-status';

  remove.addEventListener('click', () => {
    confirmBox.hidden = false;
    remove.hidden = true;
  });
  noBtn.addEventListener('click', () => {
    confirmBox.hidden = true;
    remove.hidden = false;
  });
  yesBtn.addEventListener('click', async () => {
    yesBtn.disabled = true;
    try {
      await onConfirm();
    } catch (error) {
      yesBtn.disabled = false;
      errorLine.textContent = 'Suppression impossible : ' + String(error?.message || error);
    }
  });

  actions.append(yesBtn, noBtn);
  confirmBox.append(confirmText, actions, errorLine);
  card.append(remove, confirmBox);
}

async function loadOralProductions() {
  const productions = await oralService.listProductions(100);
  el.oralProductionsList.replaceChildren();
  if (!productions.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Aucune production orale sauvegardée pour le moment.';
    el.oralProductionsList.append(empty);
    return;
  }
  const groups = new Map();
  for (const production of productions) {
    const key = production.sujet_code || 'Sujet sans code';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(production);
  }
  for (const [subjectCode, entries] of groups) {
    const group = document.createElement('section');
    group.className = 'oral-production-group';
    const groupTitle = document.createElement('h4');
    groupTitle.textContent = subjectCode + ' · ' + entries.length + ' production(s)';
    group.append(groupTitle);
    for (const production of entries) {
      const card = document.createElement('article');
      card.className = 'history-entry';
      const heading = document.createElement('div');
      heading.className = 'history-entry-heading';
      const title = document.createElement('h3');
      title.textContent = 'Niveau ' + production.niveau;
      const date = document.createElement('small');
      date.textContent = formatProductionDate(production.date_production);
      heading.append(title, date);
      const prompt = document.createElement('p');
      prompt.className = 'history-question';
      prompt.textContent = production.consigne_originale;
      card.append(heading, prompt);

      if (production.audio_path) {
        const audioPlayer = document.createElement('audio');
        audioPlayer.controls = true;
        audioPlayer.preload = 'metadata';
        audioPlayer.className = 'saved-oral-audio';
        audioPlayer.src = resolveAudioSrc(production.audio_path);
        card.append(audioPlayer);
      }

      const answer = document.createElement('p');
      answer.className = 'oral-production-answer';
      answer.textContent = production.contenu_texte || 'Aucun texte enregistré.';
      card.append(answer);
      const assessment = document.createElement('small');
      assessment.textContent = 'Autoévaluation : ' + (production.autoevaluation_note || 'Non renseignée');
      card.append(assessment);
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'secondary-button';
      edit.textContent = 'Modifier cette production';
      edit.addEventListener('click', () => {
        if (card.querySelector('.oral-production-editor')) return;
        const editor = document.createElement('div');
        editor.className = 'oral-production-editor';
        const textarea = document.createElement('textarea');
        textarea.className = 'oral-select';
        textarea.rows = 5;
        textarea.value = production.contenu_texte || '';
        textarea.setAttribute('aria-label', 'Modifier la transcription');
        const assessmentSelect = document.createElement('select');
        assessmentSelect.className = 'oral-select';
        [
          ['', 'Choisir une appréciation'],
          ['À retravailler', 'Je dois encore m’entraîner'],
          ['Satisfaisant', 'Réponse satisfaisante'],
          ['Très satisfaisant', 'Réponse très satisfaisante']
        ].forEach(([value, label]) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = label;
          assessmentSelect.append(option);
        });
        assessmentSelect.value = production.autoevaluation_note || '';
        const actions = document.createElement('div');
        actions.className = 'oral-actions';
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'primary-button';
        save.textContent = 'Enregistrer les modifications';
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'secondary-button';
        cancel.textContent = 'Annuler';
        cancel.addEventListener('click', () => editor.remove());
        const editorError = document.createElement('p');
        editorError.className = 'oral-save-status';
        save.addEventListener('click', async () => {
          save.disabled = true;
          try {
            await oralService.updateProduction(production.id, textarea.value, assessmentSelect.value);
            await loadOralProductions();
          } catch (error) {
            save.disabled = false;
            editorError.textContent = 'Modification impossible : ' + String(error?.message || error);
          }
        });
        actions.append(save, cancel);
        editor.append(textarea, assessmentSelect, actions, editorError);
        card.append(editor);
        textarea.focus();
      });
      card.append(edit);
      attachInlineDelete(card, async () => {
        await oralService.deleteProduction(production.id);
        await deletePersistedAudioFile(production.audio_path);
        await loadOralProductions();
      });
      group.append(card);
    }
    el.oralProductionsList.append(group);
  }
}

async function toggleOralProductions() {
  const opening = el.oralProductionsPanel.hidden;
  if (opening) {
    el.oralProductionsPanel.hidden = false;
    el.oralProductionsToggle.textContent = 'Masquer mes productions';
    el.oralProductionsToggle.disabled = true;
    try {
      await loadOralProductions();
    } catch (error) {
      el.oralProductionsList.textContent = 'Impossible de charger les productions : ' + String(error?.message || error);
    } finally {
      el.oralProductionsToggle.disabled = false;
    }
  } else {
    el.oralProductionsPanel.hidden = true;
    el.oralProductionsToggle.textContent = 'Mes productions sauvegardées';
  }
}

function countWritingWords(value) {
  const text = String(value ?? '').trim();
  return text ? text.split(/\s+/u).filter(Boolean).length : 0;
}

function updateWritingWordCount() {
  const count = countWritingWords(el.writingAnswer.value);
  const subject = currentWritingSubject;
  el.writingWordCount.textContent = count + (count > 1 ? ' mots' : ' mot');
  if (subject) {
    const range = String(subject.nb_mots_attendu || '').match(/(\d+)\s*-\s*(\d+)/);
    el.writingWordHint.textContent = range
      ? 'Repère indicatif : ' + range[1] + ' à ' + range[2] + ' mots'
      : 'Repère indicatif de longueur';
  }
}

async function loadWritingSubjects() {
  writingSubjects = await writingService.listSubjects(activeLevel);
  el.writingSubject.replaceChildren();
  if (!writingSubjects.length) {
    currentWritingSubject = null;
    el.writingPrompt.textContent = 'Aucun sujet gratuit disponible pour ce niveau.';
    el.writingGuidance.textContent = '';
    el.writingSave.disabled = true;
    return;
  }
  writingSubjects.forEach((subject, idx) => {
    const option = document.createElement('option');
    option.value = String(subject.id);
    option.textContent = formatSubjectLabel(subject, idx, 'Sujet EE');
    el.writingSubject.append(option);
  });
  el.writingSubject.value = String(writingSubjects[0].id);
  displayWritingSubject();
  el.writingSave.disabled = false;
}

function displayWritingSubject() {
  const subject = writingSubjects.find((item) => String(item.id) === el.writingSubject.value);
  if (!subject) return;
  currentWritingSubject = subject;
  const task = subject.stable_code.match(/tache(\d+)/i);
  el.writingTaskLabel.textContent = task ? 'Tâche ' + task[1] : 'Niveau ' + subject.niveau;
  el.writingPrompt.textContent = subject.consigne;
  el.writingGuidance.textContent =
    'Niveau ' + subject.niveau +
    (subject.duree_minutes ? ' · ' + subject.duree_minutes + ' min' : '') +
    ' · ' + (subject.nb_mots_attendu || 'Longueur libre') +
    ' · Le compteur est indicatif.';
  el.writingAnswer.value = '';
  el.writingSelfAssessment.value = '';
  if (el.writingCorrectionPanel) el.writingCorrectionPanel.hidden = true;
  if (el.writingApplyConfirm) el.writingApplyConfirm.hidden = true;
  if (el.writingCorrectionSummary) el.writingCorrectionSummary.textContent = '';
  el.writingSaveStatus.textContent = '';
  updateWritingWordCount();
}

function fillCorrectionList(container, items, emptyMessage, formatter) {
  container.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('li');
    empty.textContent = emptyMessage;
    container.append(empty);
    return;
  }
  items.forEach((item) => {
    const entry = document.createElement('li');
    entry.textContent = formatter(item);
    container.append(entry);
  });
}

function analyzeWritingProduction() {
  el.writingAnalyze.disabled = true;
  el.writingAnalyze.textContent = 'Analyse en cours…';
  try {
    const result = correctionService.analyzeLocally({
      text: el.writingAnswer.value,
      subject: currentWritingSubject
    });
    el.writingCorrectionSummary.textContent = result.notice;
    fillCorrectionList(
      el.writingCorrectionsList,
      result.findings,
      'Aucune erreur fréquente n’a été repérée par les règles locales. Cela ne garantit pas un texte sans faute.',
      (item) => item.original + ' → ' + item.replacement + ' — ' + item.explanation
    );
    fillCorrectionList(
      el.writingEvaluationList,
      result.evaluation,
      'Évaluation indisponible.',
      (item) => item.title + ' : ' + item.label + ' — ' + item.detail
    );
    fillCorrectionList(
      el.writingSuggestionsList,
      result.suggestions,
      'Aucun conseil disponible.',
      (item) => item
    );
    el.writingCorrectedText.value = result.corrected;
    if (el.writingApplyConfirm) el.writingApplyConfirm.hidden = true;
    el.writingCorrectionPanel.hidden = false;
    el.writingCorrectionPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    el.writingCorrectionSummary.textContent = String(error?.message || error);
    el.writingCorrectionPanel.hidden = false;
    el.writingCorrectionsList.replaceChildren();
    el.writingEvaluationList.replaceChildren();
    el.writingSuggestionsList.replaceChildren();
    el.writingCorrectedText.value = '';
  } finally {
    el.writingAnalyze.disabled = false;
    el.writingAnalyze.textContent = 'Analyser mon texte hors ligne';
  }
}

function requestApplyWritingCorrections() {
  if (!el.writingCorrectedText.value) return;
  if (el.writingApplyConfirm) {
    el.writingApplyConfirm.hidden = false;
  } else {
    confirmApplyWritingCorrections();
  }
}

function confirmApplyWritingCorrections() {
  const corrected = el.writingCorrectedText.value;
  if (!corrected) return;
  el.writingAnswer.value = corrected;
  updateWritingWordCount();
  el.writingSaveStatus.textContent = 'Version corrigée appliquée. Pensez à sauvegarder votre production.';
  if (el.writingApplyConfirm) el.writingApplyConfirm.hidden = true;
  el.writingCorrectionPanel.hidden = true;
}

async function saveWritingProduction() {
  el.writingSave.disabled = true;
  el.writingSaveStatus.textContent = 'Sauvegarde de votre texte dans SQLite…';
  try {
    await writingService.saveProduction({
      subject: currentWritingSubject,
      text: el.writingAnswer.value,
      selfAssessment: el.writingSelfAssessment.value
    });
    el.writingSaveStatus.textContent = 'Votre production écrite est sauvegardée sur cet appareil.';
    if (!el.writingProductionsPanel.hidden) await loadWritingProductions();
  } catch (error) {
    el.writingSaveStatus.textContent = String(error?.message || error);
  } finally {
    el.writingSave.disabled = false;
  }
}

async function loadWritingProductions() {
  const productions = await writingService.listProductions(100);
  el.writingProductionsList.replaceChildren();
  if (!productions.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Aucune production écrite sauvegardée pour le moment.';
    el.writingProductionsList.append(empty);
    return;
  }
  const groups = new Map();
  for (const production of productions) {
    const key = production.sujet_code || 'Sujet sans code';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(production);
  }
  for (const [subjectCode, entries] of groups) {
    const group = document.createElement('section');
    group.className = 'oral-production-group';
    const groupTitle = document.createElement('h4');
    groupTitle.textContent = subjectCode + ' · ' + entries.length + ' production(s)';
    group.append(groupTitle);
    for (const production of entries) {
      const card = document.createElement('article');
      card.className = 'history-entry';
      const heading = document.createElement('div');
      heading.className = 'history-entry-heading';
      const title = document.createElement('h3');
      title.textContent = 'Niveau ' + production.niveau + ' · ' + countWritingWords(production.contenu_texte) + ' mots';
      const date = document.createElement('small');
      date.textContent = formatProductionDate(production.date_production);
      heading.append(title, date);
      const prompt = document.createElement('p');
      prompt.className = 'history-question';
      prompt.textContent = production.consigne_originale;
      const answer = document.createElement('p');
      answer.className = 'oral-production-answer';
      answer.textContent = production.contenu_texte;
      const assessment = document.createElement('small');
      assessment.textContent = 'Autoévaluation : ' + (production.autoevaluation_note || 'Non renseignée');
      card.append(heading, prompt, answer, assessment);
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'secondary-button';
      edit.textContent = 'Modifier ce texte';
      edit.addEventListener('click', () => {
        if (card.querySelector('.writing-production-editor')) return;
        const editor = document.createElement('div');
        editor.className = 'writing-production-editor';
        const textarea = document.createElement('textarea');
        textarea.className = 'writing-answer';
        textarea.rows = 6;
        textarea.value = production.contenu_texte;
        const count = document.createElement('small');
        const update = () => {
          const words = countWritingWords(textarea.value);
          count.textContent = words + (words > 1 ? ' mots' : ' mot');
        };
        update();
        textarea.addEventListener('input', update);
        const assessmentSelect = document.createElement('select');
        assessmentSelect.className = 'oral-select';
        [['', 'Choisir une appréciation'], ['À retravailler', 'Je dois encore m’entraîner'], ['Satisfaisant', 'Réponse satisfaisante'], ['Très satisfaisant', 'Réponse très satisfaisante']].forEach(([value, label]) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = label;
          assessmentSelect.append(option);
        });
        assessmentSelect.value = production.autoevaluation_note || '';
        const actions = document.createElement('div');
        actions.className = 'oral-actions';
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'primary-button';
        save.textContent = 'Enregistrer les modifications';
        save.addEventListener('click', async () => {
          save.disabled = true;
          try {
            await writingService.updateProduction(production.id, textarea.value, assessmentSelect.value);
            await loadWritingProductions();
          } catch (error) {
            count.textContent = String(error?.message || error);
            save.disabled = false;
          }
        });
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'secondary-button';
        cancel.textContent = 'Annuler';
        cancel.addEventListener('click', () => editor.remove());
        actions.append(save, cancel);
        editor.append(textarea, count, assessmentSelect, actions);
        card.append(editor);
      });
      card.append(edit);
      attachInlineDelete(card, async () => {
        await writingService.deleteProduction(production.id);
        await loadWritingProductions();
      });
      group.append(card);
    }
    el.writingProductionsList.append(group);
  }
}

async function toggleWritingProductions() {
  const opening = el.writingProductionsPanel.hidden;
  if (opening) {
    el.writingProductionsPanel.hidden = false;
    el.writingProductionsToggle.textContent = 'Masquer mes productions écrites';
    el.writingProductionsToggle.disabled = true;
    try {
      await loadWritingProductions();
    } catch (error) {
      el.writingProductionsList.textContent = 'Impossible de charger les productions : ' + String(error?.message || error);
    } finally {
      el.writingProductionsToggle.disabled = false;
    }
  } else {
    el.writingProductionsPanel.hidden = true;
    el.writingProductionsToggle.textContent = 'Mes productions écrites sauvegardées';
  }
}

async function openWritingModule() {
  closeOralModule();
  el.writingPanel.hidden = false;
  el.questionCard.hidden = true;
  el.progressLine.hidden = true;
  el.historyButton.hidden = true;
  if (el.favoritesButton) el.favoritesButton.hidden = true;
  if (el.favoritesPanel) el.favoritesPanel.hidden = true;
  el.historyPanel.hidden = true;
  el.readingSupport.hidden = true;
  el.audioSupport.hidden = true;
  await loadWritingSubjects();
  status('success', 'Expression écrite disponible',
    'Choisissez une tâche, rédigez votre texte et sauvegardez-le sur cet appareil.',
    writingSubjects.length + ' sujet(s) gratuit(s) au niveau ' + activeLevel + '.');
}

function closeWritingModule() {
  if (el.writingPanel) el.writingPanel.hidden = true;
}

async function openOralModule() {
  el.oralPanel.hidden = false;
  el.questionCard.hidden = true;
  el.progressLine.hidden = true;
  el.historyButton.hidden = true;
  if (el.favoritesButton) el.favoritesButton.hidden = true;
  if (el.favoritesPanel) el.favoritesPanel.hidden = true;
  el.historyPanel.hidden = true;
  el.readingSupport.hidden = true;
  el.audioSupport.hidden = true;
  await loadOralSubjects();
  status('success', 'Expression orale disponible',
    'Choisissez un sujet, enregistrez votre réponse et sauvegardez votre audio/transcription localement.',
    oralSubjects.length + ' sujet(s) gratuit(s) au niveau ' + activeLevel + '.');
}

function closeOralModule() {
  stopOralRecording();
  stopOralTranscription();
  el.oralPanel.hidden = true;
  el.questionCard.hidden = false;
  el.progressLine.hidden = false;
  el.historyButton.hidden = false;
  if (el.favoritesButton) el.favoritesButton.hidden = false;
}

async function loadBatch() {
  if (reviewMode) {
    batch = await progress.listDueReviewExercises({
      moduleId,
      level: activeLevel,
      limit: 10
    });
    if (!batch.length) {
      reviewMode = false;
      await refreshDueReviewBanner();
    }
  }
  if (!reviewMode) {
    batch = await exercises.getNextBatch({
      moduleId,
      level: activeLevel,
      limit: 5,
      premiumAccess: false,
      wrapAtEnd: false,
      excludeBulkPacks: editorialFilterOnly
    });
  }
  index = 0;
  if (!batch.length) {
    const available = await exercises.getAvailableCount({
      moduleId,
      level: activeLevel,
      premiumAccess: false,
      excludeBulkPacks: editorialFilterOnly
    });
    el.questionCard.hidden = true;
    el.bankCompletePanel.hidden = false;
    el.bankCompleteTitle.textContent = available > 0
      ? 'Bravo ! Tu as terminé les exercices disponibles.'
      : 'De nouveaux exercices arrivent bientôt.';
    el.bankCompleteMessage.textContent = available > 0
      ? 'Tu as parcouru tous les exercices actuellement disponibles en ' + activeLevel + ' pour cette compétence.'
      : 'Aucun exercice gratuit n’est encore disponible pour ce niveau avec ce filtre.';
    el.answers.replaceChildren();
    el.next.hidden = true;
    el.progress.textContent = available > 0 ? 'Parcours terminé' : 'En préparation';
    return;
  }
  el.bankCompletePanel.hidden = true;
  el.questionCard.hidden = false;
  await displayQuestion();
}

async function refreshModuleStats() {
  const savedStats = await progress.getModuleLevelStats(moduleId, activeLevel);
  attempted = Number(savedStats?.total_tentees ?? 0);
  correct = Number(savedStats?.total_reussies ?? 0);
  updateScore();
}

function updateTrainingControls() {
  const names = {
    GRAM: 'Grammaire',
    CE: 'Compréhension écrite',
    CO: 'Compréhension orale',
    EO: 'Expression orale',
    EE: 'Expression écrite'
  };
  el.exerciseTitle.textContent = (names[activeModule] || 'Entraînement') + ' — niveau ' + activeLevel;
  el.levelChip.textContent = activeLevel;
  el.moduleCards.forEach((card) => {
    const selected = card.dataset.module === activeModule;
    card.classList.toggle('active-module', selected);
    card.setAttribute('aria-pressed', String(selected));
  });

  const progressMap = new Map(cachedLevelProgress.map((item) => [item.level, item]));
  el.levelButtons.forEach((button) => {
    const lvl = button.dataset.level;
    const info = progressMap.get(lvl);
    const unlocked = lvl === 'A1';
    button.classList.toggle('selected', lvl === activeLevel);
    button.classList.toggle('is-locked', !unlocked);
    button.setAttribute('aria-disabled', String(!unlocked));
    button.textContent = unlocked ? lvl : lvl + ' 🔒';
    button.title = info?.reason || '';
  });

  if (el.progressionSummary) {
    const activeInfo = progressMap.get(activeLevel);
    el.progressionSummary.textContent = activeInfo?.reason ||
      'A1 ouvert · Les autres niveaux sont réservés à Premium.';
  }
}

async function chooseModule(code) {
  if (!moduleIds[code]) return;
  reviewMode = false;
  if (el.bankCompletePanel) el.bankCompletePanel.hidden = true;
  if (el.questionCard) el.questionCard.hidden = false;
  activeModule = code;
  moduleId = moduleIds[code];
  updateTrainingControls();
  await refreshDueReviewBanner();
  if (code === 'EO') {
    closeWritingModule();
    await openOralModule();
    el.panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (code === 'EE') {
    await openWritingModule();
    el.panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  closeWritingModule();
  closeOralModule();
  await refreshModuleStats();
  await loadBatch();
  const moduleName = code === 'CO' ? 'Compréhension orale' : (code === 'CE' ? 'Compréhension écrite' : 'Grammaire');
  status('success', 'Module chargé',
    moduleName + ' — niveau ' + activeLevel + ' : exercices disponibles hors ligne.',
    batch.length + ' question(s) chargée(s).');
  el.panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openSubscriptionModal() {
  if (!el.subscriptionModal) return;
  const profile = EXAM_PROFILES[activeExamProfile] || EXAM_PROFILES.canada;
  const title = document.querySelector('#subscriptionTitle');
  const examName = document.querySelector('#subscriptionExamName');
  const continueButton = document.querySelector('#subscriptionContinue');
  if (title) title.textContent = 'Débloquez votre examen';
  if (examName) examName.textContent = profile.name;
  if (el.subscriptionStatus) el.subscriptionStatus.textContent = '';
  if (el.paymentProof) el.paymentProof.hidden = true;
  paymentPhotoFile = null;
  if (el.paymentProofPhoto) el.paymentProofPhoto.disabled = false;
  if (el.paymentPhotoName) el.paymentPhotoName.textContent = 'Aucune photo sélectionnée.';
  if (el.paymentShareButton) el.paymentShareButton.disabled = true;
  document.querySelectorAll('[data-subscription-plan]').forEach((button) => {
    button.classList.remove('is-selected');
    button.setAttribute('aria-pressed', 'false');
  });
  if (continueButton) continueButton.disabled = true;
  el.subscriptionModal.hidden = false;
  el.subscriptionModal.setAttribute('aria-hidden', 'false');
  if (el.subscriptionClose) el.subscriptionClose.focus();
}


async function applyPaymentPhoto(photo) {
  if (!photo) return;
  try {
    let base64 = '';
    if (photo.path) {
      const result = await Filesystem.readFile({ path: photo.path });
      base64 = typeof result.data === 'string' ? result.data : '';
    } else if (photo.base64String) {
      base64 = photo.base64String;
    }
    if (!base64) throw new Error('La photo reçue par Android est vide.');
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const mime = photo.format === 'png' ? 'image/png' : 'image/jpeg';
    paymentPhotoFile = new File([bytes], 'recu-tcf-pro.' + (mime === 'image/png' ? 'png' : 'jpg'), { type: mime });
    if (paymentPhotoFile.size > 10 * 1024 * 1024) throw new Error('Photo trop volumineuse. Choisissez une image de moins de 10 Mo.');
    if (el.paymentPhotoName) el.paymentPhotoName.textContent = paymentPhotoFile.name;
    if (el.paymentShareButton) el.paymentShareButton.disabled = false;
    if (el.paymentProof) el.paymentProof.hidden = false;
    if (el.subscriptionModal) {
      el.subscriptionModal.hidden = false;
      el.subscriptionModal.setAttribute('aria-hidden', 'false');
    }
    const pending = JSON.parse(localStorage.getItem(PAYMENT_CAMERA_STATE_KEY) || '{}');
    if (pending.profile && EXAM_PROFILES[pending.profile]) updateExamProfile(pending.profile);
    if (pending.plan) {
      const plan = document.querySelector('[data-subscription-plan="' + pending.plan + '"]');
      if (plan) {
        document.querySelectorAll('[data-subscription-plan]').forEach((button) => {
          const selected = button === plan;
          button.classList.toggle('is-selected', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
      }
    }
    localStorage.removeItem(PAYMENT_CAMERA_STATE_KEY);
    if (el.subscriptionStatus) el.subscriptionStatus.textContent = 'Photo prête à être partagée.';
  } catch (error) {
    console.warn('[TCF Pro] Récupération de la photo impossible', error);
    if (el.subscriptionStatus) el.subscriptionStatus.textContent = error?.message || 'Impossible de récupérer la photo. Réessayez.';
    if (el.paymentShareButton) el.paymentShareButton.disabled = true;
  }
}

async function takePaymentPhoto() {
  const selectedPlan = document.querySelector('[data-subscription-plan].is-selected');
  if (!selectedPlan) {
    if (el.subscriptionStatus) el.subscriptionStatus.textContent = 'Choisissez d’abord une formule.';
    return;
  }
  const plan = selectedPlan.dataset.subscriptionPlan;
  localStorage.setItem(PAYMENT_CAMERA_STATE_KEY, JSON.stringify({ profile: activeExamProfile, plan }));
  if (el.paymentProofPhoto) el.paymentProofPhoto.disabled = true;
  if (el.subscriptionStatus) el.subscriptionStatus.textContent = 'Ouverture de l’appareil photo…';
  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      correctOrientation: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Prompt,
      saveToGallery: false
    });
    await applyPaymentPhoto(photo);
  } catch (error) {
    localStorage.removeItem(PAYMENT_CAMERA_STATE_KEY);
    if (el.subscriptionStatus) el.subscriptionStatus.textContent = error?.message || 'Prise de photo annulée.';
    console.info('[TCF Pro] Prise de photo annulée ou indisponible', error);
  } finally {
    if (el.paymentProofPhoto) el.paymentProofPhoto.disabled = false;
  }
}

void App.addListener('appRestoredResult', async (result) => {
  if (result?.pluginId !== 'Camera' || result?.methodName !== 'getPhoto') return;
  if (!result.success) {
    if (el.subscriptionStatus) el.subscriptionStatus.textContent = 'La photo n’a pas pu être récupérée. Réessayez.';
    localStorage.removeItem(PAYMENT_CAMERA_STATE_KEY);
    return;
  }
  await applyPaymentPhoto(result.data);
});

function closeSubscriptionModal() {
  if (!el.subscriptionModal) return;
  el.subscriptionModal.hidden = true;
  el.subscriptionModal.setAttribute('aria-hidden', 'true');
}

async function chooseLevel(level) {
  if (level !== 'A1') {
    openSubscriptionModal();
    return;
  }
  const info = cachedLevelProgress.find((item) => item.level === level);
  if (info && !info.unlocked) {
    if (el.progressionSummary) {
      el.progressionSummary.textContent = info.reason;
    }
    status('warning', 'Niveau ' + level + ' verrouillé', info.reason);
    return;
  }
  reviewMode = false;
  if (el.bankCompletePanel) el.bankCompletePanel.hidden = true;
  if (el.questionCard) el.questionCard.hidden = false;
  activeLevel = level;
  updateTrainingControls();
  await refreshDueReviewBanner();
  if (activeModule === 'EO') {
    await openOralModule();
    return;
  }
  if (activeModule === 'EE') {
    await loadWritingSubjects();
    status('success', 'Niveau chargé', 'Expression écrite — niveau ' + activeLevel + '.',
      writingSubjects.length + ' sujet(s) disponible(s) hors ligne.');
    return;
  }
  await refreshModuleStats();
  await loadBatch();
  const moduleName = activeModule === 'CO' ? 'Compréhension orale' : (activeModule === 'CE' ? 'Compréhension écrite' : 'Grammaire');
  status('success', 'Niveau chargé',
    moduleName + ' — niveau ' + activeLevel + '.',
    batch.length + ' question(s) disponibles hors ligne.');
}

function handleModuleError(error) {
  console.error('[TCF V4.0] Changement de module impossible', error);
  status('error', 'Chargement impossible', 'Le module demandé ne peut pas être chargé.', String(error?.message || error));
}

function bindStaticUiHandlers() {
  el.examProfileCards.forEach((card) => {
    card.addEventListener('click', () => updateExamProfile(card.dataset.examProfile));
  });
  updateExamProfile(activeExamProfile);
  if (el.feedbackShareButton) el.feedbackShareButton.addEventListener('click', shareFeedback);
}

async function start() {
  bindStaticUiHandlers();
  try {
    if (!Capacitor?.isNativePlatform?.()) {
      status('warning', 'Mode hors ligne Android / SQLite natif',
        'L’aperçu navigateur présente l’interface : installez l’APK V4 pour exécuter la base SQLite locale 14 tables hors connexion.',
        'Capacitor.isNativePlatform() === false');
      return;
    }

    await sqliteDatabase.open(schemaSql);
    const tables = await sqliteDatabase.query(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    );
    const count = tables.values?.length ?? 0;
    if (count !== 14) throw new Error('Nombre de tables inattendu : ' + count + ' (14 attendues).');

    await new SeedService(sqliteDatabase).ensureInitialContent();
    const packImporter = new ExercisePackImportService(sqliteDatabase);
    const importedBatch = await packImporter.importInitialBatch();
    console.info('[TCF V4.0] Banque locale — lot 001', importedBatch);
    const importedBatch002 = await packImporter.importSecondBatch();
    console.info('[TCF V4.0] Banque locale — lot 002', importedBatch002);
    const importedBatch003 = await packImporter.importThirdBatch();
    console.info('[TCF V4.0] Banque locale — lot 003', importedBatch003);
    const importedBatch004 = await packImporter.importFourthBatch();
    console.info('[TCF V4.0] Banque locale — lot 004', importedBatch004);
    const importedBatch005 = await packImporter.importFifthBatch();
    console.info('[TCF V4.0] Banque locale — lot 005', importedBatch005);
    const importedBatch006 = await packImporter.importSixthBatch();
    console.info('[TCF V4.0] Banque locale — lot 006', importedBatch006);

    const moduleResult = await sqliteDatabase.query(
      "SELECT id, code FROM modules WHERE code IN ('GRAM', 'CE', 'CO', 'EO', 'EE') AND is_active = 1"
    );
    for (const row of (moduleResult.values ?? [])) moduleIds[row.code] = row.id;
    if (!moduleIds.GRAM || !moduleIds.CE || !moduleIds.CO || !moduleIds.EO || !moduleIds.EE) {
      throw new Error('Un des modules de formation n’est pas initialisé.');
    }

    cachedLevelProgress = await progress.getLevelProgress();
    moduleId = moduleIds.GRAM;
    activeModule = 'GRAM';
    activeLevel = 'A1';

    await refreshModuleStats();
    await refreshFavoritesCount();
    await refreshDueReviewBanner();
    updateTrainingControls();
    el.panel.hidden = false;

    if (el.historyButton) el.historyButton.addEventListener('click', showHistory);
    if (el.favoritesButton) el.favoritesButton.addEventListener('click', () => toggleFavoritesPanel().catch(handleModuleError));
    if (el.favoriteToggle) {
      el.favoriteToggle.addEventListener('click', async () => {
        const current = batch[index];
        if (!current?.id) return;
        await progress.toggleFavorite(current.id);
        await refreshFavoriteButton(current);
        await refreshFavoritesCount();
        if (el.favoritesPanel && !el.favoritesPanel.hidden) await loadFavoritesList();
      });
    }
    if (el.dueReviewButton) {
      el.dueReviewButton.addEventListener('click', async () => {
        reviewMode = !reviewMode;
        await refreshDueReviewBanner();
        await loadBatch();
      });
    }
    if (el.editorialFilterToggle) {
      el.editorialFilterToggle.addEventListener('change', async () => {
        editorialFilterOnly = Boolean(el.editorialFilterToggle.checked);
        await loadBatch();
      });
    }

    el.moduleCards.forEach((card) => {
      card.addEventListener('click', () => chooseModule(card.dataset.module).catch(handleModuleError));
    });
    if (el.bankFeedbackButton) {
      el.bankFeedbackButton.addEventListener('click', () => {
        el.feedbackSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.feedbackType.value = 'Nouveau thème';
        el.feedbackMessage.focus();
      });
    }
    if (el.restartModuleButton) {
      el.restartModuleButton.addEventListener('click', async () => {
        try {
          reviewMode = false;
          await exercises.resetCursor({ moduleId, level: activeLevel });
          await loadBatch();
        } catch (error) {
          handleModuleError(error);
        }
      });
    }
    if (el.writingSubject) el.writingSubject.addEventListener('change', displayWritingSubject);
    if (el.writingAnswer) el.writingAnswer.addEventListener('input', updateWritingWordCount);
    if (el.writingSave) el.writingSave.addEventListener('click', saveWritingProduction);
    if (el.writingAnalyze) el.writingAnalyze.addEventListener('click', analyzeWritingProduction);
    if (el.writingApplyCorrections) el.writingApplyCorrections.addEventListener('click', requestApplyWritingCorrections);
    if (el.writingApplyConfirmYes) el.writingApplyConfirmYes.addEventListener('click', confirmApplyWritingCorrections);
    if (el.writingApplyConfirmNo) el.writingApplyConfirmNo.addEventListener('click', () => { if (el.writingApplyConfirm) el.writingApplyConfirm.hidden = true; });
    if (el.writingProductionsToggle) el.writingProductionsToggle.addEventListener('click', toggleWritingProductions);
    if (el.oralSubject) el.oralSubject.addEventListener('change', displayOralSubject);
    if (el.oralRecord) el.oralRecord.addEventListener('click', startOralRecording);
    if (el.oralStop) el.oralStop.addEventListener('click', stopOralRecording);
    if (el.oralSpeech) el.oralSpeech.addEventListener('click', startOralTranscription);
    if (el.oralSpeechStop) el.oralSpeechStop.addEventListener('click', stopOralTranscription);
    if (el.oralSave) el.oralSave.addEventListener('click', saveOralProduction);
    if (el.oralProductionsToggle) el.oralProductionsToggle.addEventListener('click', toggleOralProductions);
    if (el.audioPlay) el.audioPlay.addEventListener('click', playAudio);
    if (el.audioStop) el.audioStop.addEventListener('click', stopAudio);
    if (el.transcriptionButton) {
      el.transcriptionButton.addEventListener('click', () => {
        el.audioTranscript.hidden = !el.audioTranscript.hidden;
        el.transcriptionButton.textContent = el.audioTranscript.hidden ? 'Afficher la transcription' : 'Masquer la transcription';
      });
    }
    el.levelButtons.forEach((button) => {
      button.addEventListener('click', () => chooseLevel(button.dataset.level).catch(handleModuleError));
    });
    if (el.subscriptionClose) el.subscriptionClose.addEventListener('click', closeSubscriptionModal);
    document.querySelectorAll('[data-subscription-plan]').forEach((button) => {
      button.addEventListener('click', () => {
        document.querySelectorAll('[data-subscription-plan]').forEach((plan) => {
          const selected = plan === button;
          plan.classList.toggle('is-selected', selected);
          plan.setAttribute('aria-pressed', String(selected));
        });
        const continueButton = document.querySelector('#subscriptionContinue');
        if (continueButton) continueButton.disabled = false;
        if (el.subscriptionStatus) {
          const duration = button.dataset.subscriptionPlan === '1' ? '1 mois à 1 200 DA' : '3 mois à 3 000 DA';
          el.subscriptionStatus.textContent = 'Formule choisie : ' + duration + '.';
        }
      });
    });
    const subscriptionContinue = document.querySelector('#subscriptionContinue');
    if (subscriptionContinue) {
      subscriptionContinue.addEventListener('click', () => {
        const selectedPlan = document.querySelector('[data-subscription-plan].is-selected');
        if (!selectedPlan) return;
        if (el.paymentProof) el.paymentProof.hidden = false;
        if (el.paymentProof) el.paymentProof.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (el.subscriptionStatus) el.subscriptionStatus.textContent = 'Effectuez votre virement BaridiMob, puis ajoutez une photo du reçu.';
      });
    }
    const paymentWhatsappCopy = document.querySelector('#paymentWhatsappCopy');
    if (paymentWhatsappCopy) {
      paymentWhatsappCopy.addEventListener('click', async () => {
        const number = '+213664871264';
        const copyStatus = document.querySelector('#paymentWhatsappCopyStatus');
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(number);
          } else {
            const temporaryInput = document.createElement('textarea');
            temporaryInput.value = number;
            temporaryInput.setAttribute('readonly', '');
            temporaryInput.style.position = 'fixed';
            temporaryInput.style.opacity = '0';
            document.body.appendChild(temporaryInput);
            temporaryInput.select();
            const copied = document.execCommand('copy');
            temporaryInput.remove();
            if (!copied) throw new Error('Copie indisponible');
          }
          if (copyStatus) copyStatus.textContent = 'Numéro copié.';
        } catch (error) {
          if (copyStatus) copyStatus.textContent = 'Copie impossible. Maintenez le numéro appuyé pour le sélectionner.';
        }
      });
    }
    if (el.paymentProofPhoto) {
      el.paymentProofPhoto.addEventListener('click', takePaymentPhoto);
    }
    if (el.paymentShareButton) {
      el.paymentShareButton.addEventListener('click', async () => {
        const file = paymentPhotoFile;
        const selectedPlan = document.querySelector('[data-subscription-plan].is-selected');
        if (!file || !selectedPlan) return;
        const profile = EXAM_PROFILES[activeExamProfile] || EXAM_PROFILES.canada;
        const duration = selectedPlan.dataset.subscriptionPlan === '1' ? '1 mois - 1 200 DA' : '3 mois - 3 000 DA';
        const message = [
          'Bonjour, je vous envoie mon reçu de paiement TCF Pro pour validation de mon abonnement Premium.',
          'Examen : ' + profile.name,
          'Formule : ' + duration,
          'Paiement CCP : 0008652836 — Clé : 62',
          'Je joins la photo du reçu à ce message.'
        ].join('\n');
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          let binary = '';
          for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
          }
          const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
          const saved = await Filesystem.writeFile({
            path: 'tcf-pro-recu-' + Date.now() + '.' + extension,
            data: btoa(binary),
            directory: Directory.Cache,
            recursive: true
          });
          await Share.share({
            title: 'Reçu de paiement TCF Pro',
            text: message,
            files: [saved.uri],
            dialogTitle: 'Envoyer le reçu de paiement'
          });
          if (el.subscriptionStatus) {
            el.subscriptionStatus.textContent = 'Choisissez WhatsApp dans le menu de partage pour envoyer ensemble le message et la photo du reçu. Premium sera activé après vérification.';
          }
        } catch (error) {
          if (el.subscriptionStatus) {
            el.subscriptionStatus.textContent = error?.name === 'AbortError'
              ? 'Partage annulé. Votre photo reste sélectionnée ; vous pouvez réessayer.'
              : 'Le partage de la photo a échoué. Réessayez ou envoyez le reçu manuellement dans WhatsApp.';
          }
          console.warn('[TCF Pro] Partage du reçu impossible', error);
        }
      });
    }
    if (el.subscriptionModal) {
      el.subscriptionModal.addEventListener('click', (event) => {
        if (event.target === el.subscriptionModal) closeSubscriptionModal();
      });
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeSubscriptionModal();
    });

    await loadBatch();
    if (el.next) {
      el.next.addEventListener('click', async () => {
        try {
          if (index + 1 < batch.length) {
            index += 1;
            await displayQuestion();
          } else {
            await loadBatch();
          }
        } catch (error) {
          status('error', 'Chargement impossible', 'La question ou son document ne peut pas être chargé.', String(error?.message || error));
        }
      });
    }

    status('success', 'Exercices disponibles',
      'Parcours progressif A1–C2, favoris, répétition espacée et ateliers EE/EO prêts hors ligne.',
      count + ' tables vérifiées · ' + batch.length + ' question(s) chargée(s).');
  } catch (error) {
    console.error('[TCF V4.0] Initialisation impossible', error);
    status('error', 'Initialisation à vérifier',
      'La base SQLite ou le pack d’exercices n’a pas pu être initialisé.',
      String(error?.message || error));
  }
}

/* Menu latéral et préférence d'apparence */
function initAppDrawer() {
  const drawer = document.querySelector('#appDrawer');
  const backdrop = document.querySelector('#drawerBackdrop');
  const trigger = document.querySelector('#menuTrigger');
  const close = document.querySelector('#drawerClose');
  const themeToggle = document.querySelector('#themeToggle');
  const themeLabel = document.querySelector('#themeLabel');
  if (!drawer || !backdrop || !trigger) return;
  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    backdrop.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
  };
  const openDrawer = () => {
    backdrop.hidden = false;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
  };
  trigger.addEventListener('click', openDrawer);
  close?.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('[data-menu-target]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = document.getElementById(link.dataset.menuTarget);
      if (target?.id === 'subscriptionModal') {
        closeDrawer();
        openSubscriptionModal();
        return;
      }
      if (target?.id === 'modulesTitle') {
        const subnav = drawer.querySelector('.drawer-subnav');
        if (subnav) {
          subnav.hidden = !subnav.hidden;
          link.setAttribute('aria-expanded', String(!subnav.hidden));
        }
        return;
      }
      if (target?.id === 'drawerSettings') {
        target.hidden = !target.hidden;
        link.setAttribute('aria-expanded', String(!target.hidden));
        if (!target.hidden) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (target?.id === 'aboutInfo') {
        target.open = true;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (link.dataset.menuTarget?.startsWith('moduleCard') && target) {
        closeDrawer();
        target.click();
        return;
      }
      if (target && drawer.contains(target)) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      closeDrawer();
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  const applyTheme = (theme) => {
    document.body.classList.toggle('theme-day', theme === 'day');
    if (themeLabel) themeLabel.textContent = theme === 'day' ? 'Passer en mode nuit' : 'Passer en mode jour';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'day' ? '#f2f5fa' : '#081426');
    try { localStorage.setItem('tcf-v4-theme', theme); } catch { /* stockage facultatif */ }
  };
  let savedTheme = 'night';
  try { savedTheme = localStorage.getItem('tcf-v4-theme') || 'night'; } catch { /* thème nuit par défaut */ }
  applyTheme(savedTheme);
  themeToggle?.addEventListener('click', () => {
    applyTheme(document.body.classList.contains('theme-day') ? 'night' : 'day');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDrawer();
  });
}

initAppDrawer();
initSettings();
initReminder();
// Lancer le message dès l'initialisation, pendant l'écran de démarrage.
void playWelcomeMessage();
void checkForAppUpdate();
start();
