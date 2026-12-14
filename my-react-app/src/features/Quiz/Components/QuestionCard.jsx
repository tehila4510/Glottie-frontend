import { getSettings } from '../../Settings/settings';
import { useEffect, useState } from 'react';
import VolumeIcon from '@mui/icons-material/VolumeUpRounded';
import SlowIcon from '@mui/icons-material/SlowMotionVideoRounded';

import ChoiceList from './answers/ChoiceList';
import TextAnswer from './answers/TextAnswer';
import WordBank from './answers/WordBank';
import SpeakAnswer from './answers/SpeakAnswer';
import { buildQuestionModel } from '../utils/questionModel';
import { speak, stopSpeaking } from '../utils/speech';

const ANSWERS = {
  choice: ChoiceList,
  multi: ChoiceList,
  text: TextAnswer,
  words: WordBank,
  speak: SpeakAnswer,
};

function SpeakerButton({ onClick, label, large, children }) {
  return (
    <button type="button" className={`qz-speaker ${large ? 'qz-speaker--large' : ''}`} onClick={onClick} aria-label={label} title={label}>
      {children}
    </button>
  );
}

function withBlanks(text) {
  return text.split(/_{2,}/).flatMap((part, i) =>
    i === 0 ? [part] : [<span key={i} className="qz-blank" aria-label="blank" />, part],
  );
}

export default function QuestionCard({ question, answer, onAnswer, feedback }) {
  // Built once per question (the card is keyed by question), so shuffling stays put.
  const [model] = useState(() => buildQuestionModel(question));
  const [audioFailed, setAudioFailed] = useState(false);
  const Answer = ANSWERS[model.input];
  const isListening = model.label === 'Listening';
  const hasAudio = Boolean(model.listenText || model.audioUrl);

  const play = (rate = 0.9) => {
    if (!model.audioUrl) {
      speak(model.listenText, rate);
      return;
    }
    const audio = new Audio(model.audioUrl);
    audio.playbackRate = (rate < 0.9 ? 0.75 : 1) * getSettings().speechRate;
    audio.play().catch(() => setAudioFailed(true));
  };

  useEffect(() => {
    const timer = isListening && hasAudio ? setTimeout(play, 350) : null;
    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="qz-card">
      <span className="qz-label">{model.label}</span>
      <h2 className="qz-instruction">{model.instruction}</h2>

      {isListening && hasAudio && (
        <div className="qz-listen">
          <SpeakerButton large label="Play audio" onClick={() => play()}><VolumeIcon fontSize="large" /></SpeakerButton>
          <SpeakerButton label="Play slowly" onClick={() => play(0.6)}><SlowIcon /></SpeakerButton>
        </div>
      )}
      {isListening && (audioFailed || !hasAudio) && (
        <p className="qz-hint qz-hint--error">The recording for this question is missing.</p>
      )}

      {model.passage && <blockquote className="qz-passage" dir="ltr">{model.passage}</blockquote>}

      {model.prompt && (
        <div className="qz-prompt-row">
          {model.input === 'speak' && (
            <SpeakerButton label="Hear it" onClick={() => play()}><VolumeIcon /></SpeakerButton>
          )}
          {model.readAloud && (
            <SpeakerButton label="Read aloud" onClick={() => speak(model.readAloud)}><VolumeIcon /></SpeakerButton>
          )}
          <p className={`qz-prompt ${model.input === 'speak' ? 'qz-prompt--target' : ''}`} dir={model.rtl ? 'rtl' : 'ltr'}>
            {withBlanks(model.prompt)}
          </p>
        </div>
      )}

      <Answer model={model} answer={answer} onAnswer={onAnswer} feedback={feedback} />
    </section>
  );
}
