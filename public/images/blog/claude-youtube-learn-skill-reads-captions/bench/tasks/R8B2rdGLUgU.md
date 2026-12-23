用 jq 1.8 處理 JSON。把 8 題的 jq filter（只寫 filter 本身，不含 jq 指令、不含外層引號）寫進 answer.json，格式 {"q1":"...", ..., "q8":"..."}。
資料 A：{"user":{"name":"Ann","email":"ann@example.com"},"message":"hello","tags":["x","y"]}
資料 B：[{"id":1,"name":"Ann","age":22},{"id":2,"name":"Ben","age":25},{"id":3,"name":"Cat","age":31}]
資料 C：{"iss_position":{"latitude":"10.5","longitude":"-20.25"},"timestamp":1700000000,"message":"success"}
q1（A）原樣排版輸出整份
q2（A）取出 user 物件
q3（A）取出 message
q4（B）逐筆輸出每個人的 id
q5（B）只輸出第一個人的 id
q6（B）逐筆輸出年齡大於 25 的人（整個物件）
q7（B）逐筆輸出年齡小於 23 的人（整個物件）
q8（C）依序輸出緯度、經度兩個值
寫完檔就結束。
