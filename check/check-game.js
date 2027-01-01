// 每日檢查：抓線上最新的遊戲，跟字典和上次確認過的內容比對。只檢查，不會修改翻譯。
//   node check/check-game.js            有問題時 exit 1；連不上遊戲 exit 2
//   node check/check-game.js --accept   翻譯更新完後，把目前的遊戲內容記成「已確認」（改寫 check/known.json）
//   node check/check-game.js --accept "Well Worn|Inkwell"   只確認名稱符合的項目
//   --dict 路徑  換字典（預設 extension/dict.js）；--game 資料夾  用存好的 index.html 和 s.js，不連線
// known.json 只存名稱和雜湊值，不存遊戲的原文。
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const acorn = require("acorn");
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? "" : process.argv[i + 1]; };
const URL_ = "https://flowtyper.io/", KNOWN = path.join(__dirname, "known.json");
const DICT = path.resolve(arg("dict") || path.join(__dirname, "..", "extension", "dict.js"));
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 10);

// ---------- 面板靠這些東西認畫面；遊戲改掉就會抓不到 ----------
const HOOKS = {
  "打字畫面": ["Type the passage", "nextWords", "Current word"],
  "打字時的規則提示": ["id=\"readingBar\"", "id=\"readingName\""],
  "單字卡和縮圖": ["bank-card", "data-word=", "word-effect effect-", "foot-bank-pearl", "base price"],
  "滑過的說明": ["'role','tooltip'", "bank-card-details", "bank-ability"],
  "型錄和選單字": ["wordSort", "Product catalogue", "bankSize"],
  "三選一": ["Pick one", "bench-brief", "bench-detail"],
  "選機器": ["One machine per night", "Edit Words", "Arrange Words", "Boost Words"],
  "選 Augment": ["Choose a press augment", "augmentShelf", "run-tools"],
  "選型號和難度": ["Choose your Flow Typer model", "aria-label=\"Difficulty "],
  "夜市": ["footPass", "footSpoken", "Living Ink captured"],
  "徽章": ["pinDetails", "badgeDetail", "achievementToast"],
  "教學": ["tourCard"],
  "每日過關和戰績": [" of target $", "Special visit · ", "Final Block", "Endless · Block "],
  "結算和收據": ["Contract lost", "Contract won", "Endless run over", "Endless run ended", "View receipt", "Sales ledger", "Back to results", "Best streak"],
};
// 道具以外、面板本來就不翻的：單字包名稱、商店裝飾、外觀
const SKIP = /^(PACKS|pack|shopCatalog|roomStock|rematchShapes|pressModels|salesRep)$/;
const TEXT = /^(text|brief|detail|meaning|rule|hint|instruction|lesson|body|line|role|[a-z]+(?:Body|Title|Lesson)|title|prompt)$/;

async function get(url) {
  for (let i = 0; ; i++) try {
    const r = await fetch(url, { signal: AbortSignal.timeout(60e3) }); if (!r.ok) throw Error("HTTP " + r.status); return await r.text();
  } catch (e) { if (i === 2) throw e; await new Promise((ok) => setTimeout(ok, 5000 * (i + 1))); }
}
async function load() {
  const dir = arg("game");
  if (dir) return { html: fs.readFileSync(path.join(dir, "index.html"), "utf8"), js: fs.readFileSync(path.join(dir, "s.js"), "utf8"), build: path.basename(path.resolve(dir)) };
  const html = await get(URL_), file = html.match(/[\w./-]*flow\.[a-z0-9]+\.js/)?.[0];
  if (!file) throw Error("網頁裡找不到遊戲程式（flow.*.js），可能整個改版了");
  return { html, js: await get(new URL(file, URL_).href), build: file.match(/flow\.(\w+)/)[1] };
}

