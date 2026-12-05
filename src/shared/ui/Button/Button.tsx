import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** Primary action button; a submit button unless another type is given. */
export function Button({ type = "submit", ...rest }: ButtonProps) {
  return <button {...rest} type={type} className={styles.button} />;
}
