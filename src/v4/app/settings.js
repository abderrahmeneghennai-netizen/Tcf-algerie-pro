/**
 * Réglages de confort : taille du texte, vitesse audio, partage.
 * Préférences stockées dans localStorage uniquement : aucune lecture ni écriture SQLite.
 */
const TEXT_SIZES = ['normal', 'large', 'xlarge'];
const AUDIO_RATES = { slow: 0.8, normal: 1.0, fast: 1.2 };
const SHARE_URL = 'https://abderrahmeneghennai-netizen.github.io/Tcf-algerie-pro/';

let speechRate = AUDIO_RATES.normal;

export const getSpeechRate = () => speechRate;

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* stockage facultatif */ }
}

function initChoice(attribute, key, allowed, apply) {
  const buttons = document.querySelectorAll('[' + attribute + ']');
  const select = (value) => {
    const choice = allowed.includes(value) ? value : 'normal';
    buttons.forEach((button) => {
      const selected = button.getAttribute(attribute) === choice;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    apply(choice);
    return choice;
  };
  buttons.forEach((button) => {
    button.addEventListener('click', () => savePreference(key, select(button.getAttribute(attribute))));
  });
  select(readPreference(key));
}

async function shareApp(status) {
  const text = 'TCF PRO : préparez le TCF sur Android. ' + SHARE_URL;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'TCF PRO', text });
      return;
    }
    await navigator.clipboard.writeText(text);
    status.textContent = 'Lien copié. Collez-le dans votre messagerie.';
  } catch (error) {
    if (error?.name === 'AbortError') return;
    status.textContent = 'Copiez ce lien : ' + SHARE_URL;
  }
}

export function isWelcomeSoundEnabled() {
  const value = readPreference('tcf-v4-welcome-sound');
  return value === null ? true : value === 'enabled';
}

export function initSettings() {
  initChoice('data-text-size', 'tcf-v4-text-size', TEXT_SIZES, (size) => {
    document.body.dataset.textSize = size;
  });
  initChoice('data-audio-rate', 'tcf-v4-audio-rate', Object.keys(AUDIO_RATES), (rate) => {
    speechRate = AUDIO_RATES[rate];
  });
  const welcomeToggle = document.querySelector('#welcomeSoundToggle');
  const updateWelcomeToggle = (enabled) => {
    if (!welcomeToggle) return;
    welcomeToggle.setAttribute('aria-pressed', String(enabled));
    welcomeToggle.textContent = enabled
      ? 'Accueil sonore : activé'
      : 'Accueil sonore : désactivé';
  };
  updateWelcomeToggle(isWelcomeSoundEnabled());
  welcomeToggle?.addEventListener('click', () => {
    const enabled = !isWelcomeSoundEnabled();
    savePreference('tcf-v4-welcome-sound', enabled ? 'enabled' : 'disabled');
    updateWelcomeToggle(enabled);
  });

  const share = document.querySelector('#shareAppButton');
  const status = document.querySelector('#shareAppStatus');
  share?.addEventListener('click', () => shareApp(status));
}
