import CloseIcon from '@mui/icons-material/CloseRounded';
import HeartIcon from '@mui/icons-material/FavoriteRounded';

export default function QuizProgress({ current, answered, total, onClose, hearts }) {
  return (
    <header className="qz-header">
      <button type="button" className="qz-close" onClick={onClose} aria-label="Exit quiz" title="Exit quiz">
        <CloseIcon />
      </button>
      <div className="qz-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
        <div className="qz-progress-fill" style={{ width: `${(answered / total) * 100}%` }} />
      </div>
      <span className="qz-count">{current}/{total}</span>
      <span className="qz-hearts" aria-label={`${hearts} hearts left`}>
        <HeartIcon fontSize="small" /> {hearts}
      </span>
    </header>
  );
}
