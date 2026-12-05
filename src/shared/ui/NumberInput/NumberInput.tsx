import type { InputHTMLAttributes } from "react";
import styles from "./NumberInput.module.css";

export interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode" | "value" | "onChange"
> {
  value: string;
  onChange: (value: string) => void;
}

/** Text box for decimal numbers; passes the raw text through — parsing belongs to the domain. */
export function NumberInput({ value, onChange, ...rest }: NumberInputProps) {
  return (
    <input
      {...rest}
      className={styles.input}
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
