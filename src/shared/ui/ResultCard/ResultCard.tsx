import styles from "./ResultCard.module.css";

export interface ResultItem {
  label: string;
  value: string;
  note?: string;
}

export interface ResultCardProps {
  items?: readonly ResultItem[];
}

/** Always-present polite live region; empty until there are labelled values to show. */
export function ResultCard({ items }: ResultCardProps) {
  return (
    <div role="status" aria-live="polite" className={styles.card}>
      {items && items.length > 0 && (
        <dl className={styles.list}>
          {items.map((item) => (
            <div key={item.label} className={styles.row}>
              <dt className={styles.label}>{item.label}</dt>
              <dd className={styles.value}>
                {item.value}
                {item.note && (
                  <span className={styles.note}> ({item.note})</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
