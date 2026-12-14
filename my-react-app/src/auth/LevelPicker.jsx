// LevelPicker.jsx
import React, { useState } from 'react';
import { LEVELS } from './data';

export default function LevelPicker({ onSelectLevel, onStartTest }) {
    const [selected, setSelected] = useState(null);

    return (
        <div className="level-section">
            <div className="level-section-title">What's your English level?</div>
            <div className="level-options">
                {LEVELS.map((lv) => (
                    <button
                        type="button"
                        aria-pressed={selected === lv.id}
                        key={lv.id}
                        style={{ '--level': lv.color }}
                        className={`level-card ${selected === lv.id ? 'selected' : ''}`}
                        onClick={() => setSelected(lv.id)}
                    >
                        <span className="level-badge">{lv.emoji}</span>
                        <span className="level-info">
                            <span className="level-name">{lv.name}</span>
                            <span className="level-desc">{lv.desc}</span>
                        </span>
                        <span className="level-number">Level {lv.id}</span>
                    </button>
                ))}
            </div>
            <button className="btn-main" disabled={!selected} onClick={() => onSelectLevel(selected)}>
                {selected ? `Start at level ${selected}` : 'Choose a level'}
            </button>
            <div className="divider">or</div>
            <button type="button" className="test-card" onClick={onStartTest}>
                Not sure? Take a short placement test
            </button>
        </div>
    );
}