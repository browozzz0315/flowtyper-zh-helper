// 每日檢查：用瀏覽器開真的遊戲、載入擴充功能，走到選型號畫面，看面板還能不能正常顯示。
// 只按「下一步、跳過、Play」這類按鈕，不打字、不開始遊戲。用法：node check/smoke.js [--ext 擴充功能資料夾] [--out 報告檔]
// 有問題 exit 1；連不上遊戲 exit 2
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os");
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? "" : process.argv[i + 1]; };
const EXT = path.resolve(arg("ext") || path.join(__dirname, "..", "extension")), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const look = () => {
  const host = [...document.querySelectorAll("*")].find((x) => x.shadowRoot?.querySelector(".p")), p = host?.shadowRoot.querySelector(".p");
  return { ext: !!host, panel: p && !p.hidden ? p.innerText.replace(/\n+/g, "\n") : "", model: [...document.querySelectorAll("h2")].some((h) => /^Choose your Flow Typer model$/.test(h.textContent.trim()) && h.checkVisibility()), typing: !!document.querySelector('input[aria-label="Type the passage"]')?.checkVisibility({ visibilityProperty: true }) && !document.querySelector("dialog:modal") };
};
const click = (src) => {
  const top = [...document.querySelectorAll("dialog:modal")].at(-1) || document.body;
  const b = [...top.querySelectorAll("button")].find((b) => b.checkVisibility() && !b.disabled && !b.closest("[inert]") && new RegExp(src, "i").test((b.getAttribute("aria-label") || b.textContent).trim()));
  b?.click(); return !!b;
};
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ftsmoke-")), rows = []; let offline = false;
  const ctx = await chromium.launchPersistentContext(tmp, { channel: "chromium", headless: true, viewport: { width: 1300, height: 850 }, args: ["--disable-extensions-except=" + EXT, "--load-extension=" + EXT] });
  const page = ctx.pages()[0] || await ctx.newPage(), errors = [], check = (t, ok) => { rows.push([ok, t]); return ok; };
  page.on("console", (m) => { if (m.text().includes("[Flow Typer 中文]") && m.type() === "warning") errors.push(m.text().slice(0, 200)); });
  try {
    await page.goto("https://flowtyper.io/", { timeout: 60e3 }); await wait(3000);
    let s = await page.evaluate(look);
    if (check("擴充功能有載入", s.ext)) {
      let book = false;
      for (let i = 0; i < 30 && !s.model; i++) {
        // 略過教學後會直接開局：先看一眼型錄，再重新整理回首頁
        if (s.typing && !book && await page.evaluate(click, "^(open )?catalogue")) {
          book = true; await wait(2000); s = await page.evaluate(look);
          check("型錄有中文說明", /型錄/.test(s.panel) && !/用 Google 翻譯開啟/.test(s.panel));
          await page.goto("https://flowtyper.io/", { timeout: 60e3 }); await wait(2500); s = await page.evaluate(look); continue;
        }
        if (!await page.evaluate(click, "^(new run|play|next|skip|close|open for)")) await page.keyboard.press("Enter"); await wait(1200); s = await page.evaluate(look);
      }
      if (check("走得到選型號畫面", s.model)) {
        await wait(1000); s = await page.evaluate(look);
        check("選型號畫面有中文說明", /選打字機型號/.test(s.panel) && !/用 Google 翻譯開啟/.test(s.panel));
        await page.evaluate(click, "difficulty"); await wait(1500); s = await page.evaluate(look);
        check("難度選單五級都有中文", (s.panel.match(/難度 [IV]+/g) || []).length >= 5 && !/用 Google 翻譯開啟/.test(s.panel));
      }
    }
    check("面板沒有程式錯誤", !errors.length);
  } catch (e) { offline = /net::|Timeout/.test(e.message); check("檢查過程：" + e.message.split("\n")[0], false); }
  if (rows.some(([ok]) => !ok)) await page.screenshot({ path: "smoke.png" }).catch(() => {});
  await ctx.close(); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  const text = "## 實際開啟遊戲\n\n" + rows.map(([ok, t]) => `- ${ok ? "✅" : "❌"} ${t}`).join("\n") + "\n";
  console.log(text); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  if (arg("out")) fs.writeFileSync(arg("out"), text);
  process.exitCode = offline ? 2 : rows.every(([ok]) => ok) ? 0 : 1;
})();
