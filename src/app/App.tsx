import styles from "./App.module.css";
import { PawIcon } from "./PawIcon.tsx";
import { FoodCalculator } from "../features/food-calculator/ui/index.ts";

export function App() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>
        <PawIcon className={styles.icon} />
        Pet Food Calculator
      </h1>
      <p>How much to feed your cat or dog — per day, month and year.</p>
      <FoodCalculator />
    </main>
  );
}
