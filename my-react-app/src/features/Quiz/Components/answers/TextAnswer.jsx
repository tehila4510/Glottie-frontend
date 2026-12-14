export default function TextAnswer({ answer, onAnswer, feedback }) {
  const state = feedback ? (feedback.isCorrect ? 'is-correct' : 'is-wrong') : '';

  return (
    <input
      type="text"
      className={`qz-input ${state}`}
      placeholder="Type your answer in English"
      aria-label="Your answer"
      autoComplete="off"
      spellCheck={false}
      dir="ltr"
      value={answer?.text ?? ''}
      onChange={(e) => onAnswer(e.target.value.trim() ? { text: e.target.value } : null)}
      readOnly={Boolean(feedback)}
      autoFocus
    />
  );
}
