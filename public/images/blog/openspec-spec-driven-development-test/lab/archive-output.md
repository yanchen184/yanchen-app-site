# 歸檔測試的完整輸出

OpenSpec 2.4.2，2.1.0 的輸出相同。由 `archive-lab.mjs` 產生。

```text
===== 1 任務沒做完 =====
$ openspec archive a-seven-days --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: 1/2 tasks
Warning: 1 incomplete task(s) found. Continuing due to --yes flag.

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'a-seven-days' archived as '2026-12-27-a-seven-days'.
[exit 0]

===== 2 MODIFIED 名稱打錯 =====
$ openspec archive typo --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
venue-booking MODIFIED failed for header "### Requirement: 取消與退費" - not found
Aborted. No files were changed.
[exit 1]

===== 3 已有的需求用 ADDED =====
$ openspec archive dup --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
venue-booking ADDED failed for header "### Requirement: 取消退費" - already exists
Aborted. No files were changed.
[exit 1]

===== 4 兩個變更改同一條需求，情境名稱相同 =====
$ openspec validate --changes --strict
✓ change/a-seven-days
✓ change/b-handling-fee
Totals: 2 passed, 0 failed (2 items)
[exit 0]

$ openspec archive a-seven-days --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'a-seven-days' archived as '2026-12-27-a-seven-days'.
[exit 0]

$ openspec validate b-handling-fee --strict
Change 'b-handling-fee' is valid
[exit 0]

$ openspec archive b-handling-fee --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'b-handling-fee' archived as '2026-12-27-b-handling-fee'.
[exit 0]

$ openspec validate --specs --strict
✓ spec/venue-booking
Totals: 1 passed, 0 failed (1 items)
[exit 0]

歸檔後的主規格：
系統 SHALL 在使用日前 3 天（含）以上取消時全額退費，並扣除手續費 30 元，其餘不退費。

#### Scenario: 提前取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 7 日取消
- **THEN** 系統退費 970 元

#### Scenario: 太晚取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 8 日取消
- **THEN** 系統退費 0 元

===== 5 兩個變更改同一條需求，先歸檔的那個多加一個情境 =====
$ openspec archive a-seven-days --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'a-seven-days' archived as '2026-12-27-a-seven-days'.
[exit 0]

$ openspec archive b-handling-fee --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
venue-booking MODIFIED failed for header "### Requirement: 取消退費" - current spec contains scenario(s) not present in the modified block: "一個月前取消". The modified block has 2 scenarios; the current spec has 3 scenarios. It adds none. Refresh the change spec before archiving to avoid dropping scenarios.
Aborted. No files were changed.
[exit 1]

===== 6 在沒有 openspec 的資料夾驗證 =====
$ openspec validate --specs --strict
✖ Error: No OpenSpec root found from the current directory.
Fix: Run openspec init to create a root here.
[exit 1]

===== 7 規格資料夾是空的 =====
$ openspec validate --specs --strict
No items found to validate.
[exit 0]

===== 8 主規格有一條標題寫成「### 需求：」，再去改它前面那條 =====
$ openspec validate --specs --strict
✓ spec/venue-booking
Totals: 1 passed, 0 failed (1 items)
[exit 0]

$ openspec validate --changes --strict
Totals: 0 passed, 1 failed (1 items)
Details: openspec validate edit-overlap --type change
✗ change/edit-overlap
  ✗ [ERROR] venue-booking/spec.md: MODIFIED "同一時段只接受一筆借用" omits scenario(s) the current spec still has: "提前取消", "太晚取消". The modified block has 2 scenarios; the current spec has 4 scenarios. It adds none. Copy the omitted scenarios into the MODIFIED block (a MODIFIED requirement replaces the whole block, so archive refuses to drop them).
[exit 1]

$ openspec archive edit-overlap --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
venue-booking MODIFIED failed for header "### Requirement: 同一時段只接受一筆借用" - current spec contains scenario(s) not present in the modified block: "提前取消", "太晚取消". The modified block has 2 scenarios; the current spec has 4 scenarios. It adds none. Refresh the change spec before archiving to avoid dropping scenarios.
Aborted. No files were changed.
[exit 1]

歸檔後剩下的需求標題：
### Requirement: 單次借用時數上限
### Requirement: 同一時段只接受一筆借用
### 需求：取消退費

===== 9 照官方建議：兩個分支各自合併，再回主分支歸檔 =====
$ git init -q -b main  [exit 0]
$ git add -A  [exit 0]
$ git commit -qm base  [exit 0]
$ git switch -qc site-team  [exit 0]
$ git add -A  [exit 0]
$ git commit -qm a  [exit 0]
$ git switch -q main  [exit 0]
$ git switch -qc finance-team  [exit 0]
$ git add -A  [exit 0]
$ git commit -qm b  [exit 0]
$ git switch -q main  [exit 0]
$ git merge --no-edit -q site-team  [exit 0]
$ git merge --no-edit -q finance-team  [exit 0]
$ openspec archive a-seven-days --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'a-seven-days' archived as '2026-12-27-a-seven-days'.
[exit 0]

$ openspec archive b-handling-fee --yes
Proposal warnings in proposal.md (non-blocking):
  ⚠ Why section must be at least 50 characters
Task status: ✓ Complete

Specs to update:
  venue-booking: update
Applying changes to openspec/specs/venue-booking/spec.md:
  ~ 1 modified
Totals: + 0, ~ 1, - 0, → 0
Specs updated successfully.
Change 'b-handling-fee' archived as '2026-12-27-b-handling-fee'.
[exit 0]

歸檔後的主規格：
系統 SHALL 在使用日前 3 天（含）以上取消時全額退費，並扣除手續費 30 元，其餘不退費。

#### Scenario: 提前取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 7 日取消
- **THEN** 系統退費 970 元

#### Scenario: 太晚取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 8 日取消
- **THEN** 系統退費 0 元

```
