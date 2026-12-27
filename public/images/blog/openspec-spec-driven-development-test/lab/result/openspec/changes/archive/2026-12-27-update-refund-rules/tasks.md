# Tasks

## 1. 新舊規則分流與退費級距

- [x] 1.1 在 `src/booking.mjs` 的 `refundAmount` 依 `bookedDate` 分流，早於 2027-03-01 的借用維持舊規則；在 `test/booking.test.mjs` 加入「施行日前一天預約」與「舊預約太晚取消」的測試，執行 `npm test` 確認新測試與既有測試都通過
- [x] 1.2 為 2027-03-01（含）以後的預約實作 7 天全額、3 到 6 天半額（元以下捨去）、2 天以內不退費；為「取消退費」的 6 個情境與「施行日當天預約」各加一個測試，執行 `npm test` 確認通過

## 2. 停班停課

- [x] 2.1 在 `refundAmount` 判斷 `bookedDate` 之前，加入 `closure` 為 `true` 時全額退費，新舊預約都適用；為「停班停課全額退費」的 4 個情境（含「舊預約遇到停班停課」）與 `closure` 未填加入測試，執行 `npm test` 確認通過
- [x] 2.2 更新 `src/booking.mjs` 中 `booking` 的欄位註解，加入 `closure` 並說明未填視為沒有停班停課；對照規格確認欄位名稱與意義一致

## 3. 整合檢查

- [x] 3.1 逐一對照 `specs/venue-booking/spec.md` 的 13 個情境，確認每個都有對應測試，且 `npm test` 與 `openspec validate update-refund-rules --strict` 都通過
