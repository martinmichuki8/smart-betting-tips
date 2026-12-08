import { useEffect, useState } from 'react';
import { getTips } from './api.js';
import TipCard from './TipCard.jsx';
import styles from './App.module.css';

const CATEGORIES = {
  daily: { name: 'Daily free tips', icon: '🏆', text: 'Free daily football betting tips' },
  mixed_free: { name: 'Mixed free tips', icon: '🎲', text: 'Free mixed betting tips for various sports' },
};
const PANELS = [
  { key: 'today', title: 'Today’s picks', empty: 'Today’s picks are not posted yet. Check back later.' },
  { key: 'previous', title: 'Previous results', empty: 'No tips were posted yesterday.' },
];

export default function App() {
  const [category, setCategory] = useState('daily');
  const [tab, setTab] = useState('today');
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    setResult({});
    getTips(category)
      .then((data) => !stale && setResult({ category, data }))
      .catch(() => !stale && setResult({ category, failed: true }));
    return () => { stale = true; };
  }, [category, attempt]);

  const current = CATEGORIES[category];
  const otherId = category === 'daily' ? 'mixed_free' : 'daily';
  const other = CATEGORIES[otherId];
  const ready = result.category === category;

  const choose = (id) => {
    setCategory(id);
    setTab('today');
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.wrap}>
          <h1 className={styles.brand}>Smart Betting Tips</h1>
        </div>
      </header>

      <main className={styles.wrap}>
        <button className={styles.switch} onClick={() => choose(otherId)}>
          <span className={styles.icon} aria-hidden="true">{other.icon}</span>
          <span>
            <strong>{other.name}</strong>
            <small>{other.text}</small>
          </span>
          <span className={styles.view}>View</span>
        </button>

        <div className={styles.heading}>
          <h2>{current.icon} {current.name}</h2>
          <p>{current.text}</p>
        </div>

        <div className={styles.tabs}>
          {PANELS.map((p) => (
            <button key={p.key} aria-pressed={tab === p.key} onClick={() => setTab(p.key)}>
              {p.title}
            </button>
          ))}
        </div>

        {!ready && <p className={styles.notice} role="status">Loading tips…</p>}

        {ready && result.failed && (
          <div className={styles.notice} role="alert">
            <p>Tips could not load. Check your connection and try again.</p>
            <button className={styles.retry} onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          </div>
        )}

        {ready && result.data && (
          <div className={styles.columns}>
            {PANELS.map((p) => (
              <section key={p.key} className={`${styles.panel} ${tab === p.key ? styles.active : ''}`}>
                <h3>{p.title}</h3>
                {result.data[p.key].length === 0 && <p className={styles.notice}>{p.empty}</p>}
                {result.data[p.key].map((tip, i) => (
                  <TipCard key={`${tip.home}-${tip.away}-${i}`} tip={tip} />
                ))}
              </section>
            ))}
          </div>
        )}
      </main>

      <footer className={`${styles.wrap} ${styles.footer}`}>
        18+ only. Betting can be addictive. Set limits and gamble responsibly. Tips are for information only and no result is guaranteed.
      </footer>
    </>
  );
}
