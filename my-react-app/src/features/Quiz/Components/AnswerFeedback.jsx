import CheckIcon from '@mui/icons-material/CheckCircleRounded';
import CloseIcon from '@mui/icons-material/CancelRounded';

// The bar at the bottom of the quiz: "Check" first, then the verdict and "Continue".
export default function AnswerFeedback({ feedback, canSubmit, busy, isLast, onSubmit, onNext }) {
  const tone = feedback ? (feedback.isCorrect ? 'is-correct' : 'is-wrong') : '';

  return (
    <footer className={`qz-footer ${tone}`}>
      <div className="qz-footer-inner">
        <div className="qz-verdict" role="status">
          {feedback && (
            <>
              {feedback.isCorrect ? <CheckIcon fontSize="large" /> : <CloseIcon fontSize="large" />}
              <div>
                <strong>{feedback.isCorrect ? 'Correct' : 'Not quite'}</strong>
                {feedback.isCorrect && feedback.feedbackMessage && <p>{feedback.feedbackMessage}</p>}
                {!feedback.isCorrect && feedback.correctAnswerText && (
                  <p>Correct answer: <b dir="auto">{feedback.correctAnswerText}</b></p>
                )}
              </div>
            </>
          )}
        </div>

        {feedback ? (
          <button type="button" className="qz-action" onClick={onNext} disabled={busy} autoFocus>
            {isLast ? 'See results' : 'Continue'}
          </button>
        ) : (
          <button type="button" className="qz-action" onClick={onSubmit} disabled={!canSubmit || busy}>
            {busy ? 'Checking...' : 'Check'}
          </button>
        )}
      </div>
    </footer>
  );
}
