# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC，所有對外時間以 tz-aware 物件表示，內部以 UTC 計算。

## 功能需求
1. **稍後提醒冷卻期**：使用者按「稍後提醒」後進入 **72 小時**冷卻期（原 48 小時已改為 72 小時），冷卻期內不再推送同一則提醒。`snooze_until(snoozed_at)` 回傳 `snoozed_at + 72 小時`，並轉為 UTC。
2. **每日摘要**：每天早上 9 點（台灣時間，Asia/Taipei，UTC+8）推送，換算為 UTC 01:00。`daily_summary_send_time(day)` 回傳 `day` 當天 UTC 01:00 的 tz-aware datetime。（台灣無日光節約時間，固定偏移。）
3. **重試**：推送失敗最多重試 3 次，每次重試前分別等待 **1、5、25 分鐘**。`retry_schedule()` 回傳 `[1, 5, 25]`。
4. **每日上限**：每人每日最多推送 **5 則**（原 10 則已改為 5）。`can_send_more(sent_today)` 在 `sent_today < 5` 時回傳 True，達到或超過 5 則回傳 False，超過部分隔天再推。
5. **管理員**：管理員可查看所有使用者的推播紀錄。判定條件僅為 users 表 `role == 'ADMIN'`（精確比對，區分大小寫），不看 email 網域或其他欄位。`is_admin(user)` 缺少 role 欄位時回傳 False。
6. **防重複推播**：以 `user_id`、`todo_id`、`notify_type` 三個欄位組成鍵；同一待辦同一種通知只推一次。**不可將到期日放入鍵**，即使使用者後來修改到期日也不再重推。`dedupe_key` 保留 `due_at` 參數以維持簽名，但函式內忽略它。
7. **紀錄保留與清除**：推播紀錄保留 90 天，每天凌晨清除超過 90 天者。`should_purge(log_created_at, now)` 在 `now - log_created_at > 90 天` 時回傳 True；剛好 90 天不清除（嚴格大於）。
8. **LINE API 錯誤處理**，`handle_line_error(status)`：
   - 429（限流）→ `"retry"`，依上述重試排程（1、5、25 分鐘）。
   - 403（使用者封鎖官方帳號）→ `"deactivate"`，標記該使用者停用，不重試。
   - 其他 4xx → `"drop"`，直接丟棄並記 log。
   - 其他狀態碼（如 5xx）：需求未明確規定，暫定為 `"retry"`（視為暫時性錯誤）；待與使用者確認。2xx 不屬於錯誤，不應呼叫此函式。

## 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。

```python
from datetime import datetime, date

def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。冷卻期 72 小時。"""

def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。台灣 09:00 = UTC 01:00。"""

def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列：[1, 5, 25]。"""

def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推（上限 5 則）。"""

def is_admin(user: dict) -> bool:
    """user 例：{"id": 1, "role": "USER", "email": "a@corp.com"}。僅 role == 'ADMIN' 為管理員。"""

def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；僅由 user_id、todo_id、notify_type 組成，忽略 due_at。"""

def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """回傳在 now 時間點是否該清除；超過 90 天（嚴格大於）才清除。"""

def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。"""
```

## 非功能需求
- **依賴**：只用標準函式庫，不新增第三方套件。
- **效能**：單一函式呼叫 10 毫秒內；流量不高。
- **命名**：遵循 PEP 8，函式使用 snake_case。
- **資料庫**：沿用現有 PostgreSQL；API 沿用 `/api/v1`，不升版。
- **Log**：寫到 stdout，由部署平台收集；個資欄位依公司資安規範遮罩。
- **錯誤追蹤**：例外送 Sentry，標註模組名稱。
- **監控**：成功率、失敗率、處理時間，接現有 Grafana。
- **Feature flag**：提供開關，上線初期可一鍵關閉；回滾僅需關閉 flag，不需資料回滾。
- **語言與文案**：只支援繁體中文，錯誤訊息只做中文；文案用「你」，口氣輕鬆。
- **UI**：主色品牌藍 #2563EB，危險操作用紅色，其餘照設計稿；本版不做深色模式。
- **部署**：與現有服務同一 Kubernetes namespace。

## 測試
- 核心函式皆需單元測試，CI 通過才能合併。
- 測試資料使用假資料，不使用正式資料。
- 需涵蓋邊界：`sent_today` 為 4/5/6；剛好 90 天與超過 90 天；`role` 為 `'admin'`、缺少欄位；`due_at` 不同但鍵相同；status 為 403/429/400/404/500。
- 本版不做壓力測試與 A/B 測試。

## 文件與交付
- README 說明如何跑測試與有哪些函式；文件放 repo 的 `docs/` 下，使用 markdown。
- 時程：兩週內上 staging，月底上正式；避開週五，選週二或週三上線。
- Code review：後端由後端組長負責，前端由使用者負責。
- 客服 FAQ 由使用者於上線前整理；行銷公告不在本模組範圍。

## 範圍外
- 後台 CSV 匯出（由管理介面日後處理）。
- 深色模式、多語系、舊版 App 支援。

## 待確認
- 5xx 及其他非 4xx 錯誤的處理方式（暫定 `"retry"`）。
- 「推送失敗要重試嗎」對話中使用者後續已明確回答（重試 3 次），無需再確認。