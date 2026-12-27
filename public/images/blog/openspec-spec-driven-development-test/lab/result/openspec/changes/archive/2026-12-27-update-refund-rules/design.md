# Design

## Context

退費計算集中在 `src/booking.mjs` 的 `refundAmount(booking, cancelDate)`，只有一個門檻常數 `FULL_REFUND_DAYS = 3`。`booking` 的欄位說明已列出 `bookedDate`，但計算時沒有用到。日期都是 `YYYY-MM-DD` 字串。專案只有計算函式，沒有資料庫或介面。

變更原因見 `proposal.md`，規則內容見 `specs/venue-booking/spec.md`。

## Goals / Non-Goals

**Goals:**

- 新舊天數規則並存，由借用資料決定適用哪一套；停班停課全額退費對新舊預約都適用。
- 維持 `refundAmount(booking, cancelDate)` 的呼叫方式與回傳值型別。

**Non-Goals:**

- 不做標記 `closure` 的介面或資料儲存。
- 不處理已退費後才標記停班停課的補退。函式只依呼叫當下的資料計算。
- 不為里民折扣預留欄位或參數。

## Decisions

### 判斷順序：先看停班停課，再看預約日，最後看天數

1. `closure` 為 `true`：全額退費後結束。
2. `bookedDate` 早於 2027-03-01：套用舊規則後結束。
3. 其餘依新的天數級距計算。

場地組和財務組已確認停班停課不分新舊預約（見 `proposal.md`「已確認的決定」），所以先判斷 `closure`，一次涵蓋新舊預約。若先判斷預約日，新舊兩個分支都要各自處理 `closure`，容易漏掉其中一個。

### 用 `bookedDate` 判斷新舊天數規則，不用取消日或今天的日期

會議明定看 `bookedDate`。這樣同一筆借用不論何時計算，適用的天數規則都一樣，也不需要在 2027-03-01 當天切換程式。`YYYY-MM-DD` 字串可以直接比較先後，不必轉換時區。

### 半額用 `Math.floor(fee / 2)`

符合「元以下捨去」。不用四捨五入，否則 1001 元會退 501 元。

### 只有 `closure === true` 才算停班停課

既有資料沒有這個欄位，未填時視為沒有停班停課，因此不必補資料。

## Risks / Trade-offs

- [`bookedDate` 缺漏時無法判斷適用的天數規則] → 沿用現有欄位約定，視為必填；上線前確認既有借用資料都有值。
- [場地組忘記標記 `closure`，申請人會少拿退費] → 屬於作業流程，由場地組在宣布停班停課時標記。

## Migration Plan

1. 確認既有借用資料都有 `bookedDate`。
2. 在 2027-03-01 前部署。沒有停班停課時，施行日前的預約結果不變，可以提早上線；`closure` 為 `true` 的借用則從部署起就全額退費，不等到 2027-03-01。
3. 需要回復時，還原 `src/booking.mjs`；多出的 `closure` 欄位不影響舊程式，但停班停課不會再自動全額退費。
