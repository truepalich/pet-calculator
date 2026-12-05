---
status: Living
updated_at: "2026-12-05"
---

# Domain Context — food-calculator

## Glossary

- Activity level — the pet owner's description of an adult pet's everyday activity: low, normal or high (high exists for dogs only). NOT life stage (age-related) and NOT a working-dog category.
- Calorie density — the energy a food provides per 100 g, in kcal; in this feature it comes from the chosen food type, never typed by the owner. NOT energy per cup or per can.
- Daily food amount — the grams of the chosen food type a pet should eat per day: MER ÷ calorie density. NOT the daily energy requirement (that is in kcal, not grams).
- Energy factor — the multiplier that turns RER into MER, looked up from the published factor table for one combination of species, life stage, neutered status and activity level. NOT a free-form modifier (factors are never invented or multiplied together).
- Food type — the kind of food the pet owner feeds: dry or wet, each with a fixed reference calorie density. NOT a brand or product.
- Ideal weight — the body weight in kg the calculation is based on: for an adult pet its target healthy weight; for a young pet (life stage under 12 months) its current weight. NOT an adult pet's current weight when it is over- or underweight, and NOT a young pet's expected adult weight.
- Life stage — the pet's age band used for the energy factor: for dogs under 4 months, 4 to under 12 months, or adult (12 months or older); for cats kitten (under 12 months) or adult (12 months or older). NOT the exact age in months or years.
- MER — maintenance energy requirement: the kcal per day a pet needs, equal to RER × energy factor. NOT RER (the resting baseline).
- Monthly total — the daily food amount × 30 days. NOT a calendar month (28–31 days).
- Neutered status — whether an adult pet is neutered/spayed or intact. NOT relevant for a young pet (life stage under 12 months).
- RER — resting energy requirement: 70 × (ideal weight in kg)^0.75 kcal per day. NOT MER (the daily total including life stage and activity).
- Yearly total — the daily food amount × 365 days. NOT 12 × the monthly total.

## Invariants

- The energy factor always comes from the published factor table; a combination absent from the table is never offered to the pet owner.
- A young pet's (life stage under 12 months) energy factor depends on species and life stage only — neutered status and activity level never change it.
- Monthly and yearly totals are always derived from the unrounded daily food amount.

## Out of scope

- Pregnant or lactating pets, weight-loss plans and pets with medical conditions — the factor set is kept small; the disclaimer tells these owners to consult a veterinarian.
- Senior-specific factors — no published factor in the cited sources.
- Mixed feeding (dry + wet together) and treats — one food type per calculation.
