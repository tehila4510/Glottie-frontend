import { useNavigate } from 'react-router-dom';
import './Landing.css';

const SKILLS = ['Vocabulary', 'Grammar', 'Verbs', 'Listening', 'Reading', 'Writing', 'Pronunciation', 'Phrases'];

const FEATURES = [
  {
    image: '/level.png',
    title: 'Start at your level',
    text: 'Choose a level or take a short placement test, then unlock new skills as you move up.',
  },
  {
    image: '/streak.png',
    title: 'Keep your streak alive',
    text: 'Earn XP, protect your hearts and come back every day. Small steps add up.',
  },
  {
    image: '/teacherAI.png',
    title: 'Practise with Glottie Teacher',
    text: 'Chat in English with your own teacher, then review your mistakes and watch your progress.',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const getStarted = () => navigate('/register');
  const logIn = () => navigate('/login');

  return (
    <div className="lp">
      <header className="lp-header">
        <div className="lp-brand">
          <img src="/logo2.png" alt="" />
          GLOTTIE
        </div>
        <button className="lp-btn lp-btn-white lp-btn-small" onClick={logIn}>Log in</button>
      </header>

      <section className="lp-hero">
        <img className="lp-mascot" src="/logo.png" alt="Glottie the owl" />
        <div className="lp-hero-text">
          <h1>The fun, friendly way to learn English!</h1>
          <button className="lp-btn lp-btn-main" onClick={getStarted}>Get started</button>
          <button className="lp-btn lp-btn-white" onClick={logIn}>I already have an account</button>
        </div>
      </section>

      <ul className="lp-skills" aria-label="Skills">
        {SKILLS.map((name) => (
          <li key={name}>
            <img src={name === 'Pronunciation' ? '/pronun.png' : `/${name.toLowerCase()}.png`} alt="" />
            {name}
          </li>
        ))}
      </ul>

      {FEATURES.map((f) => (
        <section className="lp-feature" key={f.title}>
          <div>
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </div>
          <img src={f.image} alt="" />
        </section>
      ))}

      <section className="lp-final">
        <h2>Ready for your first lesson?</h2>
        <button className="lp-btn lp-btn-white" onClick={getStarted}>Get started</button>
      </section>
    </div>
  );
}
