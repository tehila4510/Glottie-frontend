import { useState } from 'react';

export default function WordBank({ model, onAnswer, feedback }) {
  const [picked, setPicked] = useState([]);
  const locked = Boolean(feedback);
  const state = locked ? (feedback.isCorrect ? 'is-correct' : 'is-wrong') : '';

  const update = (next) => {
    setPicked(next);
    // Only a sentence that uses every word can be checked.
    onAnswer(next.length === model.tiles.length ? { text: next.map((t) => t.word).join(' ') } : null);
  };

  return (
    <div dir="ltr">
      <div className={`qz-answer-line ${state}`}>
        {picked.length === 0 && <span className="qz-placeholder">Tap the words below</span>}
        {picked.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="qz-word"
            disabled={locked}
            onClick={() => update(picked.filter((t) => t.id !== tile.id))}
          >
            {tile.word}
          </button>
        ))}
      </div>

      <div className="qz-bank">
        {model.tiles.map((tile) => {
          const used = picked.some((t) => t.id === tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              className={`qz-word ${used ? 'is-used' : ''}`}
              disabled={locked || used}
              onClick={() => update([...picked, tile])}
            >
              {tile.word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
