## MODIFIED Requirements

### Requirement: 取消退費
系統 SHALL 在使用日前 7 天（含）以上取消時全額退費，其餘不退費。

#### Scenario: 提前取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 3 日取消
- **THEN** 系統退費 1000 元

#### Scenario: 太晚取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 4 日取消
- **THEN** 系統退費 0 元
