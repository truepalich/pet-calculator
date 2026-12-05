import { useState, type FormEvent } from "react";
import type { FieldError } from "../../../shared/result.ts";
import { Button } from "../../../shared/ui/Button/index.ts";
import { Disclaimer } from "../../../shared/ui/Disclaimer/index.ts";
import { Field } from "../../../shared/ui/Field/index.ts";
import { NumberInput } from "../../../shared/ui/NumberInput/index.ts";
import {
  ResultCard,
  type ResultItem,
} from "../../../shared/ui/ResultCard/index.ts";
import { Select } from "../../../shared/ui/Select/index.ts";
import {
  calculateFoodAmounts,
  type FoodAmounts,
  type FoodCalculatorInput,
} from "../domain/calculate.ts";
import { normaliseChoices, offeredOptions } from "../domain/options.ts";
import styles from "./FoodCalculator.module.css";
import { formatGrams, formatKilograms } from "./format.ts";

type ChoiceField =
  "species" | "lifeStage" | "neutered" | "activity" | "foodType";
type InputField = ChoiceField | "weight";

const SPECIES_LABELS: Readonly<Record<string, string>> = {
  dog: "Dog",
  cat: "Cat",
};

const YOUNG_PET_HINT =
  "Enter your pet's current weight, not its expected adult weight.";
const ADULT_HINT =
  "If your pet is overweight or underweight, enter its target weight, not its current weight.";

const toOptions = (
  values: readonly string[],
  labels: Readonly<Record<string, string>> = {},
) => values.map((value) => ({ value, label: labels[value] ?? value }));

/** Picks the offered value matching the select's text; empty or unknown → no choice. */
const pick = <T extends string>(value: string, offered: readonly T[]) =>
  offered.find((option) => option === value);

const resultItems = (amounts: FoodAmounts): ResultItem[] => [
  { label: "Daily food amount", value: formatGrams(amounts.dailyGrams) },
  {
    label: "Monthly total",
    value: formatKilograms(amounts.monthlyGrams),
    note: "30 days",
  },
  {
    label: "Yearly total",
    value: formatKilograms(amounts.yearlyGrams),
    note: "365 days",
  },
];

const errorFor = (errors: readonly FieldError[], field: InputField) =>
  errors.find((error) => error.field === field)?.message;

/** The food calculator screen: the form, the result area and the single disclaimer. */
export function FoodCalculator() {
  const [draft, setDraft] = useState<FoodCalculatorInput>({ weight: "" });
  const [errors, setErrors] = useState<readonly FieldError[]>([]);
  const [result, setResult] = useState<FoodAmounts | null>(null);

  const offered = offeredOptions(draft);
  const allSpecies = offered.species;

  const change = (field: InputField, next: FoodCalculatorInput) => {
    setDraft({ ...normaliseChoices(next), weight: next.weight });
    setResult(null);
    setErrors((current) => current.filter((error) => error.field !== field));
  };

  const changeChoice =
    (field: ChoiceField, offeredValues: readonly string[]) => (value: string) =>
      change(field, { ...draft, [field]: pick(value, offeredValues) });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const outcome = calculateFoodAmounts(draft);
    if (outcome.ok) {
      setErrors([]);
      setResult(outcome.value);
    } else {
      setErrors(outcome.errors);
      setResult(null);
    }
  };

  const weightHint =
    draft.lifeStage === undefined
      ? undefined
      : offered.youngPet
        ? YOUNG_PET_HINT
        : ADULT_HINT;

  return (
    <div className={styles.screen}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <Field label="Species" error={errorFor(errors, "species")}>
          {(props) => (
            <Select
              {...props}
              value={draft.species ?? ""}
              options={toOptions(allSpecies, SPECIES_LABELS)}
              onChange={changeChoice("species", allSpecies)}
            />
          )}
        </Field>
        {offered.lifeStages.length > 0 && (
          <Field label="Life stage" error={errorFor(errors, "lifeStage")}>
            {(props) => (
              <Select
                {...props}
                value={draft.lifeStage ?? ""}
                options={toOptions(offered.lifeStages)}
                onChange={changeChoice("lifeStage", offered.lifeStages)}
              />
            )}
          </Field>
        )}
        {offered.neuteredStatuses.length > 0 && (
          <Field label="Neutered status" error={errorFor(errors, "neutered")}>
            {(props) => (
              <Select
                {...props}
                value={draft.neutered ?? ""}
                options={toOptions(offered.neuteredStatuses)}
                onChange={changeChoice("neutered", offered.neuteredStatuses)}
              />
            )}
          </Field>
        )}
        {offered.activityLevels.length > 0 && (
          <Field label="Activity level" error={errorFor(errors, "activity")}>
            {(props) => (
              <Select
                {...props}
                value={draft.activity ?? ""}
                options={toOptions(offered.activityLevels)}
                onChange={changeChoice("activity", offered.activityLevels)}
              />
            )}
          </Field>
        )}
        <Field
          label="Ideal weight (kg)"
          hint={weightHint}
          error={errorFor(errors, "weight")}
        >
          {(props) => (
            <NumberInput
              {...props}
              value={draft.weight}
              onChange={(weight) => change("weight", { ...draft, weight })}
            />
          )}
        </Field>
        <Field label="Food type" error={errorFor(errors, "foodType")}>
          {(props) => (
            <Select
              {...props}
              value={draft.foodType ?? ""}
              options={toOptions(offered.foodTypes)}
              onChange={changeChoice("foodType", offered.foodTypes)}
            />
          )}
        </Field>
        <Button>Calculate</Button>
      </form>
      <ResultCard items={result ? resultItems(result) : undefined} />
      <Disclaimer>
        <p>
          It does not cover pregnant or lactating pets, weight-loss plans,
          senior pets, pets with medical conditions, large-breed puppies still
          growing after 12 months, or feeding more than one food type or treats.
          In those cases, consult a veterinarian.
        </p>
        <p>Energy factors: AAHA 2021, Pet Nutrition Alliance.</p>
      </Disclaimer>
    </div>
  );
}
