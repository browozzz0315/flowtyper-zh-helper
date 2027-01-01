(() => {
  "use strict";
  // 原則：只讀遊戲 DOM，不改內容、不監聽鍵盤、不搶焦點。
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  const textOf = (el) => clean(el && (el.innerText ?? el.textContent));
  // 遊戲會把沒在用的畫面藏在頁面裡，所以一定要確認真的看得到
  const visible = (el) => !!el && el.getClientRects().length > 0 &&
    (!el.checkVisibility || el.checkVisibility({ visibilityProperty: true })) &&
    !el.closest('[inert], [aria-hidden="true"]');

  // 套件更新後，還沒重新整理的分頁會跟套件斷線：不能存設定，但面板要能照常操作
  const VERSION = chrome.runtime.getManifest().version;
  const connected = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  function save(data) {
    if (!connected()) return;
    try { Promise.resolve(chrome.storage.local.set(data)).catch(() => {}); } catch { /* 已斷線 */ }
  }

  // ---------- 讀取畫面 ----------
  // 從標題往後找第一段說明，最多往上爬 3 層，不超出 limit
  function descAfter(el, limit) {
    for (let n = el, i = 0; n && n !== limit && i < 3; n = n.parentElement, i++) {
      for (let s = n.nextElementSibling; s; s = s.nextElementSibling) {
        const t = textOf(s);
        if (t.length > 8) return t;
      }
    }
    return "";
  }

  const isWord = (name, desc) => /^[a-z]{2,}$/.test(name) && (desc || "").length <= 40 && !/[.!?]$/.test(desc || "");

  // 有沒有打開「Details」（或按住 Shift）
  const detailsOn = (box) => [...box.querySelectorAll('button[aria-pressed="true"]')].some((b) => /^(Details|Compare card details)/i.test(clean(b.textContent) + (b.ariaLabel || "")) || /^(Details|Compare card details)/i.test(b.ariaLabel || ""));
  function readCards(dialog) {
    const cards = [], seen = new Set(), detailed = detailsOn(dialog);
    const add = (name, desc) => {
      name = clean(name);
      if (name && !seen.has(name)) { seen.add(name); cards.push({ name, desc, card: true }); }
    };
    for (const a of dialog.querySelectorAll("article")) {
      const b = a.querySelector("button");
      if (b) add(textOf(b), descAfter(b, a));
    }
    for (const b of dialog.querySelectorAll("button")) {
      const st = b.querySelector("strong");
      if (!st || b.closest("article")) continue;
      const inner = [];
      for (let s = st.nextElementSibling; s; s = s.nextElementSibling) {
        // 卡片裡同時藏著短版和詳細版，只讀玩家正在看的那份
        if (s.matches(detailed ? ".bench-brief" : ".bench-detail")) continue;
        const t = textOf(s);
        if (t.length > 8 && !/^Example\./.test(t)) inner.push(t);
      }
      add(st.textContent, inner.join(" ") || descAfter(b, dialog));
    }
    return cards;
  }

  // 每段文字之間都補空白，避免「spare+50」這樣黏在一起
  function spaced(el) {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) out.push(w.currentNode.data);
    return clean(out.join(" "));
  }
  // 單字卡上的強化縮圖：只列畫面上看得到的，每種一次。class 是 effect-pin 這種固定代號
  function readMarks(dialog) {
    const on = new Set();
    for (const n of dialog.querySelectorAll(".word-effect")) {
      const k = [...n.classList].map((c) => c.match(/^effect-(\w+)$/)?.[1]).find(Boolean);
      if (k && n.getClientRects().length) on.add(k); // 遊戲把縮圖標成 aria-hidden，不能用 visible()
    }
    if ([...dialog.querySelectorAll(".foot-bank-pearl")].some(visible)) on.add("ink");
    return Object.keys(FT_MARKS).filter((k) => on.has(k));
  }

  // 找不到 dialog 標記時，改用已知標題定位
  let dialogEl = null;
  const HEADS = /^(Shape your word bank|Choose an augment|Choose a difficulty mod|One machine per night|Pick 1 of \d \w+ edits?|Pick one)$/i;
  function byHeading() {
    const h = [...document.querySelectorAll("h1, h2, h3")].find((x) => HEADS.test(clean(x.textContent)) && visible(x));
    let n = h?.parentElement;
    while (n && n !== document.body && !readCards(n).length) n = n.parentElement;
    return n && n !== document.body ? n : null;
  }

  // 標題可能黏著計數（0 / 2）或圖示字（Aa），去掉後再查字典
  function headingOf(h) {
    if (!h) return "";
    const full = textOf(h).replace(/\s*\d+\s*\/\s*\d+$/, "");
    if (FT_LOOKUP(full)) return full;
    const own = clean([...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" "));
    return own && FT_LOOKUP(own) ? own : full;
  }

  // 徽章頁：先說明選中的那個，再列出畫面上全部
  function readBadges() {
    const box = [...document.querySelectorAll(".pinDetails, #badgeDetail")].find(visible);
    const name = box && textOf(box.querySelector("h2, h3, strong"));
    if (!name) return null;
    dialogEl = box.closest(".enamel, dialog") || box.parentElement;
    const desc = textOf(box.querySelector("p")), known = FT_BADGE[FT_NORM(name)], hint = FT_HINT(desc);
    const sub = textOf(box.querySelector(".sub")), caps = sub.match(/\+(\d+) keycap/)?.[1];
    const state = /Secret/.test(sub) ? "隱藏徽章" : /Earned/.test(sub) ? "已獲得 ✓" : "還沒拿到";
    const item = { name, desc, badge: true, deck: known || (hint && ["隱藏徽章", "提示：" + hint]), note: sub ? state + (caps ? `｜獎勵 ${caps} 個 Keycap` : "") : "", full: !!(known || hint) };
    const list = [...document.querySelectorAll('button[data-do^="badge:"]')].filter(visible)
      .map((b) => ({ d: FT_BADGE[FT_NORM(b.title)], got: b.classList.contains("earned") })).filter((x) => x.d);
    return { title: "Badges", items: [item], badges: list };
  }

  // 夜市：不管卡片怎麼排，只要看得到的名字是活墨字就列出來
  function readMarket() {
    const head = [...document.querySelectorAll("h1, h2, h3")].find((h) => /night\s*market/i.test(spaced(h)) && visible(h));
    if (!head) return null;
    const area = head.closest("dialog, main") || document.body, names = [];
    const add = (n) => { if (Object.hasOwn(FT_ROOM, n) && !names.includes(n)) names.push(n); };
    for (const n of area.querySelectorAll("*")) {
      if (!visible(n)) continue;
      const own = clean([...n.childNodes].filter((x) => x.nodeType === 3).map((x) => x.data).join(" ")).toLowerCase();
      if (own.length < 20) add(own);
      if (n.matches("button, [role=button], [role=img], article, li, input")) for (const w of clean(`${n.getAttribute("aria-label") || ""} ${n.title || ""}`).toLowerCase().split(/[^a-z]+/)) add(w);
    }
    const all = spaced(area), items = names.map((name) => ({ name, desc: "", room: true, full: true }));
    // 門口：要打 knock 才會開門
    if ([...area.querySelectorAll("#footPass")].some(visible)) return { title: "Night Market", items: [{ name: "怎麼進去", desc: "", note: "打 knock 再按空白鍵就會開門。\n這次不想逛就按 Esc 跳過。" }] };
    const said = clean(area.querySelector("#footSpoken")?.textContent || "").match(/“(.+)”/)?.[1];
    const line = said && FT_QUOTE[FT_NORM(said).replace(/\.$/, "")];
    const goal = all.match(/Next block · Clear a day with (\d+)%\+ accuracy/i);
    if (goal) items.push({ name: "下一區的條件", desc: "", note: `找一天用 ${goal[1]}% 以上的準確率過關` });
    else {
      const other = [...area.querySelectorAll("*")].map((n) => n.childElementCount < 3 ? spaced(n) : "").find((t) => /^Next block · /.test(t));
      if (other) items.push({ name: "Next block", desc: other.replace(/^Next block · /, "") });
    }
    if (line) items.push({ name: "", desc: "", note: "攤主：「" + line.replace(/。$/, "") + "」" });
    return { title: "Night Market", items };
  }

  // 滑鼠目前在哪張單字卡上（只記位置，不影響遊戲）
  let overCard = null;
  document.addEventListener("pointerover", (e) => { overCard = e.target.closest?.(".bank-card") || null; }, { capture: true, passive: true });
  // 打字時滑鼠剛好停在 augment 上不算，動了滑鼠才算
  let moveAt = 0, keyAt = -1;
  document.addEventListener("pointermove", (e) => { if (e.movementX || e.movementY) moveAt = performance.now(); }, { capture: true, passive: true });
  document.addEventListener("keydown", (e) => { if (e.key !== "Shift" && e.target.id === "typing") keyAt = performance.now(); }, { capture: true, passive: true });
  // 下方已裝備的 augment：滑過時遊戲會展開說明小卡（不是 tooltip），收起來就不顯示
  function readPill() {
    const pill = moveAt > keyAt && document.querySelector("#augmentShelf .pill-wrap.expanded");
    if (!pill || !visible(pill.querySelector(".pill-panel"))) return null;
    const details = pill.classList.contains("compare-details");
    const text = pill.querySelector(details ? ".augment-exact" : ".augment-brief")?.cloneNode(true);
    text?.querySelector(".augment-example")?.remove();
    const desc = clean(text?.textContent), name = clean(pill.querySelector(".pill-name")?.textContent);
    return name && desc ? { name, desc, details, card: true, tip: true } : null;
  }

  function readScreen() {
    dialogEl = null;
    const tip = [...document.querySelectorAll('[role="tooltip"]')].find(visible);
    const items = [];
    let tipItem = null;
    if (tip) {
      const name = textOf(tip.querySelector("strong"));
      const all = textOf(tip);
      tipItem = { name, desc: clean(name && all.startsWith(name) ? all.slice(name.length) : all), tip: true };
      // 活墨字的提示只有效果、沒寫是哪個字，從滑到的單字卡補上
      const ink = !name && [overCard, document.activeElement].find((n) => n?.isConnected && n.matches(".foot-bank-pearl"))?.dataset.word;
      if (ink && Object.hasOwn(FT_ROOM, ink)) Object.assign(tipItem, { name: ink, room: true, full: true });
    }
    else tipItem = readPill();
    const badges = readBadges();
    if (badges) return badges;
    const dialog = [...document.querySelectorAll('[role="dialog"], dialog[open]')].filter(visible).pop() || byHeading();
    dialogEl = dialog;
    if (dialog) {
      const title = headingOf(dialog.querySelector("h1, h2, h3"));
      const cards = readCards(dialog);
      // 滑過才有的說明，只在滑過時顯示
      if (tipItem) items.push(tipItem);
      // 老闆 Cobb 的提示
      const talk = [...document.querySelectorAll(".bench-lesson, #tourCard")].find((x) => x !== dialog && !x.contains(dialog) && visible(x));
      const says = talk?.querySelector("strong, h2, h3");
      if (says) {
        const body = [...talk.querySelectorAll("p")].filter(visible).map(textOf).join(" ") || clean(textOf(says.parentElement).slice(textOf(says).length));
        if (body) items.unshift({ name: clean(says.textContent), desc: body });
      }
      if (/^(Word bank|(Product )?Catalogue\b.*)$/i.test(title)) {
        return { title, marks: readMarks(dialog), items: items.concat(FT_BANK.map(([name, note]) => ({ name, desc: "", note, help: true }))) };
      }
      const details = detailsOn(dialog);
      for (const c of cards) { c.details = details; if (/^(Edit|Arrange|Boost) Words$/i.test(c.name)) { c.desc = ""; c.full = true; } if (/^Sell an augment$/i.test(title)) c.desc = ""; }
      const got = spaced(dialog).match(/Living Ink captured · ([a-z]+)/)?.[1];
      if (got && Object.hasOwn(FT_ROOM, got)) items.unshift({ name: got, desc: "", room: true, full: true });
      // 三個都是單字（例如 Make a word Premium）：單字本身不用翻，改翻上面的說明，活墨字才解釋效果
      if (cards.length && cards.every((c) => isWord(c.name, c.desc))) {
        const ps = [...dialog.querySelectorAll("p")].filter((p) => visible(p) && !p.closest("button, article")).map(textOf).filter((t) => t.length > 8);
        items.push(...ps.map((desc) => ({ name: "", desc })), ...cards.filter((c) => Object.hasOwn(FT_ROOM, c.name)).map((c) => ({ name: c.name, desc: "", room: true, full: true })));
        items.push({ name: "怎麼選？", desc: "", note: "挑常出現、已經有強化的字最划算。" });
        return { title, items };
      }
      if (cards.length) return { title, items: items.concat(cards) };
      const ps = [...dialog.querySelectorAll("p")].filter(visible).map(textOf).filter(Boolean);
      const daily = Object.hasOwn(FT_DAILY, FT_NORM(title));
      items.push({ name: title, desc: ps.join(" "), full: daily || /^(How to play|Settings|Contract (lost|won|kept)|Welcome back!)$/i.test(title) });
      // 選單：照畫面上真的有的按鈕列，「回到哪裡」會隨進來的畫面改變
      if (/^(Run menu|Paused|Before the shift)$/i.test(title)) {
        const keys = [...dialog.querySelectorAll(".sheet-actions button")].filter(visible).map((b) => {
          const t = b.cloneNode(true); t.querySelectorAll("kbd").forEach((k) => k.remove());
          const en = clean(t.textContent).replace(/^[^A-Za-z]+/, ""), zh = FT_MENU[FT_NORM(en)];
          return zh && en + "：" + zh;
        }).filter(Boolean);
        const known = FT_LOOKUP(title);
        if (keys.length && known) Object.assign(items.at(-1), { badge: true, deck: [known[0], ""], note: known[1].split("\n").filter((x) => !x.includes("：")).concat(keys).join("\n") });
      }
      // 訪客說的話
      const quote = ownTexts(dialog).map((t) => FT_QUOTE[FT_NORM(t.replace(/^“|”$/g, "")).replace(/\.$/, "")]).find(Boolean);
      if (quote) items.push({ name: "", desc: "", note: "「" + quote.replace(/。$/, "") + "」" });
      if (daily) items.push({ name: FT_DAILY_NOTE[0], desc: "", note: FT_DAILY_NOTE[1] });
      // 挑單字畫面：有排序選單
      if (dialog.querySelector("select")) items.push(...FT_PICK.map(([name, note]) => ({ name, desc: "", note, help: true })));
      return { title: "", items, marks: dialog.querySelector("select") ? readMarks(dialog) : null };
    }
    if (tipItem) items.push(tipItem);
    // 用完命時的復活機會
    const again = [...document.querySelectorAll('input[aria-label^="Type "]')].find((x) => visible(x) && /to retry/.test(x.getAttribute("aria-label")));
    if (again) {
      const word = again.getAttribute("aria-label").match(/^Type (\S+)/)[1];
      return { title: "", items: [{ name: "還有一次機會！", desc: "", note: `打出 ${word} 就能多一條命，再挑戰一次。\n按 End run（Esc）才是真的結束。` }] };
    }
    // 圖鑑：說明選中的那個活墨字
    const plate = [...document.querySelectorAll("main article h2")].find(visible);
    if (plate) {
      const art = plate.closest("article"), name = textOf(plate), desc = textOf(art.querySelector("p")), from = textOf(art.querySelector("small"));
      const filed = Object.hasOwn(FT_ROOM, FT_NORM(name)), title = FT_PLATE_TITLE[FT_NORM(name)], note = FT_PLATE_TEXT(from) || "";
      if (filed || title) {
        dialogEl = art.parentElement;
        if (filed) return { title: "", items: [{ name, desc, note, badge: true, deck: FT_LOOKUP(name, true, desc), full: true }] };
        // 還沒收錄：只翻畫面上的提示，不說是哪個字
        const zh = FT_PLATE_TEXT(desc);
        return { title: "", items: [{ name, desc, badge: true, deck: zh && [title, zh], note, full: !!zh }] };
      }
    }
    // 選打字機型號
    const model = [...document.querySelectorAll("h2")].find((h) => /^Choose your Flow Typer model$/.test(clean(h.textContent)) && visible(h));
    if (model) {
      const area = model.closest("main") || document.body;
      const pick = [...area.querySelectorAll('button[aria-pressed="true"]')].map((b) => FT_NORM((b.getAttribute("aria-label") || "").match(/^Flow Typer (?!model)(.+)$/i)?.[1])).find(Boolean) || "";
      const ps = [...area.querySelectorAll('p, [role="status"]')].filter(visible).map(textOf).filter(Boolean);
      dialogEl = model.parentElement.parentElement;
      // 難度選單打開時，列出五個難度
      const menu = [...area.querySelectorAll('[role="group"][aria-label="Difficulty"], fieldset')].find((g) => visible(g) && g.querySelector('button[aria-label^="Difficulty "]'));
      const levels = menu ? [...menu.querySelectorAll('button[aria-label^="Difficulty "]')].map((b) => b.getAttribute("aria-label").match(/^Difficulty (\w+)\. (.+?\.)(?: Beat|$)/)).filter(Boolean) : [];
      if (levels.length) return { title: "難度（一級一級疊加上去）", items: levels.map((m) => ({ name: "難度 " + m[1], desc: m[2] })) };
      return { title: "選打字機型號（起始牌組）", items: [{ name: pick ? pick.replace(/\b\w/g, (x) => x.toUpperCase()) : "", desc: ps[0] || "", deck: Object.hasOwn(FT_DECK, pick) && [FT_DECK[pick][0], ""] }, ...ps.slice(1).map((t) => ({ name: "", desc: t }))].filter((x) => x.name || x.desc) };
    }
    // 選起始牌組
    const deckHead = [...document.querySelectorAll("h2")].find((h) => clean(h.textContent) === "Starting deck" && visible(h));
    if (deckHead) {
      const area = deckHead.closest("main") || document.body;
      const pick = [...area.querySelectorAll('button[aria-pressed="true"]')].map((b) => FT_NORM(b.textContent)).find((n) => Object.hasOwn(FT_DECK, n));
      const text = [...area.querySelectorAll("p")].filter(visible).map(textOf).find(Boolean) || "";
      if (pick) items.push({ name: pick.replace(/\b\w/g, (c) => c.toUpperCase()), desc: text, deck: FT_DECK[pick], full: true });
      const rule = textOf([...area.querySelectorAll('[role="status"]')].find(visible));
      if (rule) items.push({ name: "", desc: rule });
      return { title: "Starting deck", items };
    }
    const market = readMarket();
    if (market) { if (tipItem?.card) market.items.unshift(tipItem); return market; }
    const secret = [...document.querySelectorAll("h2")].find((h) => clean(h.textContent) .match(/^(Secret room|Night Market)$/));
    const box = secret && (secret.closest('section, [role="region"]') || secret.parentElement);
    // 看得到商店裡的按鈕，才算真的在密室
    if (box && [...box.querySelectorAll("button")].some(visible)) {
      const msg = clean(box.querySelector('[role="status"]')?.textContent);
      const m = msg.match(/^([a-z][a-z' -]*) \/ (.*?)(?: Type buy and press Enter\.)?$/);
      if (m) items.push({ name: m[1], desc: m[2], room: true });
      else {
        for (const b of box.querySelectorAll('button[aria-label^="Inspect "]')) {
          const name = b.getAttribute("aria-label").replace(/^Inspect /, "").split(",")[0];
          items.push({ name, desc: "", room: true });
        }
        if (msg) items.push({ name: "", desc: msg.replace(/^Pace Caret\.\s*/, "").replace(/[“”]/g, "") });
      }
      return { title: "Secret room", items };
    }
    return items.length ? { title: "", items } : null; // 打字中：不顯示
  }

  // ---------- 戰績紀錄（只存在自己的瀏覽器） ----------
  const MAX_RUNS = 50;
  let runs = [], current = null, recap = null, logReady = false;
  const storeLog = () => save({ runs, current });
  // 架上按鈕裡還包著提示文字，所以只認字典裡真的是 augment 的名字
  const isAugment = (n) => Object.hasOwn(FT_DETAIL, FT_NORM(n));
  const augmentNames = () => [...new Set([...document.querySelectorAll("#augmentShelf button[aria-label]")]
    .map((b) => clean(b.getAttribute("aria-label").split(",")[0])).filter(isAugment))];
  // 每個元素自己的文字（不含子元素），避免相鄰的字黏在一起
  const ownTexts = (box) => [...box.querySelectorAll("*")]
    .map((n) => clean([...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.data).join(" "))).filter(Boolean);
  const num = (x) => Number(String(x || 0).replace(/,/g, ""));
  const deckName = () => {
    const re = new RegExp("^(" + Object.keys(FT_DECK).join("|") + ") (I|II|III|IV|V)$", "i");
    return ownTexts(document.body).find((t) => re.test(t)) || [...document.querySelectorAll("body *")].map((n) => n.childElementCount && n.childElementCount < 4 ? clean(n.textContent) : "").find((t) => re.test(t)) || "";
  };
  const sameRun = (a, b) => !!a && !!b && (a.score || a.daily) && a.score === b.score && a.streak === b.streak && a.wpm === b.wpm && a.acc === b.acc && (a.daily || "") === (b.daily || "") && Math.abs(a.time - b.time) < 36e5;
  // 分數動畫還沒跑完就先記到的同一場（一般模式）：分數不同，但其他都一樣
  const halfRead = (a, b) => !!a && !!b && !a.daily && !b.daily && !current && a.stage === b.stage && a.wpm === b.wpm && a.acc === b.acc && Math.abs(a.time - b.time) < 3e5;
  // Run details 頁：各得分來源、最佳連擊、每個 Augment 的觸發次數
  function readDetails(area) {
    const text = spaced(area);
    if (!/Score sources/.test(text) || !/Back to results/.test(text)) return false;
    const total = text.match(/([\d,]+) pts [\d,]+ words/)?.[1];
    let run = runs.find((x) => total && num(x.score) === num(total));
    // 記到一半的分數：用明細頁的正確總分補回來
    const r0 = runs[0], wpm = text.match(/words ([\d,]+) WPM/)?.[1], acc = text.match(/WPM (\d+%) accuracy/)?.[1];
    if (!run && total && r0 && !r0.daily && !r0.cut && !current && r0.wpm === wpm && r0.acc === acc && num(r0.score) < num(total) && Date.now() - r0.time < 18e5) {
      run = r0;
      const diff = num(total) - num(r0.score), st = r0.parts?.find((x) => x[0] === "Streak");
      if (st) st[1] = (num(st[1]) + diff).toLocaleString("en-US");
      r0.score = num(total).toLocaleString("en-US");
      const short = text.match(/([\d,]+) points short/)?.[1], goal = r0.last?.split("/")[1];
      if (short && goal) r0.last = (num(goal) - num(short)).toLocaleString("en-US") + " / " + goal.trim();
    }
    if (!run) return true;
    const mid = text.split("Score sources")[1].split("Best streak")[0];
    const d = {
      words: text.match(/pts ([\d,]+) words/)?.[1] || "", streak: text.match(/Best streak · (\d+)/)?.[1] || "", best: text.match(/Best run ([\d,]+)/)?.[1] || "",
      sources: [...mid.matchAll(/([A-Z][A-Za-z’' -]*?) ([+−-]) ?([\d,]+) pts/g)].map((m) => [m[1].trim(), (m[2] === "+" ? 1 : -1) * num(m[3])]),
      augs: [...(text.split("Augments this run")[1] || "").matchAll(/([A-Z][A-Za-z’' -]*?) ([\d,]+) ([\d,]+)(?= |$)/g)].map((m) => [m[1].replace(/^(?:Augment )?Triggers Points /, "").trim(), num(m[2]), num(m[3])]).filter((x) => isAugment(x[0]))
    };
    if (JSON.stringify(run.details) !== JSON.stringify(d)) { run.details = d; storeLog(); }
    return true;
  }
  // 每日的正式名稱（畫面上名字後面還黏著「Ivy score」這類計分單位）
  const dailyName = (t) => {
    const k = Object.keys(FT_DAILY).filter((n) => FT_NORM(t).startsWith(n)).sort((a, b) => b.length - a.length)[0];
    return k ? clean(t).slice(0, k.length) : "";
  };
  // 每日的 View details 頁：每個字怎麼得分
  function readDaily(area) {
    if (!/Word breakdown/.test(area.textContent)) return false;
    const text = spaced(area);
    if (/WPM/.test(text)) return false;
    const name = [...area.querySelectorAll("h1, h2, h3")].map((h) => dailyName(textOf(h))).find(Boolean);
    if (!name) return false;
    const rows = [...text.split("Word breakdown").pop().matchAll(/(?:^| )([a-z][a-z’'-]*) (Setup word|[A-Z].*?) (—|–|[+−-][\d,]+)(?= [a-z][a-z’'-]* (?:Setup word|[A-Z])| Back|$)/g)]
      .map((m) => [m[1], m[2] === "Setup word" ? "" : m[2], /\d/.test(m[3]) ? num(m[3].replace(/^[+−-]/, "")) * (m[3][0] === "+" ? 1 : -1) : 0]);
    const run = runs[0], sum = rows.reduce((n, r) => n + r[2], 0);
    // 總分對得上才存，避免把上一次的明細配到別場
    if (rows.length && run?.daily && dailyName(run.daily) === name && Date.now() - run.time < 36e5 && num(run.score) === sum && JSON.stringify(run.words) !== JSON.stringify(rows)) { run.words = rows; storeLog(); }
    return true;
  }
  function archive(entry) { runs = [entry, ...runs].slice(0, MAX_RUNS); }
  // 最後一區的標題是「Final Block」，沒有數字；一場固定 6 區
  const LAST = 6, blockNo = (t) => t.replace(/Final Block/gi, `Block ${LAST}`);
  // ---------- Endless：破關後接著打的同一場，總分是累計的 ----------
  // 破關當時的成績收進 clear，外層留給 Endless 結束時的成績
  const canContinue = (x) => !!x?.v2 && !!x.won && !x.endless && !x.daily;
  // 2.4.0 以前另外記的 Endless：第 7 區以後，前面可能多一筆剛打贏的最後訪客
  const onlyEndless = (x) => !!x?.v2 && !x.clear && !!x.rounds?.some((q) => q.lv > LAST) && x.rounds.every((q) => q.lv > LAST || (q.lv === LAST && !/^第 /.test(q.round)));
  function continueRun(win) {
    const clear = Object.fromEntries(["key", "time", "score", "place", "last", "wpm", "acc", "parts", "details", "big", "chain"].filter((k) => win[k]).map((k) => [k, win[k]]));
    return { v2: true, won: true, endless: true, daily: "", clear, rounds: [...(win.rounds || [])], augments: win.augments || [], bank: win.bank || "", deck: win.deck || "", seen: win.time };
  }
  function joinPair(win, x) {
    const base = continueRun(win), extra = x.rounds.filter((q) => q.lv > LAST || !base.rounds.some((y) => y.id === q.id));
    return { ...base, ...x, won: true, endless: true, clear: base.clear, rounds: [...base.rounds, ...extra], deck: x.deck || base.deck, augments: x.augments?.length ? x.augments : base.augments };
  }
  // 進到 Endless：把剛破關的那筆拿出來繼續記。total 是結束時的總分，比破關時還少就不是同一場
  function enterEndless(total) {
    if (!current && canContinue(runs[0]) && (!total || num(total) >= num(runs[0].score))) current = continueRun(runs.shift());
    if (current) current.endless = current.won = true;
  }
  function joinEndless() {
    const out = [];
    for (let i = 0; i < runs.length; i++) {
      if (onlyEndless(runs[i]) && canContinue(runs[i + 1])) { out.push(joinPair(runs[i + 1], runs[i])); i++; } else out.push(runs[i]);
    }
    runs = out;
    if (onlyEndless(current)) current = canContinue(runs[0]) ? joinPair(runs.shift(), current) : { ...current, won: true, endless: true };
  }
  // 進行中的那筆 → 結束的紀錄
  function finishRun(info) {
    const c = current;
    const run = { v2: true, time: Date.now(), daily: "", why: "", last: "", place: "", ...info, won: info.won || info.endless, rounds: c?.rounds || [], augments: c?.augments?.length ? c.augments : augmentNames(), bank: c?.bank || "", deck: c?.deck || "", parts: [] };
    if (!info.endless) delete run.endless; else if (c?.clear) run.clear = c.clear;
    archive(run); current = null;
    return run;
  }
  // 三個地方的標題不同：結算圖和收據是 Endless run over，Run details 是 Endless run ended
  const ENDED = /^(Contract (lost|won|kept)|Endless run (over|ended))/i;
  // 新版（Signs by Cobb）的結算圖、收據和明細
  function trackContract() {
    const img = [...document.querySelectorAll('[aria-label^="Contract "], [aria-label^="Endless run "]')].find((n) => ENDED.test(n.getAttribute("aria-label")) && visible(n));
    const sheet = [...document.querySelectorAll('[role="dialog"], dialog[open]')].filter(visible).pop();
    if (sheet && /Back to results/.test(sheet.textContent)) {
      const text = spaced(sheet), m = text.match(/\$([\d,]+) sales ([\d,]+) words (\d+) WPM (\d+%) accuracy/), title = [...sheet.querySelectorAll("h1, h2, h3")].map(textOf).find((t) => ENDED.test(t)) || "", short = text.match(/\$([\d,]+) short of/)?.[1] || "";
      let run = m && runs.find((x) => x.v2 && num(x.score) === num(m[1]));
      // 有總分卻沒有對應的紀錄（結算圖沒認到）：用進行中的那筆補上。模式和區數要對得上，免得配到別場
      if (!run && m && title) {
        const endless = /^Endless/i.test(title), lv = +(blockNo(text).match(/Block (\d+)/)?.[1] || 0);
        if (endless) enterEndless(m[1]);
        const at = current?.rounds?.at(-1)?.lv;
        if (current?.v2 && !!current.endless === endless && lv && at && (lv === at || lv === at + 1)) run = finishRun({ key: "", endless, won: /^Contract (won|kept)/i.test(title), score: m[1], place: "Block " + lv });
      }
      if (!run) return false;
      const d = {
        words: m[2], streak: text.match(/Best streak · (\d+)/)?.[1] || "", best: text.match(/Best run \$?([\d,]+)/)?.[1] || "",
        sources: [...sheet.querySelectorAll("dt")].map((t) => [textOf(t), t.parentElement.querySelector("dd")]).filter((x) => x[1]).map(([n, v]) => [n, (/^[−-]/.test(textOf(v)) ? -1 : 1) * num(textOf(v).replace(/[^\d]/g, ""))]),
        augs: [...(text.split("Augments this run")[1] || "").matchAll(/([A-Z][A-Za-z’' -]*?) ([\d,]+) \$?([\d,]+)(?= |$)/g)].map((y) => [y[1].replace(/^(?:Augment )?(?:Triggers|Uses) (?:Points|Sales) /, "").trim(), num(y[2]), num(y[3])]).filter((x) => isAugment(x[0]))
      };
      const was = JSON.stringify(run);
      run.wpm = m[3]; run.acc = m[4]; run.details = d;
      if (short && !run.last) run.short = short;
      if (JSON.stringify(run) !== was) storeLog();
      return true;
    }
    if (!img) return false;
    const label = blockNo(clean(img.getAttribute("aria-label"))), box = img.closest("figure")?.parentElement || document.body, text = blockNo(spaced(box));
    const total = text.match(/\$([\d,]+) sales/)?.[1] || "";
    if (!total) return true;
    const key = label + "|" + total, last = label.match(/\$([\d,]+) \/ \$([\d,]+)/);
    const endless = /^Endless/.test(label), place = label.match(/(Block \d+(?: · (?!Time ran out|Last Line ended|The typesetter|The sales)[^·$]+)?)(?= · |$)/)?.[1] || "";
    // 沒有 key 的是從 Run details 補上的，總分一樣就是同一場
    let run = runs[0] && Date.now() - runs[0].time < 36e5 && (runs[0].key === key || (runs[0].v2 && runs[0].key === "" && runs[0].score === total)) ? runs[0] : null;
    const before = JSON.stringify(run);
    if (!run) {
      if (endless) enterEndless(total);
      run = finishRun({ key, endless, won: /^Contract (won|kept)/.test(label), score: total, place, why: /Time ran out/.test(label) ? "Time ran out" : "", last: last ? `${last[1]} / ${last[2]}` : "" });
    }
    if (!run.key) { run.key = key; run.place = place || run.place; }
    // Endless 的結算圖沒有「拿到／目標」，要從收據補
    const goal = run.endless && !run.last && text.match(/Block \d+ · [^$·]+ · \$([\d,]+) \/ \$([\d,]+)/);
    if (goal) run.last = `${goal[1]} / ${goal[2]}`;
    // 打開收據才有的數字
    const four = text.match(/Words ([\d,]+) Streak ([\d,]+) Augments ([\d,]+) Industries ([\d,]+)/);
    if (four) run.parts = ["Words", "Streak", "Augments", "Families"].map((k, i) => [k, four[i + 1]]);
    const speed = text.match(/WPM (\d+) Accuracy (\d+%)/);
    if (speed) { run.wpm = speed[1]; run.acc = speed[2]; }
    // 破關時直接跳到結算，最後一位訪客要從收據補上
    const boss = run.won && !run.endless && text.match(/Block (\d+) · ([A-Z][\w ’'-]*?) · \$([\d,]+) \/ \$([\d,]+)/);
    if (boss && !run.rounds.some((x) => x.id === boss[1] + "|" + boss[2])) run.rounds.push({ id: boss[1] + "|" + boss[2], lv: +boss[1], round: boss[2], score: String(num(boss[3])), target: String(num(boss[4])), fail: false });
    const big = text.match(/Biggest word (\S+) \$([\d,]+)/);
    if (big) run.big = `${big[1]} ${big[2]}`;
    const chain = text.match(/Longest chain ([A-Z][\w ]*?) (\d+) words/);
    if (chain) run.chain = [chain[1], chain[2]];
    if (JSON.stringify(run) !== before) storeLog();
    return true;
  }
  function trackDay(box) {
    const text = blockNo(spaced(box)), score = text.match(/Sales \$([\d,]+) of target \$([\d,]+)/), block = text.match(/Block (\d+)/);
    if (!score || !block) return false;
    const day = box.querySelector('[aria-label^="Day "]')?.getAttribute("aria-label").match(/^Day (\d+)/)?.[1];
    const visit = clean([...box.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") || b.title || "").find((t) => /^Special visit · /.test(t))?.split(" · ")[1]);
    const beat = text.match(/Block \d+ · ([A-Z][\w ’'-]*?) cleared/i)?.[1]; // 打贏訪客後，名字在「Block 2 · No Proofs cleared」
    const lv = +block[1], round = day ? `第 ${day} 天` : beat || visit || "訪客", id = lv + "|" + round, sales = num(score[1]), target = num(score[2]), old = current?.rounds.at(-1);
    if (old?.id === id && +old.score === sales) return true;
    // 按 Go Endless 後，選 Augment 的畫面還寫著剛打贏的最後訪客，這時就接回破關那筆
    if (lv > LAST || /Endless · Block/.test(text) || (!current && lv === LAST && beat && canContinue(runs[0]) && runs[0].rounds?.at(-1)?.lv === LAST)) {
      const fresh = !current; enterEndless();
      if (fresh && current?.rounds.some((x) => x.id === id && +x.score === sales)) { current.seen = Date.now(); storeLog(); return true; }
    }
    if (current && old && (lv < old.lv || !current.v2 || (old.id === id && !old.fail) || (lv === old.lv && old.id !== id && current.rounds.some((x) => x.id === id)))) { archive({ ...current, time: current.seen, cut: true }); current = null; }
    current ||= { v2: true, rounds: [] };
    current.rounds.push({ id, lv, round, score: String(sales), target: String(target), fail: sales < target });
    const tools = document.querySelector(".run-tools");
    // 沒見過的型號也照樣記下英文名
    // 徽章通知（例如「Over Target II」）也在這一列，不能當成型號
    const line = tools ? clean([...tools.childNodes].filter((n) => n.id !== "achievementToast").map((n) => n.nodeType === 3 ? n.data : n.nodeType === 1 ? spaced(n) : "").join(" ")) : "";
    const deck = (line || spaced(document.body)).match(new RegExp("\\b(" + Object.keys(FT_DECK).join("|") + ") (I|II|III|IV|V)\\b", "i")) || (line && line.match(/\b[A-Z][a-z]+(?: [A-Z][a-z]+)? (?:I|II|III|IV|V)\b/));
    if (deck) current.deck = deck[0];
    current.seen = Date.now(); current.augments = augmentNames(); current.bank = clean(document.querySelector("#bankSize")?.textContent);
    storeLog();
    return true;
  }
  function trackRuns() {
    if (!logReady) return;
    if (trackContract()) return;
    const box = [...document.querySelectorAll('[role="dialog"], dialog[open]')].filter(visible).pop();
    const area = box || document.querySelector("main") || document.body;
    if (readDetails(area) || readDaily(area)) return; // 看明細時保持在同一場
    // 結算畫面：有 WPM、準確率，還有「再玩一次」類的按鈕
    const again = [...area.querySelectorAll("button")].some((b) => visible(b) && /^(Play again|Try again|Change deck)\b/.test(textOf(b)));
    const text = again ? spaced(area) : "";
    if (again && /WPM/.test(text) && /Accuracy/.test(text)) {
      const pick = (re) => text.match(re)?.[1] || "";
      // 四個數字要連在一起讀：頁面上還有打字時的「Streak 12」，只找 Streak 會抓錯
      const four = text.match(/Words ([\d,]+) Streak ([\d,]+) Augments ([\d,]+) Families ([\d,]+)/);
      const info = {
        time: recap?.time || Date.now(), daily: pick(/Daily · (.+?)(?= Total score| You won| [\d,]+ short| Over by| \d|$)/),
        won: /You won|Advanced cleared/.test(text), stage: pick(/((?:Final Level|(?:Endless · )?Level \d+) · (?:Round \d+|[A-Z][a-z]+(?: [A-Z][a-z]+)?))(?= |$)/).replace(/ Run$/, ""),
        why: pick(/(Time ran out|Caught by Pace Caret|Pace Caret caught you)/), top: pick(/Top scoring augment (.+? \+?[\d,]+) pts/), deck: recap?.deck || current?.deck || "",
        last: pick(/short (?:· )?([\d,]+ \/ [\d,]+) pts/) || pick(/([\d,]+ \/ [\d,]+) pts/), score: "",
        wpm: pick(/WPM (\d+)/), acc: pick(/Accuracy (\d+%)/), streak: pick(/Best streak (\d+)/), big: pick(/Biggest word (\S+ [\d,]+) pts/),
        parts: /Daily · /.test(text) ? [] : ["Words", "Streak", "Augments", "Families"].map((k, i) => [k, four?.[i + 1] || pick(new RegExp(k + " ([\\d,]+)"))]).filter((x) => x[1]),
        rounds: recap?.rounds || current?.rounds || [], augments: recap?.augments || (augmentNames().length ? augmentNames() : current?.augments || []), bank: recap?.bank || current?.bank || ""
      };
      // 一般模式的總分 = 各來源相加，比直接抓畫面上的大數字可靠
      const total = info.parts.reduce((n, x) => n + num(x[1]), 0);
      info.score = (info.daily ? pick(/Total score ([\d,]+)/) || pick(/(?:short|Over by [\d,]+) ([\d,]+)/) : total ? total.toLocaleString("en-US") : pick(/Run over ([\d,]+)/));
      if (recap?.details) info.details = recap.details;
      if (info.daily) {
        const raw = text.split("Daily · ")[1] || "", name = dailyName(raw);
        if (name) {
          info.daily = name;
          info.score = raw.slice(name.length).match(/^ ?[A-Za-z’' ]*? ([\d,]+) Normal/)?.[1] || info.score;
        }
      }
      const kept = [recap, runs[0]].find((x) => x?.words && (x === recap || sameRun(x, info)) && x.score === info.score);
      if (kept) info.words = kept.words;
      const changed = JSON.stringify(info) !== JSON.stringify(recap);
      if (runs[0]?.details && sameRun(runs[0], info)) info.details = runs[0].details;
      if (!recap && (sameRun(runs[0], info) || halfRead(runs[0], info))) runs[0] = { ...info, time: runs[0].time, rounds: runs[0].rounds, augments: runs[0].augments, bank: runs[0].bank, deck: runs[0].deck };
      else if (!recap) archive(info); else if (changed) runs[0] = info;
      recap = info; current = null;
      if (changed) storeLog();
      return;
    }
    recap = null;
    // 選完 Augment 後，下一次讀到架上就更新，最後一天才不會漏記剛拿的那張
    if (!box && current?.v2) {
      const now = augmentNames();
      if (now.length && now.join() !== (current.augments || []).join()) { current.augments = now; storeLog(); }
    }
    if (box && trackDay(box)) return;
    // 每回合過關畫面：先記進度，就算沒看到結算也留得住
    if (!box) return;
    const leaves = ownTexts(box);
    const find = (re) => { for (const t of leaves) { const m = t.match(re); if (m) return m; } return null; };
    const score = find(/^Score (\d+) of target (\d+)$/);
    const at = find(/^(?:Endless · )?(?:Level (\d+)|Final Level)(?: · (.+) cleared)?$/);
    if (!score || !at) return;
    const lv = +(at[1] || 6), boss = at[2];
    const n = box.querySelector('[aria-label^="Round "]')?.getAttribute("aria-label").match(/\d+/)?.[0];
    const round = boss || (n ? `第 ${n} 回合` : find(/^(Pace Caret|Blind Copy|Perfect Copy|Tab Stops|Overload|Rematch|Shutters|Dead Key|Marathon|Score Check)$/)?.[1] || "Boss");
    const fail = +score[1] < +score[2];
    const id = lv + "|" + round, old = current?.rounds.at(-1);
    if (old?.id === id && old.score === score[1]) return;
    if (current && old && (lv < old.lv || (lv === old.lv && old.id !== id && current.rounds.some((x) => x.id === id)))) {
      archive({ ...current, time: current.seen, cut: true }); current = null;
    }
    current ||= { rounds: [] };
    const prev = current.rounds.at(-1);
    if (prev?.id === id && !prev.fail) current.rounds.pop(); // 失敗後重打的要分開留著
    current.rounds.push({ id, lv, round, score: score[1], target: score[2], fail });
    current.deck = deckName() || current.deck || "";
    current.seen = Date.now(); current.augments = augmentNames();
    current.bank = clean(document.querySelector("#bankSize")?.textContent);
    storeLog();
  }
  const fmt = (n) => Number(String(n).replace(/,/g, "")).toLocaleString("en-US");
  const stageZh = (t) => t.replace(/^(?:Endless · )?(?:Level (\d+)|Final Level) · (?:Round (\d+)|(.+))$/, (_, l, n, b) => `第 ${l || 6} 關 ${n ? `第 ${n} 回合` : FT_LOOKUP(b)?.[0] || b}`);
  // 修正舊版（1.6～1.7.0）記錯的資料
  // 2.3.4 以前把 Final Block 當成第 1 區，還把前 5 區切成另一場：改回第 6 區並接起來
  function joinFinal(list) {
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const x = list[i], y = list[i + 1], r = x.rounds || [];
      if (x.v2 && r.length && r.every((q) => q.lv === 1) && num(r[0].target) > 5000) {
        for (const q of r) { q.lv = LAST; q.id = LAST + "|" + q.round; }
        if (y?.v2 && y.cut && y.rounds?.at(-1)?.lv === LAST - 1 && Math.abs(x.time - y.time) < 72e5) { x.rounds = [...y.rounds, ...r]; i++; }
      }
      out.push(x);
    }
    return out;
  }
  function repair(x) {
    if (x.v2) {
      const m = (x.deck || "").match(/^(.+) [IV]+$/); // 2.2.3 以前會把徽章通知記成型號
      if (m && !Object.hasOwn(FT_DECK, m[1].toLowerCase()) && (Object.hasOwn(FT_BADGE, x.deck.toLowerCase()) || Object.hasOwn(FT_BADGE, m[1].toLowerCase()))) x.deck = "";
      return x;
    }
    x.augments = (x.augments || []).filter(isAugment);
    const total = (x.parts || []).reduce((n, y) => n + num(y[1]), 0);
    if (total && !x.daily) x.score = total.toLocaleString("en-US");
    if (x.daily) x.daily = dailyName(x.daily) || x.daily;
    if (x.daily) x.parts = []; // 每日沒有得分來源，舊版把最高連擊誤認成分數
    for (const r of x.rounds || []) if (r.round.includes("?")) r.round = "Boss";
    return x;
  }
  function sourceZh(n) {
    const fixed = { Letters: "字母", Streak: "連擊", Difficulty: "難度倍率", "Proof reset": "完美謄寫打錯被扣", "Checkpoint points": "檢查點保住", "Banked from pot": "獎金池入帳", "Pot loss": "獎金池損失" };
    const fam = n.match(/^([\w ]+) chain$/);
    return fixed[n] || (fam && FT_DICT[fam[1].toLowerCase()] ? FT_DICT[fam[1].toLowerCase()][0] + "連鎖" : FT_LOOKUP(n)?.[0] || n);
  }
  function detailText(d) {
    const signed = (v) => (v < 0 ? "−" : "+") + fmt(Math.abs(v));
    const reset = d.sources.find((x) => x[0] === "Proof reset")?.[1] || 0, kept = d.sources.find((x) => x[0] === "Checkpoint points")?.[1] || 0;
    return [
      `共打 ${d.words} 個字｜最高連擊 ${d.streak}${d.best ? `｜個人最佳 $${fmt(d.best)}` : ""}`,
      "得分來源：" + [...d.sources].sort((a, b) => b[1] - a[1]).map(([n, v]) => `${sourceZh(n)} ${signed(v)}`).join("、"),
      d.augs.length && "Augment 表現：" + d.augs.map(([n, t, p]) => `${FT_LOOKUP(n)?.[0] || n} 觸發 ${t} 次、$${fmt(p)}`).join("；"),
      reset < 0 && `⚠ 完美謄寫因為打錯，淨損失 $${fmt(-reset - kept)}`
    ].filter(Boolean).join("\n");
  }
  const placeZh = (t) => t.replace(/Block (\d+)/, (_, n) => (+n > LAST ? "Endless " : "") + `第 ${n} 區`).replace(/ · Day (\d+)/, " 第 $1 天").replace(/ · (.+)$/, (_, n) => " " + FT_VISIT(n));
  const partsZh = (x) => x.parts?.length && x.parts.map(([k, v]) => `${{ Words: "單字", Streak: "連擊", Augments: "Augment", Families: x.v2 ? "行業" : "家族" }[k]} ${v}（${Math.round(num(v) / Math.max(1, x.parts.reduce((n, y) => n + num(y[1]), 0)) * 100)}%）`).join("｜");
  // 破關的結算圖沒寫最後打贏誰，從每回合紀錄找
  const lastVisit = (x) => x.rounds?.filter((q) => x.v2 && q.lv === LAST && !q.fail && !/^第 |^訪客$/.test(q.round)).pop();
  const winPlace = (x, place) => { const v = lastVisit(x); return place || (v ? `Block ${LAST} · ${v.round}` : ""); };
  // Endless 還沒結算時，連破關當時的得分來源一起列
  const clearText = (x) => [
    `🏆 破關時：$${fmt(x.clear.score)}${winPlace(x, x.clear.place) ? `（${placeZh(winPlace(x, x.clear.place))}）` : ""}${x.clear.wpm ? `｜WPM ${x.clear.wpm}｜準確率 ${x.clear.acc}` : ""}`,
    !x.score && partsZh({ ...x.clear, v2: true }), !x.score && x.clear.details && detailText(x.clear.details)
  ].filter(Boolean).join("\n");
  function runText(x) {
    const names = x.augments?.map((a) => FT_LOOKUP(a)?.[0] || a) || [];
    const v = x.won && !x.endless && !x.last && lastVisit(x), place = x.won && !x.endless ? winPlace(x, x.place) : x.place;
    const gap = v ? `：$${fmt(v.score)} / $${fmt(v.target)}` : x.last ? `：$${x.last.replace(" / ", " / $")}${x.won && !x.endless ? "" : `，差 $${fmt(num(x.last.split("/")[1]) - num(x.last.split("/")[0]))}`}` : x.short ? `，差 $${fmt(x.short)}` : "";
    return [
      x.deck && `牌組：${x.deck.replace(/^(.+) (\S+)$/, (_, d, t) => `${FT_DECK[d.toLowerCase()]?.[0] || d}（難度 ${t}）`)}`,
      x.clear && clearText(x),
      x.endless && x.score && `♾ Endless 結束時：$${fmt(x.score)}`,
      place && `${x.won && !x.endless ? "🏆 破關！最後打贏" : "結束於"} ${placeZh(place)}${gap}${x.why ? "（時間到）" : ""}`,
      x.v2 && !x.wpm && !x.cut && !x.live && "（點 View receipt 看收據，就會存 WPM 和得分來源）",
      x.stage && `結束於 ${stageZh(x.stage)}${x.last ? `：$${x.last.replace(" / ", " / $")}，差 $${fmt(num(x.last.split("/")[1]) - num(x.last.split("/")[0]))}` : ""}${x.why === "Time ran out" ? "（時間到）" : x.why ? "（被游標追上）" : ""}`,
      x.wpm && `WPM ${x.wpm}｜準確率 ${x.acc}${x.streak ? `｜最高連擊 ${x.streak}` : ""}`,
      partsZh(x),
      x.chain && `最長連鎖：${FT_LOOKUP(x.chain[0])?.[0] || x.chain[0]} ${x.chain[1]} 個字`,
      x.big && `最高分單字：${x.big.replace(/ (?=[\d,]+$)/, " $")}`,
      x.top && `得分最高的 Augment：${x.top.replace(/^(.+?) \+?([\d,]+)$/, (_, a, v) => `${FT_LOOKUP(a)?.[0] || a} $${v}`)}`,
      names.length && `Augment：${names.join("、")}`, x.bank && `字庫：${x.bank} 個字`,
      x.details && detailText(x.details),
      x.words && "每個字的得分：\n" + x.words.map(([w, how, v], i) => `${i + 1}. ${w}　${how ? `${v < 0 ? "−" : "+"}${fmt(Math.abs(v))}（${how.replace(/([A-Z][A-Za-z’' -]*?) (?=[+−-][\d,]+)/g, (_, n) => sourceZh(n) + " ")}）` : "鋪路字，不算分"}`).join("\n"),
      x.daily && !x.words && "（點一下 View details，就會連每個字的得分一起存）",
      x.rounds?.length && "每回合紀錄：\n" + x.rounds.map((r) => `・${x.v2 && r.lv > LAST ? "Endless " : ""}第 ${r.lv} ${x.v2 ? "區" : "關"} ${FT_LOOKUP(r.round)?.[0] || r.round}　$${fmt(r.score)} / $${fmt(r.target)}${+r.score < +r.target ? `　✗ 沒過，差 $${fmt(r.target - r.score)}` : ""}`).join("\n")
    ].filter(Boolean).join("\n");
  }
  const runTitle = (x) => `${new Date(x.time).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}　` +
    (x.daily ? `每日：${FT_DAILY[FT_NORM(x.daily)]?.[0] || x.daily}` : x.endless ? "Endless" : "一般模式") + (x.score ? `　$${x.score}` : "") + (x.won ? " 🏆" : "") + (x.cut ? "　（沒看到結算）" : "");

  // ---------- Chrome 內建翻譯（裝置端，選用） ----------
  const OPT = { sourceLanguage: "en", targetLanguage: "zh-Hant" };
  const cache = new Map();
  let translator = null, trState = "none"; // none | need | loading | ready
  let progress = 0;
  async function startTranslator() {
    trState = "loading"; draw();
    try {
      translator = await Translator.create({
        ...OPT,
        monitor(m) { m.addEventListener("downloadprogress", (e) => { progress = Math.round(e.loaded * 100); draw(); }); }
      });
      trState = "ready";
    } catch (e) {
      console.warn("[Flow Typer 中文] 內建翻譯啟用失敗", e);
      trState = "failed";
    }
    draw();
  }
  async function initTranslator() {
    if (!("Translator" in self)) return;
    try {
      const a = await Translator.availability(OPT);
      if (a === "available") return startTranslator();
      if (a !== "unavailable") { trState = "need"; draw(); }
    } catch (e) { console.warn("[Flow Typer 中文]", e); }
  }
  // 「指定家族」換成卡片上實際寫的家族
  function withFamily(zh, desc) {
    const f = zh && zh.includes("指定家族") && desc.match(/\b(Kitchen|Growing|Outdoors|Home|Studio|Travel|Play|Conversation)\b/);
    return f ? zh.replaceAll("指定家族", FT_DICT[f[1].toLowerCase()][0]) : zh;
  }
  function translate(t) {
    if (!t || !translator) return null;
    if (cache.has(t)) return cache.get(t);
    cache.set(t, null);
    translator.translate(t).then((r) => { cache.set(t, r); draw(); }, () => cache.delete(t));
    return null;
  }

  // ---------- 面板 ----------
  const host = document.createElement("div");
  host.popover = "manual";
  host.style.cssText = "position:fixed;z-index:2147483000;inset:auto;right:12px;top:96px;margin:0;padding:0;border:0;width:auto;height:auto;background:none;color:inherit;overflow:visible;";
  // 面板可能暫放在遊戲的視窗裡，別讓點擊傳出去（避免被當成「點視窗外面關閉」）
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) host.addEventListener(type, (e) => e.stopPropagation());
  // 遊戲用 showModal 開視窗時，視窗以外都會被模糊且點不到，所以面板要跟著放進去並升到最上層
  function mount() {
    const modal = [...document.querySelectorAll("dialog[open]")].filter((d) => d.matches(":modal")).pop();
    const home = modal || document.documentElement;
    if (host.parentNode !== home) home.append(host);
    if (!host.matches(":popover-open")) host.showPopover();
  }
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host{--paper:#fdf3d7;--ink:#1d2340;--navy:#1c2140;--gold:#ffcf33;--blue:#1f3fae;--green:#0b6148;--soft:#665f50;--line:#dccfa8;--violet:#6a2f8f}
    .p{box-sizing:border-box;width:290px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b9a877 transparent;background:var(--paper);color:var(--ink);border:2px solid var(--navy);border-radius:10px;font:clamp(13px,.45vw + 7px,16px)/1.55 "Microsoft JhengHei","Noto Sans TC",sans-serif;box-shadow:0 6px 20px #0007}
    .h{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;padding:7px 8px 7px 12px;cursor:move;background:var(--navy);color:var(--gold);font-weight:700;user-select:none}
    .h span{flex:1;min-width:0}
    button{font:inherit;font-size:.86em;cursor:pointer;color:var(--ink);background:#fff9e8;border:1px solid var(--navy);border-radius:6px;padding:3px 10px;white-space:nowrap}
    button:hover{background:var(--gold)}
    .h button{flex:none;background:var(--gold);border-color:var(--gold);font-weight:700}.h button:hover{background:#ffe28a}
    .i{padding:9px 12px;border-top:1px solid var(--line);overflow-wrap:anywhere}.h + .i{border-top:0}
    .n{font-weight:700;font-size:1.05em}.e{color:var(--soft);font-size:.8em;font-weight:400;margin-left:6px}
    .m{white-space:pre-line;margin-top:3px;color:var(--green)}.o{margin-top:3px;color:var(--soft);font-size:.86em}
    .h .v{flex:none;font-size:.76em;font-weight:400;color:#c3c7dd}
    .w{padding:8px 12px;background:#ffd9a8;color:#5a2a00}
    .k{display:flex;gap:7px;align-items:baseline;padding:2px 0}.ki{flex:none;min-width:26px;text-align:center;font:700 .86em/1.5 Consolas,monospace;color:var(--blue);background:#fff9e8;border:1px solid var(--line);border-radius:4px}
    .kn{font-weight:700}.kt{font-size:.86em;color:#474338}.tip{background:#fff9e8;border-bottom:2px solid var(--gold)}
    .w1{padding:5px 0;border-top:1px dashed var(--line)}.n + .w1{border-top:0}
    .wb{color:var(--blue);font-weight:700}.wt{font-size:.88em;color:#474338}
    .r{cursor:pointer}.r:hover{background:#fff9e8}.r .t{margin-top:4px;color:#3a3a45}
    .t{white-space:pre-line;font-size:.94em}
    .f{padding:9px 12px;border-top:1px solid var(--line);font-size:.86em;color:var(--soft);background:var(--paper)}
    .f button{font-size:1em}.s{position:sticky;bottom:0;z-index:2}
    .c{overflow:hidden}.c .i,.c .f{display:none}[hidden]{display:none!important}
    .chip{background:var(--navy);color:var(--gold);border-color:var(--gold);font:700 12px/1.5 "Microsoft JhengHei","Noto Sans TC",sans-serif}.chip:hover{color:var(--ink)}
    .dock{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.dock .h,.dock .f,.dock .w{grid-column:1/-1}
    .rule{position:fixed;pointer-events:none;white-space:nowrap;background:var(--navy);color:var(--gold);border:1px solid var(--gold);border-radius:6px;padding:1px 10px;font:700 clamp(14px,.4vw + 9px,18px)/1.6 "Microsoft JhengHei","Noto Sans TC",sans-serif}
    a{color:var(--blue)}`);
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = `<button class="chip" title="中文小幫手運作中，出現道具時會自動展開">中文 ✓</button> <button class="chip log" title="看每場戰績">紀錄</button><div class="p" title="" hidden></div><div class="rule" hidden></div>`;
  const panel = root.querySelector(".p"), chip = root.querySelector(".chip"), logBtn = root.querySelector(".log");
  const rule = root.querySelector(".rule");
  // 打字中：把遊戲自己寫的規則用中文放在它旁邊
  function drawRule() {
    const bar = document.getElementById("readingBar");
    const names = !screen && !showLog && visible(bar) ? textOf(document.getElementById("readingName")).split(/\s*\+\s*/) : [];
    const zh = names.map((n) => FT_RULE[FT_NORM(n)]).filter(Boolean);
    const text = zh.length ? (bar.dataset.timing === "upcoming" ? "等一下：" : "") + zh.join("＋") : "";
    if (rule.textContent !== text) rule.textContent = text;
    rule.hidden = !text;
    if (!text) return;
    const b = bar.getBoundingClientRect(), right = Math.max(b.left, ...[...bar.children].filter(visible).map((x) => x.getBoundingClientRect().right));
    const w = rule.offsetWidth, h = rule.offsetHeight, fits = right + 14 + w < innerWidth - 8;
    rule.style.left = (fits ? right + 14 : Math.max(8, Math.min(b.left, innerWidth - w - 8))) + "px";
    rule.style.top = (fits ? b.top + (b.height - h) / 2 : Math.max(4, b.top - h - 6)) + "px";
  }
  let showLog = false, openRun = 0, helpOpen = false;
  let dragging = false, moved = false, collapsed = false, last = "", baseKey = "", screen = null, shown = "", tipShown = "";

  // 收集字典沒有的項目，之後可一次複製出來補翻譯
  const missing = new Map();
  let copied = false;
  function collect(rows) {
    let changed = false;
    for (const x of rows) {
      if (!x.name || !x.desc || x.full || x.d?.[1] || x.zh || missing.has(x.name) || isWord(x.name, x.desc)) continue;
      missing.set(x.name, x.desc); changed = true;
    }
    if (changed) save({ missing: [...missing] });
  }

  const el = (cls, txt, tag = "div") => {
    const n = document.createElement(tag); n.className = cls; n.textContent = txt; return n;
  };
  // 中文說明已經包含原文的所有數字，就不用再列英文（面板變矮，比較不會擋到卡片）
  const covers = (zh, en) => !!zh && (en.match(/\d[\d,.]*\d|\d/g) || []).every((x) => zh.replace(/,/g, "").includes(x.replace(/,/g, "")));
  function openLog() { showLog = true; openRun = 0; draw(); layout(); panel.scrollTop = 0; }
  function drawLog() {
    const all = current ? [{ ...current, time: current.seen, live: true }, ...runs] : runs;
    const sig = "log" + JSON.stringify([all, openRun, copied, moved]);
    if (sig === last) return;
    last = sig;
    panel.hidden = false; chip.hidden = logBtn.hidden = true;
    panel.classList.remove("c");
    const head = el("h", ""), close = el("", "關閉", "button");
    close.onclick = () => { showLog = false; draw(); layout(); };
    head.append(el("", `戰績紀錄（${runs.length}）`, "span"), ...(moved ? [homeButton()] : [el("v", "v" + VERSION, "span")]), close);
    const out = [head];
    if (!all.length) out.push(el("i", "還沒有紀錄。之後每過一回合、每打完一場都會自動存下來，最多留 " + MAX_RUNS + " 場。"));
    all.forEach((x, i) => {
      const box = el("i r", "");
      box.append(el("n", (x.live ? "進行中　" : "") + runTitle(x)));
      if (i === openRun) box.append(el("t", runText(x)));
      box.onclick = () => { openRun = openRun === i ? -1 : i; draw(); };
      out.push(box);
    });
    if (all.length) {
      const f = el("f s", ""), b = el("", copied ? "已複製 ✓" : "複製展開的這場", "button");
      b.onclick = async () => {
        const x = all[openRun] || all[0];
        await navigator.clipboard.writeText(runTitle(x) + "\n" + runText(x));
        copied = true; draw(); setTimeout(() => { copied = false; draw(); }, 1500);
      };
      f.append(b); out.push(f);
    }
    panel.replaceChildren(...out);
  }
  function draw() {
    if (showLog) return drawLog();
    const rows = (screen?.items || []).map((it) => ({ ...it, d: it.badge ? it.deck : it.note ? null : it.deck || FT_LOOKUP(it.name, it.room, it.desc), zh: it.full ? null : FT_TRANSLATE(it.name, it.desc, it.details), mt: translate(it.desc) }));
    collect(rows);
    // 滑過的說明不算進版面大小，面板才不會跟著滑鼠跳來跳去；畫面上只有它時就當一般內容
    const hover = rows.length > 1 || screen?.marks ? rows.find((r) => r.tip) : null;
    baseKey = JSON.stringify([screen?.title, rows.filter((r) => r !== hover), trState, progress, collapsed, missing.size, copied, connected(), screen?.marks, screen?.badges, helpOpen, moved]);
    const sig = baseKey + JSON.stringify(hover || "");
    if (sig === last) return;
    last = sig;
    panel.hidden = !screen;
    chip.hidden = logBtn.hidden = !!screen;
    if (!screen) return;
    panel.classList.toggle("c", collapsed);
    const t = screen.badges ? ["徽章（成就）"] : FT_LOOKUP(screen.title || "");
    const head = el("h", ""); head.title = "拖曳可移動，放開後會固定在那裡";
    head.append(el("", t ? t[0] : screen.title || "中文說明", "span"));
    const tog = el("", collapsed ? "展開" : "收合", "button");
    tog.onclick = () => { collapsed = !collapsed; draw(); layout(); save({ collapsed }); };
    // 翻譯面板開著時也能看戰績
    const hist = el("", "紀錄", "button"); hist.title = "看每場戰績";
    hist.onclick = openLog;
    head.append(...(moved ? [homeButton()] : [el("v", "v" + VERSION, "span")]), hist, tog);
    const out = [head];
    if (!connected()) out.push(el("w", "套件已更新，請按 F5 重新整理，才會換成新版。"));
    if (t && t[1]) out.push(el("i", t[1]));
    const marks = screen.marks;
    if (marks) {
      const box = el("i", "");
      box.append(el("n", marks.length ? "單字上的縮圖" : "目前沒有強化過的單字"));
      for (const k of marks) {
        const [icon, en, zh, what] = FT_MARKS[k], line = el("k", ""), text = el("", "", "span");
        text.append(el("kn", zh, "span"), el("e", en, "span"), el("kt", what));
        line.append(el("ki", icon, "span"), text); box.append(line);
      }
      if (marks.length) box.append(el("o", "滑過單字可以看詳細說明"));
      out.push(box);
    }
    const parts = [];
    for (const r of rows) {
      if (r.help && !helpOpen) continue;
      const box = el(r === hover ? "i tip" : "i", "");
      if (r.name) {
        const n = el("n", r.d ? r.d[0] : r.name);
        if (r.d && !FT_IS_CARD(r.name)) n.append(el("e", r.name, "span"));
        box.append(n);
      }
      const manual = Object.hasOwn(FT_MANUAL, FT_NORM(r.name)) && (r.zh || r.d?.[1]);
      if (manual) box.append(el("", "【要手動】" + FT_MANUAL[FT_NORM(r.name)] + "。"));
      // 有完整譯文就用譯文；Details 模式的 augment 直接顯示詳細版
      if (r.d && r.d[1] && !(r.zh && (r.card || (r.details && Object.hasOwn(FT_DETAIL, FT_NORM(r.name)))))) box.append(el("", withFamily(r.d[1], r.desc)));
      if (r.zh && FT_IS_CARD(r.name)) {
        // 單字卡：強化一項一行，出現次數這類小數字併成一行
        const small = /^(打錯 |這局出現|抽取權重 1×|強化欄位用了|用了 |來自單字包)/, lines = r.zh.split("\n"), main = lines.filter((x) => !small.test(x)), rest = lines.filter((x) => small.test(x));
        if (main.length) box.append(el("m", main.join("\n")));
        if (rest.length) box.append(el("o", rest.join("｜")));
      } else if (r.zh) box.append(el("m", withFamily(r.zh, r.desc)));
      if (r.note) box.append(el("t", r.note));
      if (r.zh || r.full || (r.tip && r.d?.[1])) { /* 已有中文，不重複列原文 */ }
      else if (r.mt) box.append(el("m", "直翻：" + r.mt));
      else if (r.desc && !covers(r.d?.[1], r.desc)) box.append(el("o", r.desc));
      if (!r.d && !r.zh && !r.mt && r.desc) {
        const a = el("", "用 Google 翻譯開啟 ↗", "a");
        a.href = "https://translate.google.com/?sl=en&tl=zh-TW&op=translate&text=" + encodeURIComponent(r.name + ": " + r.desc);
        a.target = "_blank"; a.rel = "noopener noreferrer";
        box.append(a);
      }
      if (r === hover) out.splice(1, 0, box); else if (r.help) parts.push(box); else out.splice(marks ? out.length - 1 : out.length, 0, box);
    }
    if (marks) {
      const f = el("f", ""), b = el("", helpOpen ? "收起操作說明" : "顯示操作說明", "button");
      b.onclick = () => { helpOpen = !helpOpen; draw(); layout(); };
      f.append(b); out.push(f, ...parts);
    }
    if (screen.badges?.length) {
      const box = el("i", "");
      box.append(el("n", "全部徽章"));
      for (const b of screen.badges) {
        const line = el("w1", "");
        line.append(el(b.got ? "wb" : "", (b.got ? "✓ " : "") + b.d[0]), el("wt", b.d[1]));
        box.append(line);
      }
      out.push(box);
    }
    if (trState === "need") {
      const f = el("f", "");
      const b = el("", "啟用 Chrome 內建翻譯", "button");
      b.onclick = startTranslator;
      f.append(b, document.createTextNode(" 首次會下載語言包"));
      out.push(f);
    } else if (trState === "failed") out.push(el("f", "這個瀏覽器無法使用內建翻譯，未收錄的道具請用 Google 翻譯連結。"));
    else if (trState === "loading") out.push(el("f", `語言包準備中… ${progress}%`));
    if (missing.size) {
      const f = el("f", ""), b = el("", copied ? "已複製 ✓" : `複製未收錄的項目（${missing.size}）`, "button");
      b.onclick = async () => {
        await navigator.clipboard.writeText([...missing].map(([k, v]) => `${k}: ${v}`).join("\n"));
        copied = true; draw();
        setTimeout(() => { copied = false; draw(); }, 1500);
      };
      f.append(b);
      out.push(f);
    }
    panel.replaceChildren(...out);
    const at = (screen.title || "") + rows.filter((r) => r !== hover).map((r) => r.name).join("|");
    if (at !== shown || (hover && hover.name + hover.desc !== tipShown)) panel.scrollTop = 0; // 換畫面、滑到新的字才回到最上面
    shown = at; tipShown = hover ? hover.name + hover.desc : "";
  }

  // 點面板時不搶走遊戲的輸入焦點；標題列可拖曳
  panel.addEventListener("mousedown", (e) => {
    e.preventDefault();
    if (!e.target.closest(".h") || e.target.closest("button")) return;
    const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    // 手稍微抖一下不算拖曳
    const move = (ev) => { if (dragging || Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 4) { dragging = true; place(ev.clientX - dx, ev.clientY - dy); } };
    const up = () => {
      removeEventListener("mousemove", move, true); removeEventListener("mouseup", up, true);
      if (dragging) { dragging = false; save({ pos3: pos }); draw(); layout(); }
    };
    addEventListener("mousemove", move, true); addEventListener("mouseup", up, true);
  });
  // 使用者拖過就固定在那裡，不再自動閃開；按「歸位」才交回自動找位置
  // 寬度跟著視窗縮放（270～360），高度永遠留在畫面內
  const baseWidth = () => Math.round(Math.max(270, Math.min(360, innerWidth * 0.19)) * (showLog ? 1.1 : 1));
  let pos = null; // 玩家拖曳過的位置
  const MIN_H = 280; // 內容放不下時，面板至少這麼高，免得只看得到一兩行
  let sizes = [], sizeKey = "", spot = null, spotSig = "";
  // 畫面上不能擋到的東西：能點的權重最高，文字次之
  // 被上層視窗蓋住、已經按不到的東西不用避開
  function buried(n, r, hard) {
    const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2, y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2;
    const hit = document.elementsFromPoint(x, y).find((e) => e !== host && !host.contains(e));
    if (!hit || hit.contains(n) || n.contains(hit)) return false;
    const over = hit.closest("dialog, [role=dialog]");
    return over ? !over.contains(n) : hard;
  }
  function obstacles() {
    const out = [], hover = !!panel.querySelector(".tip");
    // 滑過才出現的提示不算，不然面板會跟著滑鼠移動
    for (const n of document.querySelectorAll("button, select, input, a[href], summary, article, .choice-card, h1, h2, h3, p, strong, [role=status], canvas[role=img], span, b, div, dt, dd")) {
      if (n === host || n.closest('[role="tooltip"]') || (hover && n.closest("#augmentShelf .pill-wrap.expanded"))) continue;
      // 一般文字（分數、標籤）只看最內層，而且按鈕裡的已經算過了
      if (/^(SPAN|B|DIV|DT|DD)$/.test(n.tagName) && !n.matches("[role], .choice-card") && (n.childElementCount || !n.textContent.trim() || n.closest("button, article, .choice-card"))) continue;
      if (!visible(n)) continue;
      let r = n.getBoundingClientRect();
      // 段落的區塊常比文字寬很多，只算文字真正佔的範圍
      if (/^(P|H1|H2|H3|STRONG|SPAN|B|DIV|DT|DD)$/.test(n.tagName) && !n.matches(".choice-card") && n.textContent.trim()) {
        const t = document.createRange(); t.selectNodeContents(n);
        const q = t.getBoundingClientRect(); if (q.width && q.width < r.width) r = q;
      }
      if (r.width < 6 || r.height < 6 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) continue;
      if (r.width > innerWidth * 0.9 && r.height > innerHeight * 0.6) continue; // 滿版背景
      const hard = n.matches("button, select, input, a, summary, article, .choice-card"); // 還不能按的（例如 Apply）等等就能按，一樣要避開
      if (!hard && n.closest(".masthead")) continue; // 上方的夜景和停住的時鐘只是裝飾，可以蓋
      // 橫跨畫面的透明容器不算，裡面的文字和按鈕會各自計算
      if (!hard && r.width > innerWidth * 0.7 && n.childElementCount && ![...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim())) continue;
      // 畫布（例如上方的時鐘）在有面板的畫面只是裝飾，盡量不擋就好
      if (buried(n, r, hard)) continue;
      const art = n.matches("canvas");
      out.push([r.left - 1, r.top - 6, r.right + 1, r.bottom + 6, hard ? 10 : art ? 0.5 : 3, hard ? 40000 : 4000]);
    }
    return out;
  }
  // 量出「直的」和「橫的」兩種版型需要多高，內容或視窗變了才重量
  function measure() {
    const key = [baseKey, innerWidth, innerHeight].join("|");
    if (key === sizeKey) return;
    sizeKey = key; spot = null; sizes = [];
    const keep = panel.scrollTop, limit = innerHeight - 24, tip = panel.querySelector(".tip");
    if (tip) tip.hidden = true;
    const want = Math.min(baseWidth(), innerWidth - 24);
    for (const [dock, w] of [[false, want], [true, Math.min(innerWidth - 24, 900)], [true, Math.min(innerWidth - 24, 800)], [true, Math.min(innerWidth - 24, 700)], [true, Math.min(innerWidth - 24, 600)]]) {
      if (collapsed && (dock || w !== want)) continue;
      panel.classList.toggle("dock", dock); panel.style.width = w + "px"; panel.style.maxHeight = "none";
      const full = panel.offsetHeight;
      const less = dock ? 2000 : 0, min = Math.min(full, limit, dock ? 200 : MIN_H); // 優先用一般版型
      for (const h of new Set([full, full * 0.94, full * 0.85, full * 0.75, full * 0.65, full * 0.55, 680, 640, 600, 560, 520, 480, 440, 400, 360, 320, MIN_H, 240, 200].map((x) => Math.round(Math.min(x, limit))))) {
        if (h > full || h < min) continue;
        sizes.push({ dock, w, h, cost: less + (1 - h / full) * 34000 });
      }
    }
    if (tip) tip.hidden = false;
    panel.scrollTop = keep;
  }
  const overlap = (list, x, y, w, h) => {
    let cost = 0;
    for (const [l, t, r, b, k, fixed] of list) {
      const ox = Math.min(r, x + w) - Math.max(l, x), oy = Math.min(b, y + h) - Math.max(t, y);
      if (ox > 0 && oy > 0) cost += fixed + ox * oy * k;
    }
    return cost;
  };
  function findSpot() {
    const list = obstacles(), sig = sizeKey + list.map((r) => r.map(Math.round).join()).join("|");
    if (spot && sig === spotSig) return spot; // 畫面沒變就不用重算
    spotSig = sig;
    let best = null;
    for (const s of sizes) {
      const maxX = innerWidth - s.w - 12, maxY = innerHeight - s.h - 12;
      for (let x = maxX; ; x = Math.max(12, x - 28)) {
        for (let y = Math.min(12, maxY); ; y = Math.min(maxY, y + 24)) {
          const cost = s.cost + overlap(list, x, y, s.w, s.h) + (maxX - x) * 4 + Math.abs(y - Math.min(96, maxY)) * 6;
          if (!best || cost < best.cost) best = { ...s, x, y, cost };
          if (y >= maxY) break;
        }
        if (x <= 12) break;
      }
    }
    // 沒有明顯更好就待在原地，避免面板跳來跳去
    if (spot && best) {
      const now = sizes.find((s) => s.w === spot.w && s.h === spot.h && s.dock === spot.dock);
      const cost = now ? now.cost + overlap(list, spot.x, spot.y, spot.w, spot.h) + (innerWidth - spot.w - 12 - spot.x) * 4 + Math.abs(spot.y - 96) * 6 : Infinity;
      if (cost < best.cost + 15000) return spot;
    }
    return best;
  }
  // 滑過單字時多一段說明：位置不動，只往下長到碰到按鈕為止
  function tipRoom(s) {
    const tip = panel.querySelector(".tip"); if (!tip) return 0;
    const end = Math.min(innerHeight - 12, ...obstacles().filter((o) => o[4] === 10 && o[0] < s.x + s.w && o[2] > s.x && o[1] >= s.y + s.h - 1).map((o) => o[1]));
    // 也不要蓋到遊戲展開的 augment 小卡
    const q = document.querySelector("#augmentShelf .pill-wrap.expanded .pill-panel")?.getBoundingClientRect();
    const stop = q && q.left < s.x + s.w && q.right > s.x && q.top >= s.y + s.h - 1 ? Math.min(end, q.top - 6) : end;
    return Math.max(0, Math.min(tip.offsetHeight, stop - s.y - s.h));
  }
  // 量高度時會暫時取消高度限制，捲動位置會被歸零，所以排完版要放回去
  function layout() {
    const keep = panel.scrollTop;
    arrange();
    if (panel.scrollTop !== keep) panel.scrollTop = keep;
  }
  function arrange() {
    const st = host.style, want = Math.min(baseWidth(), innerWidth - 24);
    if (moved && !panel.hidden) {
      panel.classList.remove("dock"); panel.style.width = want + "px"; panel.style.maxHeight = "none";
      const need = Math.min(panel.offsetHeight, MIN_H);
      const x = Math.max(8, Math.min(pos[0], innerWidth - want - 8)), y = Math.max(8, Math.min(pos[1], innerHeight - need - 12));
      st.right = st.bottom = "auto"; st.left = x + "px"; st.top = y + "px";
      panel.style.maxHeight = innerHeight - y - 12 + "px";
      return;
    }
    st.bottom = "auto";
    if (screen && !showLog) {
      measure();
      spot = findSpot();
      if (spot) {
        panel.classList.toggle("dock", spot.dock);
        panel.style.width = spot.w + "px"; panel.style.maxHeight = spot.h + tipRoom(spot) + "px";
        st.right = "auto"; st.left = spot.x + "px"; st.top = spot.y + "px";
        return;
      }
    }
    const top = innerHeight < 700 ? 56 : 96;
    sizeKey = "";
    panel.classList.remove("dock"); panel.style.width = want + "px"; panel.style.maxHeight = innerHeight - top - 12 + "px";
    st.right = "12px"; st.left = "auto"; st.top = top + "px";
  }
  function place(x, y) { moved = true; pos = [x, y]; layout(); }
  function goHome() { moved = false; pos = null; spot = null; sizeKey = ""; save({ pos3: null }); draw(); layout(); }
  function homeButton() { const b = el("", "歸位", "button"); b.title = "回到自動位置"; b.onclick = goHome; return b; }
  // 標題列點兩下也能歸位
  panel.addEventListener("dblclick", (e) => {
    if (!e.target.closest(".h") || e.target.closest("button")) return;
    if (moved) goHome();
  });

  // ---------- 啟動 ----------
  let timer = 0;
  const refresh = () => {
    timer = 0;
    try {
      mount(); // 被網站重繪移除時也會補回
      screen = readScreen(); trackRuns();
      if (showLog && document.activeElement?.id === "typing" && !screen && document.activeElement.value) showLog = false; // 開始打字就自動收起
      draw(); layout(); drawRule();
    } catch (e) { console.warn("[Flow Typer 中文]", e); } // 單次失敗不影響下一次
  };
  const queue = () => { if (!timer) timer = setTimeout(refresh, 150); };
  mount();
  addEventListener("resize", queue);
  new MutationObserver((list) => { if (list.some((m) => m.target !== host)) queue(); }).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden", "aria-pressed", "aria-expanded", "class", "style", "inert", "aria-hidden"]
  });
  chrome.storage?.local.get(["pos3", "collapsed", "missing", "runs", "current"]).then((s) => {
    runs = joinFinal((s.runs || []).map(repair).filter((x, i, all) => !sameRun(all[i + 1], x))); // 去掉舊版重複記的
    current = s.current ? repair(s.current) : null; joinEndless(); logReady = true;
    for (const [k, v] of s.missing || []) if (!isWord(k, v) && !FT_LOOKUP(k, false, v) && !FT_TRANSLATE(k, v) && !FT_BADGE_HINT[FT_NORM(v).replace(/\.$/, "")]) missing.set(k, v); // 字典已補上的自動移除
    if (s.pos3) place(...s.pos3); // pos2 是會自動閃開時存的，不沿用
    collapsed = !!s.collapsed; draw();
  });
  // 有些畫面是用動畫淡入，不會觸發變更通知，所以固定補看一次
  setInterval(() => { if (!document.hidden) queue(); }, 800);
  // 點「中文 ✓」：立刻重新讀取畫面
  chip.addEventListener("mousedown", (e) => e.preventDefault());
  logBtn.addEventListener("mousedown", (e) => e.preventDefault());
  logBtn.addEventListener("click", openLog);
  chip.addEventListener("click", () => {
    refresh();
    if (screen) return;
    chip.textContent = connected() ? "這個畫面沒有要翻的內容" : "套件已更新，請按 F5";
    setTimeout(() => { chip.textContent = "中文 ✓"; }, 1800);
  });
  refresh();
  initTranslator();
})();
