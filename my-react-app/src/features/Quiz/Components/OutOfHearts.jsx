import HeartIcon from '@mui/icons-material/HeartBrokenRounded';

export default function OutOfHearts({ onHome }) {
  return (
    <div className="qz-page">
      <div className="qz-body">
        <section className="qz-card qz-empty" role="alert">
          <HeartIcon className="qz-empty-icon" />
          <h2>You're out of hearts</h2>
          <p>Hearts refill every two hours. Come back a little later to start a new quiz.</p>
          <button type="button" className="qz-action" onClick={onHome}>Back to home</button>
        </section>
      </div>
    </div>
  );
}
