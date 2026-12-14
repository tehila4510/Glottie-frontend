const KEY = 'glottie-settings';

export const DEFAULT_SETTINGS = {
  theme: 'light',        // light | dark | system
  textSize: 'normal',    // normal | large
  speechRate: 1,         // multiplier for the reading voice
  particles: true,
  reduceMotion: false,
};

export function getSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

export function applySettings(settings = getSettings()) {
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark.matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.text = settings.textSize;
  root.dataset.particles = settings.particles ? 'on' : 'off';
  root.dataset.motion = settings.reduceMotion ? 'reduced' : 'full';
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // storage is blocked: the choice still applies until the page reloads
  }
  applySettings(settings);
}

// follow the computer's theme while "system" is chosen
systemDark.addEventListener('change', () => applySettings());
