## task 1
**Changed:** `harness/SYSTEM.md` now tells the executor to read the policy and normalize codes (`.strip().upper()`), allow mixed notations, read `utf-8-sig`, and raise rather than skip or guess; I took `dom`'s approach and left out `inv`'s `tabular.py` and its day-first claim about dates.
**Evidence:** both base runs gave 739772.05 and both candidates 741225.95; the 1453.90 gap is exactly the two November `posted ` rows the base dropped (366.83 + 1087.07), and `dom` got there without a helper.
**Unproven:** this merged prompt hasn't been run, each candidate had only one run on this one file, nothing shows the raise-don't-skip or mixed-notation lines change results, and 741225.95 is agreement between runs, not a verified answer.

## task 2
**Changed:** `harness/SYSTEM.md` gained `dom`'s minus-sign paragraph, so it now matches `candidates/dom/SYSTEM.md`; I left out `inv`'s `cells.py` helper because it showed no better result and adds a dependency.
**Evidence:** `base2` crashed on a leading Unicode minus (`−7662.04`), while `base1`, `inv` and `dom` all wrote 119176.42; `dom`'s program normalizes that character before checking signs, as the paragraph says.
**Unproven:** one `dom` run on one file can't show the crash rate has dropped (the base succeeded once in two) or that `dom` beats `inv`, other files and policies are untested, and 119176.42 is agreement between runs, not a verified answer (I ran nothing myself).

## task 3
**Changed:** nothing, so `harness/` stays as the base; `candidates/dom/SYSTEM.md` reads the same as the base, and `inv`'s only addition, a printed tally, didn't change the result.
**Evidence:** `base1`, `base2`, `inv` and `dom` all wrote 616789.81, and my hand calculation from `ledger.csv` under the task policy gives the same total from 20 rows, matching `inv`'s "Rows used: 20".
**Unproven:** whether the tally helps or hurts on other files or policies (it could make results easier to check, but `inv` ran only once), and this ledger shows no failure that could separate the harnesses.

