// 把每日檢查的結果記到 GitHub issue：同一時間只有一張，內容有變才留言，全部正常就自動關閉。
// 用法：node check/issue.js <比對結果代碼> <瀏覽器結果代碼> [--dry-run]   需要 gh 和 GH_TOKEN
const { execFileSync } = require("child_process"), fs = require("fs"), crypto = require("crypto");
const [game, smoke] = process.argv.slice(2, 4).map(Number), dry = process.argv.includes("--dry-run");
const LABEL = "game-update", TITLE = "遊戲改版，翻譯或版面需要檢查";
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" }).trim();
const act = (...a) => { if (dry) console.log("[dry-run] gh " + a.map((x) => x.length > 60 ? x.slice(0, 60).replace(/\n/g, " ") + "…" : x).join(" ")); else console.log(gh(...a)); };
const read = (f) => fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
// 代碼 1＝真的有問題；2 以上＝連不上或腳本出錯，不開 issue，讓工作變紅就好
if (![0, 1].includes(game) || ![0, 1].includes(smoke)) { console.error("檢查沒有跑完（" + game + "、" + smoke + "），這次不更新 issue"); process.exit(1); }
const report = read("report-game.md") + "\n" + read("report-smoke.md");
// 遊戲版本號每次更新都會變，不算內容有變
const sig = crypto.createHash("sha256").update(report.replace(/遊戲版本 `[^`]*`/g, "")).digest("hex").slice(0, 12);
const body = report + "\n---\n這張 issue 由每日檢查自動建立和更新，修好後會自動關閉。\n<!-- sig:" + sig + " -->";
const open = JSON.parse(dry && process.env.FAKE_ISSUES || gh("issue", "list", "--label", LABEL, "--state", "open", "--json", "number,body", "--limit", "1"))[0];
if (game === 0 && smoke === 0) {
  if (open) act("issue", "close", String(open.number), "--comment", "✅ 今天的檢查全部正常，自動關閉。"); else console.log("一切正常，沒有 issue 要更新");
} else if (!open) {
  act("label", "create", LABEL, "--color", "D93F0B", "--description", "每日檢查發現遊戲有變動", "--force");
  act("issue", "create", "--title", TITLE, "--label", LABEL, "--body", body);
} else if (!open.body.includes("sig:" + sig)) {
  act("issue", "edit", String(open.number), "--body", body);
  act("issue", "comment", String(open.number), "--body", "檢查結果有變，上面的內容已更新。");
} else console.log("跟上次一樣，不重複通知（#" + open.number + "）");
