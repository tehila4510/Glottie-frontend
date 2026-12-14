import { getSettings } from '../../Settings/settings';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

const PREFERRED_VOICES = ['Google US English', 'Microsoft Aria', 'Samantha'];

export function stopSpeaking() {
  synth?.cancel();
}

export function speak(text, rate = 0.9) {
  if (!synth || !text) return;
  synth.cancel();

  // Blanks are read as a pause rather than "underscore underscore".
  const utterance = new SpeechSynthesisUtterance(text.replace(/_{2,}/g, ' ... '));
  utterance.lang = 'en-US';
  utterance.rate = rate * getSettings().speechRate;

  const voices = synth.getVoices();
  const voice =
    voices.find((v) => PREFERRED_VOICES.some((name) => v.name.includes(name))) ??
    voices.find((v) => v.lang.startsWith('en'));
  if (voice) utterance.voice = voice;

  synth.speak(utterance);
}