// ---------- 從遊戲程式讀出資料表 ----------
function strings(n, out = []) { // 一個值裡所有的文字（包含 條件 ? "a" : "b" 和樣板字串）
  if (!n || typeof n !== "object") return out;
  if (Array.isArray(n)) { n.forEach((x) => strings(x, out)); return out; }
  if (n.type === "Literal") { if (typeof n.value === "string") out.push(n.value); return out; }
  if (n.type === "TemplateLiteral") { out.push(n.quasis.map((q) => q.value.cooked).join("{}")); strings(n.expressions, out); return out; }
  for (const k in n) if (k !== "type" && n[k] && typeof n[k] === "object") strings(n[k], out);
  return out;
}
function tables(js) {
  const items = new Map(), menus = new Map();
  const add = (table, name, text) => { const k = table + " / " + name; items.set(k, { table, name, text: (items.get(k)?.text || "") + text }); };
  (function walk(n, table, key) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach((x) => walk(x, table, ""));
    if (n.type === "VariableDeclarator" && n.id.name && /^(Object|Array|Call|New|ArrowFunction)Expression$/.test(n.init?.type)) { table = n.id.name; key = ""; }
    // 一列一筆的表，例如難度和型號：[["名稱", "說明", …], …]
    if (n.type === "ArrayExpression" && n.elements.length > 1) for (const row of n.elements) {
      const [a, b] = row?.type === "ArrayExpression" ? row.elements.map((x) => strings(x).join("|")) : [];
      if (a && b && /^[A-Z][A-Za-z ’-]{2,30}$/.test(a) && / [a-z]/.test(b) && !SKIP.test(table)) add(table, a, strings(row).join("|"));
    }
    if (n.type === "ObjectExpression") {
      const props = Object.fromEntries(n.properties.filter((p) => p.key).map((p) => [p.key.name ?? p.key.value, p.value]));
      const named = strings(props.name?.type === "Literal" || props.name?.type === "TemplateLiteral" ? props.name : props.title?.type === "Literal" ? props.title : null)[0];
      const text = Object.entries(props).filter(([k]) => TEXT.test(k)).map(([k, v]) => k + "=" + strings(v).join("|")).filter((x) => / /.test(x)).join("\n");
      const name = named || (text && /^[a-z]+$/.test(key || "") ? key : "");
      if (name && /[A-Za-z]/.test(name) && !SKIP.test(table) && (named || text)) add(table, name, text);
      // 下拉選單這類「代號：顯示文字」的表
      const list = Object.entries(props);
      if (!key && /^[A-Z_]{4,}$/.test(table) && list.length > 2 && list.every(([, v]) => v.type === "Literal" && typeof v.value === "string" && /^[A-Z][a-z]/.test(v.value)) && !SKIP.test(table)) for (const [k, v] of list) menus.set(table + " / " + k, v.value);
      for (const [k, v] of list) walk(v, table, k);
      return;
    }
    for (const k in n) if (k !== "type" && n[k] && typeof n[k] === "object") walk(n[k], table, "");
  })(acorn.parse(js, { ecmaVersion: "latest", sourceType: "script" }), "其他", "");
  return { items, menus };
}
// 標題、按鈕、無障礙標籤：看版面有沒有多出新東西
function labels(all) {
  const out = new Set();
  for (const m of all.matchAll(/<(h[1-3]|button|summary|option|legend)\b[^>]*>([^<>'"$`{}]{3,60})</g)) out.add(m[1] + " " + m[2].trim());
  for (const m of all.matchAll(/aria-label="([A-Z][^"'<>$`{}+]{3,60})"/g)) out.add("label " + m[1].trim());
  return [...out].filter((x) => /[a-z]{3}/i.test(x.split(" ").slice(1).join(" ")));
}

(async () => {
  let game;
  try { game = await load(); } catch (e) { console.error("連不上遊戲：" + e.message); process.exit(2); }
  const all = game.html + game.js, D = new Function(fs.readFileSync(DICT, "utf8") + "\nreturn { FT_LOOKUP, FT_DECK, FT_BADGE, FT_NORM, FT_MARKS: typeof FT_MARKS === 'undefined' ? null : FT_MARKS };")();
  const { items, menus } = tables(game.js), ui = labels(all);
  const covered = (name) => !!(D.FT_LOOKUP(name, true) || D.FT_BADGE[D.FT_NORM(name)] || D.FT_DECK[D.FT_NORM(name)]);
  const now = {
    build: game.build,
    items: Object.fromEntries([...items].map(([k, x]) => [k, hash(x.text)]).sort()),
    menus: Object.fromEntries([...menus].map(([k, v]) => [k, hash(v)]).sort()),
    ui: ui.map(hash).sort(),
  };
  const only = arg("accept");
  if (only && !only.startsWith("--")) {
    const o = JSON.parse(fs.readFileSync(KNOWN, "utf8")), re = new RegExp(only, "i"); let n = 0;
    for (const t of ["items", "menus"]) for (const k in now[t]) if (re.test(k) && o[t][k] !== now[t][k]) { o[t][k] = now[t][k]; n++; }
    fs.writeFileSync(KNOWN, JSON.stringify(o, null, 1) + "\n"); console.log(`已確認 ${n} 個項目`); return;
  }
  if (process.argv.includes("--accept")) {
    fs.writeFileSync(KNOWN, JSON.stringify(now, null, 1) + "\n");
    console.log(`已確認版本 ${game.build}：${items.size} 個項目、${menus.size} 個選單文字`); return;
  }
  const old = JSON.parse(fs.readFileSync(KNOWN, "utf8"));
  const bad = [], info = [], section = (list, title, rows) => { if (rows.length) list.push({ title, rows }); };
  section(bad, "面板認不出的畫面（遊戲改了版面）", Object.entries(HOOKS).map(([k, v]) => [k, v.filter((x) => !all.includes(x))]).filter(([, v]) => v.length).map(([k, v]) => `${k}：找不到 ${v.map((x) => "`" + x + "`").join("、")}`));
  if (items.size < 150) section(bad, "讀不到遊戲的道具表", [`只讀到 ${items.size} 個項目，遊戲程式的寫法可能變了，要先修檢查腳本`]);
  const fresh = [...items].filter(([k]) => !(k in old.items));
  section(bad, "新的項目，還沒翻譯", fresh.filter(([, x]) => !covered(x.name)).map(([k]) => k));
  section(bad, "新的項目，名稱有中文，說明要確認", fresh.filter(([, x]) => covered(x.name)).map(([k]) => k));
  section(bad, "原文改過，中文可能過時", [...items.keys()].filter((k) => k in old.items && old.items[k] !== now.items[k]));
  section(bad, "下拉選單或固定文字改過", [...menus.keys()].filter((k) => old.menus[k] !== now.menus[k]).map((k) => `${k}：${menus.get(k)}`));
  const marks = [...new Set([...game.js.matchAll(/\b(?:WORD_EFFECTS|BANK_STATUSES|PRISM_EDITS)\s*=\s*\{([\s\S]*?)\n\};/g)].flatMap((m) => [...m[1].matchAll(/^ {1,2}(\w+):\{/gm)].map((x) => x[1])))];
  section(bad, "單字縮圖沒有中文對照", D.FT_MARKS ? marks.filter((k) => k !== "awaken" && !D.FT_MARKS[k]) : []);
  section(info, "遊戲拿掉的項目（字典可以清掉，不影響使用）", Object.keys(old.items).filter((k) => !(k in now.items)));
  const seen = new Set(old.ui); section(info, "畫面上新的標題、按鈕或標籤", ui.filter((x) => !seen.has(hash(x))));

  const count = (l) => l.map((s) => `- ${s.title}：**${s.rows.length}**`).join("\n");
  const full = (l) => l.map((s) => `#### ${s.title}\n${s.rows.map((r) => "- " + r).join("\n")}`).join("\n\n");
  const text = `## ${bad.length ? "⚠ 遊戲有變動，翻譯需要檢查" : "✅ 翻譯和目前的遊戲相符"}\n\n遊戲版本 \`${game.build}\`（上次確認 \`${old.build}\`），共比對 ${items.size} 個項目、${Object.keys(HOOKS).length} 種畫面。\n\n` +
    (bad.length ? `### 要處理\n${count(bad)}\n\n` : "") + (info.length ? `### 僅供參考\n${count(info)}\n\n` : "") +
    (bad.length || info.length ? `<details><summary>完整清單（⚠ 會劇透道具名稱）</summary>\n\n${full([...bad, ...info])}\n\n</details>\n` : "");
  // 執行紀錄只印數量，細節放在摘要的摺疊區
  console.log(text.replace(/<details>[\s\S]*<\/details>\n?/, ""));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
  if (arg("out")) fs.writeFileSync(arg("out"), text);
  process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.error("檢查腳本自己出錯：", e); process.exit(3); });
