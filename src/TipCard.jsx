import styles from './TipCard.module.css';

const confidence = (n) =>
  n >= 85 ? ['High', styles.high] : n >= 70 ? ['Medium', styles.medium] : ['Low', styles.low];

export default function TipCard({ tip }) {
  const [label, level] = confidence(tip.confidence);
  const won = tip.result === 'Won';

  return (
    <article className={styles.card}>
      <div className={styles.match}>
        <p className={styles.meta}>
          <span>{tip.league}</span>
          <time>{tip.time}</time>
        </p>
        <div className={styles.teams}>
          <span>{tip.home}</span>
          <strong className={styles.score}>{tip.score || 'vs'}</strong>
          <span>{tip.away}</span>
        </div>
        <p className={styles.pick}>Pick: <strong>{tip.prediction}</strong></p>
        <p className={styles.meta}>
          <span className={level}>{label} confidence</span>
          {tip.isCompleted && tip.result && (
            <strong className={won ? styles.won : styles.lost}>{won ? '✓' : '✕'} {tip.result}</strong>
          )}
        </p>
      </div>
      <div className={styles.stub}>
        <span>Odds</span>
        <strong>{tip.odds}</strong>
      </div>
    </article>
  );
}
