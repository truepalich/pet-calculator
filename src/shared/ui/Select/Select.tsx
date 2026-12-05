import type { SelectHTMLAttributes } from "react";
import styles from "./Select.module.css";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange" | "children"
> {
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
}

/** Controlled select that starts on an empty placeholder option. */
export function Select({
  value,
  options,
  onChange,
  placeholder = "Choose…",
  ...rest
}: SelectProps) {
  const offered = options.some((option) => option.value === value);
  return (
    <span className={styles.wrapper}>
      <select
        {...rest}
        className={styles.select}
        value={offered ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
