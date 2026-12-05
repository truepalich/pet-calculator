import type { ReactNode } from "react";
import styles from "./Disclaimer.module.css";

export interface DisclaimerProps {
  /** Feature-specific exclusions and source credit. */
  children?: ReactNode;
}

/** Product-wide "indicative, not veterinary advice" notice with a slot for feature details. */
export function Disclaimer({ children }: DisclaimerProps) {
  return (
    <div role="note" className={styles.disclaimer}>
      <p className={styles.lead}>
        This result is indicative and is not veterinary advice.
      </p>
      {children}
    </div>
  );
}
