import { useEffect, useRef, useState } from 'react';
import MicIcon from '@mui/icons-material/MicRounded';
import TextAnswer from './TextAnswer';
import { stopSpeaking } from '../../utils/speech';

const Recognition = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null;

const ERRORS = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser, or type instead.',
  'no-speech': "We didn't hear anything. Try again.",
};

export default function SpeakAnswer({ answer, onAnswer, feedback }) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [typing, setTyping] = useState(!Recognition);
  const recognitionRef = useRef(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const record = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    stopSpeaking();
    setError('');

    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.onresult = (e) => onAnswer({ text: e.results[0][0].transcript });
    recognition.onerror = (e) => setError(ERRORS[e.error] ?? 'Speech recognition is unavailable right now.');
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  if (typing) {
    return (
      <>
        {!Recognition && <p className="qz-hint">This browser can't record speech, so type the words instead.</p>}
        <TextAnswer answer={answer} onAnswer={onAnswer} feedback={feedback} />
      </>
    );
  }

  return (
    <div className="qz-speak">
      <button
        type="button"
        className={`qz-mic ${listening ? 'is-live' : ''}`}
        onClick={record}
        disabled={Boolean(feedback)}
        aria-label={listening ? 'Stop recording' : 'Start recording'}
      >
        <MicIcon fontSize="large" />
      </button>
      <p className="qz-hint" aria-live="polite">
        {listening ? 'Listening...' : answer ? `We heard: "${answer.text}"` : 'Tap the microphone and speak'}
      </p>
      {error && <p className="qz-hint qz-hint--error">{error}</p>}
      {!feedback && (
        <button type="button" className="qz-link" onClick={() => setTyping(true)}>
          Can't speak now? Type instead
        </button>
      )}
    </div>
  );
}
