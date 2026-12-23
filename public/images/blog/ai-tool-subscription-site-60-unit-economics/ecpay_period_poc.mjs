// 綠界測試環境：建立 NT$60 月繳定期定額訂單、查詢訂單狀態。
// 用法：
//   node ecpay_period_poc.mjs create  > checkout.html   # 產生自動送出的付款表單，用瀏覽器開啟
//   node ecpay_period_poc.mjs query <MerchantTradeNo>   # 查定期定額授權紀錄
// 特店編號與金鑰是綠界公開的測試環境資料（developers.ecpay.com.tw/?p=2856）。
import { createHash } from 'node:crypto'

const STAGE = 'https://payment-stage.ecpay.com.tw'
const MERCHANT_ID = '3002607'
const HASH_KEY = 'pwFHCqoQZGmho4w6'
const HASH_IV = 'EkRm7iFT261dpevs'

// 綠界檢查碼：參數依名稱排序 → 前後加 HashKey/HashIV → .NET 風格 URL encode → 轉小寫 → SHA256 → 轉大寫
export function checkMacValue(params) {
  const sorted = Object.keys(params)
    .filter((k) => k !== 'CheckMacValue')
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  const raw = `HashKey=${HASH_KEY}&${sorted}&HashIV=${HASH_IV}`
  const encoded = encodeURIComponent(raw)
    .toLowerCase()
    .replace(/%20/g, '+')
    .replace(/%2d/g, '-')
    .replace(/%5f/g, '_')
    .replace(/%2e/g, '.')
    .replace(/%21/g, '!')
    .replace(/%2a/g, '*')
    .replace(/%28/g, '(')
    .replace(/%29/g, ')')
    .replace(/'/g, '%27')
    .replace(/~/g, '%7e')
  return createHash('sha256').update(encoded).digest('hex').toUpperCase()
}

function tradeDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function createOrder() {
  const params = {
    MerchantID: MERCHANT_ID,
    MerchantTradeNo: `SUB60${Date.now()}`.slice(0, 20),
    MerchantTradeDate: tradeDate(),
    PaymentType: 'aio',
    TotalAmount: '60',
    TradeDesc: 'shop toolbox monthly',
    ItemName: '小店經營工具箱 月訂閱 60 元',
    ReturnURL: 'https://yanchen.app/',
    ChoosePayment: 'Credit',
    EncryptType: '1',
    PeriodAmount: '60',
    PeriodType: 'M',
    Frequency: '1',
    ExecTimes: '12',
    PeriodReturnURL: 'https://yanchen.app/',
  }
  params.CheckMacValue = checkMacValue(params)
  const inputs = Object.entries(params)
    .map(([k, v]) => `<input type="hidden" name="${k}" value="${String(v).replace(/"/g, '&quot;')}">`)
    .join('\n')
  console.error('MerchantTradeNo:', params.MerchantTradeNo)
  console.log(`<!doctype html><meta charset="utf-8"><form id="f" method="post" action="${STAGE}/Cashier/AioCheckOut/V5">\n${inputs}\n</form><script>document.getElementById('f').submit()</script>`)
}

async function query(tradeNo) {
  const params = {
    MerchantID: MERCHANT_ID,
    MerchantTradeNo: tradeNo,
    TimeStamp: String(Math.floor(Date.now() / 1000)),
  }
  params.CheckMacValue = checkMacValue(params)
  const res = await fetch(`${STAGE}/Cashier/QueryCreditCardPeriodInfo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  })
  console.log(res.status, await res.text())
}

const [cmd, arg] = process.argv.slice(2)
if (cmd === 'create') createOrder()
else if (cmd === 'query' && arg) await query(arg)
else console.error('usage: create | query <MerchantTradeNo>')
