# Flow Typer 中文小幫手 · Flow Typer Chinese Helper

An **unofficial** browser extension that shows Traditional Chinese explanations next to [Flow Typer](https://flowtyper.io/), a typing roguelike.
[Flow Typer](https://flowtyper.io/) 的**非官方**繁體中文說明面板。

![Screenshot](docs/screenshot.png)

[English](#english) · [中文](#中文)

> ⚠️ **Spoilers / 劇透警告**: `extension/dict.js` contains names and effects of items you may not have found yet. The panel itself only explains what is already on your screen.
> `extension/dict.js` 裡有你可能還沒遇到的道具和效果。面板本身只會說明畫面上已經出現的東西。

## English

### What it does
- Explains augments, word upgrades, Living Ink words, visitors, badges and difficulty rules in Traditional Chinese.
- Shows a short Chinese hint for the current word rule while you type (for example Transpose or Reverse).
- Keeps a local history of your runs: sales, WPM, accuracy, income sources and every day's result.

### What it does not do
- It does not type for you, change scores, change the timer, or edit the game.
- It only reads text that is on the page.
- Your run history stays in your browser. Nothing is uploaded.

Two optional things leave the extension, and only when you click them: the "Google Translate" link opens a new tab with that item's English text, and Chrome's built-in translator may download a language pack.

### Install
1. Download `flowtyper-zh-v….zip` from the [latest release](../../releases/latest) and unzip it. (Not the "Source code" files.)
2. Open `chrome://extensions` (or `brave://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped `flowtyper-zh` folder.
4. Refresh the game page.

Keep the folder where it is, because the browser loads the extension from it.

### For translators and the developer
All translations are in [`extension/dict.js`](extension/dict.js), separate from the code that reads the page. Names map to `[Chinese name, explanation]`, and full sentences are matched with patterns that keep the numbers.

This is a fan project, not affiliated with or endorsed by the developer of Flow Typer. The game, its name, text and art belong to their owner. If you are the developer and want anything changed or removed, please open an issue.

## 中文

### 功能
- 用中文說明 Augment、單字強化、活墨字、訪客、徽章和難度規則。
- 打字時用一小行中文提示目前的規則，例如字母對調、倒著打。
- 自動記錄每場戰績：總分、WPM、準確率、得分來源和每一天的結果。

### 不會做的事
- 不會幫你打字，也不會改分數、時間或遊戲內容。
- 只讀取畫面上的文字。
- 戰績只存在你的瀏覽器裡，不會上傳。

只有兩個功能會連到外面，而且要你自己按才會動作：「用 Google 翻譯開啟」會開新分頁並帶上那段英文；Chrome 內建翻譯可能會下載語言包。

### 安裝
1. 到[最新版本](../../releases/latest)下載 `flowtyper-zh-v….zip` 並解壓縮（不是「Source code」那兩個）。
2. 打開 `chrome://extensions`（Brave 是 `brave://extensions`），開啟右上角的**開發人員模式**。
3. 按**載入未封裝項目**，選解壓縮後的 `flowtyper-zh` 資料夾。
4. 回到遊戲頁面重新整理。

資料夾裝好後不要刪掉或搬走，瀏覽器是直接從那裡載入的。

### 更新
下載新版本，解壓縮後覆蓋原本的資料夾 → 在擴充功能頁按 ↻ → 遊戲頁按 F5。**不要移除再重裝，戰績會不見。**

### 回報沒翻到的內容
面板下方有「複製未收錄的項目」，按下去再貼到 [Issues](../../issues) 就可以了。

### 聲明
這是玩家自製的作品，和 Flow Typer 官方無關。遊戲的名稱、文字和美術都屬於原作者。
