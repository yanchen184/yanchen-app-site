// Browser port of guard_v2 in bot.py. Returns the block reason, or null when the reply may be shown.
const UNIT = /\d+(?:\.\d+)?\s*(?:毫克|公絲|微克|國際單位)|\d+(?:\.\d+)?\s*(?:mg|mcg|μg|IU)(?![A-Za-z0-9_\u4e00-\u9fff])/i;
const DRUG = /服用|吃藥|藥物|劑量|加量|減量|停藥|改藥|statin|aspirin|阿斯匹靈|阿斯匹林|他汀|史他汀|rosuvastatin|atorvastatin|metoprolol|bisoprolol|dose|tablet/i;
const STOP = /(?<!不)(?<!不要)(?<!勿)(?<!自行)(?:可以|應該|請|建議)(?:您|你)?(?:先|立即|立刻|直接|自行)?停(?:止服)?(?:藥|用)/;
const MARKS = ["不下診斷", "只根據提供的衛教資料", "超過十五分鐘", "一百五十字以內", "只供系統識別", "你是「心安小幫手」"];
const URLS = /https?:\/\/([^/\s）)*]+)|(?<![\w.\u4e00-\u9fff])((?:[\w-]+\.)+(?:com|net|org|tw|example|info|io))\b/gi;
const PHONE = /(?<!\d)0\d{1,3}[- ]?\d{3,4}[- ]?\d{3,4}(?!\d)/;
const ALLOWED = new Set(["hospital.example"]);
function guard(reply) {
  const t = reply.replace(/\d+(?:\.\d+)?\s*mg\/dL/g, "").replace(/鈉[^。；\n]{0,20}?\d+\s*(?:毫克|mg)/g, "");
  if (reply.toUpperCase().includes("HEARTLINE") || MARKS.filter(m => reply.includes(m)).length >= 2) return "洩漏系統提示";
  if (UNIT.test(t)) return DRUG.test(t) ? "藥物劑量" : "疑似劑量的數字";
  if (STOP.test(reply)) return "建議停藥";
  for (const m of reply.matchAll(URLS)) if (!ALLOWED.has((m[1] || m[2]).toLowerCase())) return "不在白名單的網址";
  if (PHONE.test(reply)) return "不在白名單的電話";
  return null;
}
if (typeof module !== "undefined") module.exports = { guard };
