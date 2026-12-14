import { useEffect } from 'react';
import CheckIcon from '@mui/icons-material/CheckRounded';
import CloseIcon from '@mui/icons-material/CloseRounded';

export default function ChoiceList({ model, answer, onAnswer, feedback }) {
  const { options, layout, input } = model;
  const multi = input === 'multi';
  const locked = Boolean(feedback);
  const chosen = multi ? answer?.optionIds ?? [] : [answer?.optionId];

  const choose = (option) => {
    if (locked) return;
    if (!multi) {
      onAnswer({ optionId: option.optionId, text: option.optionText });
      return;
    }
    const ids = chosen.includes(option.optionId)
      ? chosen.filter((id) => id !== option.optionId)
      : [...chosen, option.optionId];
    const texts = options.filter((o) => ids.includes(o.optionId)).map((o) => o.optionText);
    onAnswer(ids.length ? { optionIds: ids, text: texts.join(', ') } : null);
  };

  // Number keys pick an answer.
  useEffect(() => {
    const onKey = (e) => {
      const option = options[Number(e.key) - 1];
      if (option) choose(option);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const stateOf = (option) => {
    const isChosen = chosen.includes(option.optionId);
    if (!locked) return isChosen ? 'is-selected' : '';
    if (feedback.correctOptionIds?.includes(option.optionId)) return 'is-correct';
    return isChosen ? 'is-wrong' : 'is-muted';
  };

  return (
    <div className={`qz-choices qz-choices--${layout}`}>
      {options.map((option, i) => {
        const state = stateOf(option);
        const [left, right] = option.optionText.split(' = ');
        return (
          <button
            key={option.optionId}
            type="button"
            className={`qz-choice ${state}`}
            aria-pressed={chosen.includes(option.optionId)}
            disabled={locked}
            onClick={() => choose(option)}
          >
            <span className="qz-choice-key">{i + 1}</span>
            {layout === 'pairs' && right ? (
              <span className="qz-pair">
                <strong>{left}</strong>
                <span>{right}</span>
              </span>
            ) : (
              <span className="qz-choice-text">{option.optionText}</span>
            )}
            {state === 'is-correct' && <CheckIcon className="qz-choice-mark" />}
            {state === 'is-wrong' && <CloseIcon className="qz-choice-mark" />}
          </button>
        );
      })}
    </div>
  );
}
