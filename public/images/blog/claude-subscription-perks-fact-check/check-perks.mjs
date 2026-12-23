// check-perks.mjs v2 (2026-12-23)
// 只讀：claude --version、claude auth status、claude ultrareview --help。不啟動任何計費動作。
// 用法：node check-perks.mjs
import { execSync } from "node:child_process";

const claude = (...args) => {
  try {
    return execSync(`claude ${args.join(" ")}`, { encoding: "utf8", timeout: 30000 });
  } catch (e) {
    return String(e.stdout || "");
  }
};

const atLeast = (v, min) => {
  const a = v.split(".").map(Number);
  const b = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return true;
};

const version = (claude("--version").match(/\d+\.\d+\.\d+/) || ["0.0.0"])[0];
let auth = {};
try {
  auth = JSON.parse(claude("auth", "status"));
} catch {
  auth = {};
}
const plan = auth.subscriptionType || "unknown";
const firstParty = (auth.apiProvider || "firstParty") === "firstParty";
const viaClaudeAi = auth.authMethod === "claude.ai";
const hasSubcommand = claude("ultrareview", "--help").includes("multi-agent code review");
const personal = ["pro", "max", "ultra"].includes(plan);
const org = ["team", "enterprise"].includes(plan);

// 官方規則（code.claude.com/docs/en/ultrareview，2026-12-23 讀取）
// Pro/Max/Ultra：3 次免費；Team/Enterprise：沒有免費次數、要 v2.1.321 以上且組織開啟 usage credits。
const ultrareview = !(viaClaudeAi && firstParty && hasSubcommand)
  ? [false, "要 claude.ai 登入、第一方 API"]
  : personal
    ? [true, "3 次免費（一次性）"]
    : org
      ? [atLeast(version, "2.1.321"), "無免費次數，費用記到組織；需 v2.1.321+"]
      : [false, "方案不適用"];

const rows = [
  ["ultrareview", ...ultrareview],
  ["每月 API 額度", ["max", "ultra", "team"].includes(plan), "Max 100／Ultra 200／Team 最高 500 美元"],
  ["Guest Pass（/passes）", personal, "收到的人須從未付費訂閱"],
  ["Limit Reset", null, "Settings > Usage 看有沒有發放"],
  ["Projects（公開 beta）", personal || org ? null : false, "個人方案分批開放，Team/Enterprise 由 Owner 開啟"],
];

console.log(`Claude Code ${version} | 登入 ${auth.authMethod ?? "unknown"} | 方案 ${plan}`);
for (const [name, ok, note] of rows) {
  const tag = ok === null ? "[看網頁]" : ok ? "[適用]  " : "[不適用]";
  console.log(`${tag} ${name}：${note}`);
}
