import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import TrophyIcon from '@mui/icons-material/EmojiEventsRounded';
import StarIcon from '@mui/icons-material/StarRounded';
import RetryIcon from '@mui/icons-material/ReplayRounded';
import CheckIcon from '@mui/icons-material/CheckCircleRounded';
import CloseIcon from '@mui/icons-material/CancelRounded';
import TimeIcon from '@mui/icons-material/ScheduleRounded';
import XpIcon from '@mui/icons-material/BoltRounded';
import '../styles/quizResult.css';

const TIERS = [
  { min: 90, tone: 'gold', Icon: TrophyIcon, title: 'Outstanding!', text: 'You really know this material.' },
  { min: 70, tone: 'green', Icon: StarIcon, title: 'Great job!', text: 'Solid work. Keep this pace.' },
  { min: 0, tone: 'purple', Icon: RetryIcon, title: 'Keep practicing', text: 'Every round makes you stronger.' },
];

const RADIUS = 66;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Counts from 0 up to the target, so the numbers land rather than just appear.
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    let start;
    const step = (now) => {
      start ??= now;
      const t = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function formatDuration(minutes) {
  if (minutes == null) return '—';
  const seconds = Math.round(minutes * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function Confetti() {
  const [dots] = useState(() =>
    Array.from({ length: 36 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: ['#7B5EFF', '#3B8FFF', '#FFB800', '#22C67A', '#FF5C7A', '#FF8C42'][i % 6],
      animationDelay: `${Math.random() * 0.8}s`,
      animationDuration: `${1.8 + Math.random() * 1.6}s`,
    })),
  );
  return (
    <div className="qr-confetti" aria-hidden="true">
      {dots.map((style, i) => <span key={i} style={style} />)}
    </div>
  );
}

function Stat({ icon, tone, value, label }) {
  return (
    <div className={`qr-stat qr-stat--${tone}`}>
      {icon}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export default function QuizResult({ result, correctCount, totalQuestions, onHome, onPlayAgain }) {
  const navigate = useNavigate();
  const hearts = useSelector((state) => state.user.currentUser?.hearts);

  const accuracy = totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const wrong = totalQuestions - correctCount;
  const xpGained = result?.xp ?? 0;
  const { tone, Icon, title, text } = TIERS.find((tier) => accuracy >= tier.min);

  const shownAccuracy = useCountUp(accuracy);
  const shownXp = useCountUp(xpGained);
  const shownScore = useCountUp(result?.score ?? 0);

  return (
    <div className="qr-page">
      {accuracy >= 70 && <Confetti />}

      <section className="qr-card">
        <header className={`qr-hero qr-hero--${tone}`}>
          <span className="qr-badge"><Icon /></span>
          <h1>{title}</h1>
          <p>{text}</p>
        </header>

        <div className="qr-body">
          <div className={`qr-ring qr-ring--${tone}`} role="img" aria-label={`${accuracy}% correct`}>
            <svg viewBox="0 0 160 160">
              <circle className="qr-ring-track" cx="80" cy="80" r={RADIUS} />
              <circle
                className="qr-ring-value"
                cx="80" cy="80" r={RADIUS}
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - shownAccuracy / 100)}
              />
            </svg>
            <div>
              <strong>{shownAccuracy}%</strong>
              <span>{correctCount} of {totalQuestions}</span>
            </div>
          </div>

          {result?.score != null && (
            <div className="qr-score">
              <div>
                <strong>Score</strong>
                <span>Weighted by question level and speed</span>
              </div>
              <b>{shownScore}<small>/100</small></b>
            </div>
          )}

          <div className="qr-stats">
            <Stat icon={<CheckIcon />} tone="green" value={correctCount} label="Correct" />
            <Stat icon={<CloseIcon />} tone="red" value={wrong} label="Wrong" />
            <Stat icon={<TimeIcon />} tone="blue" value={formatDuration(result?.durationInMinutes)} label="Time" />
            <Stat icon={<XpIcon />} tone="gold" value={`+${shownXp}`} label="XP" />
          </div>

          {xpGained === 0 && totalQuestions < 10 && (
            <p className="qr-note">XP is awarded when you complete all 10 questions.</p>
          )}

          <div className="qr-actions">
            {onPlayAgain && hearts !== 0 && (
              <button type="button" className="qr-btn qr-btn--primary" onClick={onPlayAgain}>Play again</button>
            )}
            <button type="button" className={`qr-btn ${hearts === 0 ? 'qr-btn--primary' : ''}`} onClick={onHome}>
              Back to home
            </button>
          </div>

          {hearts === 0 && <p className="qr-note">You're out of hearts. They refill every two hours.</p>}

          {wrong > 0 && (
            <button type="button" className="qr-link" onClick={() => navigate('/errors')}>
              Review my mistakes
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
