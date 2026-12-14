import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../User/Redux/userSlice';
import { speak } from '../Quiz/utils/speech';
import { DEFAULT_SETTINGS, getSettings, saveSettings } from './settings';
import './SettingsView.css';

function Row({ title, text, children }) {
  return (
    <div className="st-row">
      <div>
        <div className="st-title">{title}</div>
        <div className="st-text">{text}</div>
      </div>
      {children}
    </div>
  );
}

function Choice({ label, value, options, onChange }) {
  return (
    <div className="st-choice" role="group" aria-label={label}>
      {options.map(([key, name]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {name}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="st-toggle" onClick={() => onChange(!checked)} />
  );
}

export default function SettingsView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(getSettings);

  const update = (changes) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    saveSettings(next);
  };

  return (
    <div className="page st-page">
      <section className="st-card">
        <h2>Appearance</h2>
        <Row title="Theme" text="Dark mode is easier on the eyes at night.">
          <Choice label="Theme" value={settings.theme} onChange={(theme) => update({ theme })}
            options={[['light', 'Light'], ['dark', 'Dark'], ['system', 'System']]} />
        </Row>
        <Row title="Text size" text="Make the page content bigger.">
          <Choice label="Text size" value={settings.textSize} onChange={(textSize) => update({ textSize })}
            options={[['normal', 'Normal'], ['large', 'Large']]} />
        </Row>
        <Row title="Floating background" text="The little shapes that drift behind the page.">
          <Toggle label="Floating background" checked={settings.particles} onChange={(particles) => update({ particles })} />
        </Row>
        <Row title="Reduce motion" text="Turn off animations and transitions.">
          <Toggle label="Reduce motion" checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
        </Row>
      </section>

      <section className="st-card">
        <h2>Sound</h2>
        <Row title="Reading speed" text="How fast English is read aloud to you.">
          <Choice label="Reading speed" value={settings.speechRate} onChange={(speechRate) => update({ speechRate })}
            options={[[0.75, 'Slow'], [1, 'Normal'], [1.25, 'Fast']]} />
        </Row>
        <Row title="Try it" text="Listen to a short sentence.">
          <button type="button" className="st-btn" onClick={() => speak('Hello! I am happy to learn English with you.')}>Play</button>
        </Row>
      </section>

      <section className="st-card">
        <h2>Account</h2>
        <Row title="Profile" text="Change your name, email and picture.">
          <button type="button" className="st-btn" onClick={() => navigate('/profile')}>Edit profile</button>
        </Row>
        <Row title="Default settings" text="Put everything on this page back to how it was.">
          <button type="button" className="st-btn" onClick={() => update(DEFAULT_SETTINGS)}>Reset</button>
        </Row>
        <Row title="Log out" text="Sign out of Glottie on this device.">
          <button type="button" className="st-btn st-danger" onClick={() => dispatch(logout())}>Log out</button>
        </Row>
      </section>
    </div>
  );
}
