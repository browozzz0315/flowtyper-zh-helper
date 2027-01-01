// 道具字典：key 為小寫英文名稱，值為 [中文名, 白話說明]
// 數量（幾個字、幾分）會隨卡片等級變動，以卡片原文為準。想補新道具直接加一行即可。
const FT_DICT = {
  "digraph": ["雙字母組", "選一組字母（例如 th）。打對含有它的字就加分，每次比上次多，跨回合累積。"],
  "fresh ribbon": ["新色帶", "有充能時，每個無錯的字 +0.50×。一開始 8 格，每選一個單字包補 4 格，用剩的會保留。"],
  "letter of the day": ["今日字母", "每回合一次，只打金色字母再按空白鍵，就拿整個字的分數加獎勵。獎勵每次用都會變多。想保留就把整個字打完。"],
  "odometer": ["里程表", "打對的字每累積 50 個字母，時間 +2 秒。沒滿的字母數會留到下回合。"],
  "hot type": ["熱鉛字", "每個無錯的字讓之後的字 +0.10×，最多 +1.00×，跨回合保留。交出錯字會扣 0.40×。"],
  "cut and paste": ["剪下貼上", "移除單字時，可以把它的 Premium、抽取權重、Well Worn 搬到另一個字。"],
  "word clock": ["單字時鐘", "開頭可以先打 3 個字才開始計時。打錯會提早開始。"],
  "personal best": ["個人紀錄", "連擊達到目標（一開始是 4）就 +0.25× 到回合結束，之後打錯也不會消失。每成功一次，下次目標 +1。"],
  "unbound": ["無限裝訂", "同一個字可以無限疊強化，不受欄位限制。"],
  "living dictionary": ["活字典", "出現指定家族的普通字時，可以改打你字庫裡任何一個同家族的字。"],
  "contagion": ["傳染", "選一個 Premium 字，無錯打它兩次，回合結束時就會把 Premium 傳給別的字，被傳到的字也能繼續傳。"],
  "acrostic": ["藏頭字", "三個字只打字首就好，例如 apple shovel dirt 打 asd 再按空白鍵。用過後，無錯打完 10 個完整的字可再充能。"],
  "alliteration": ["頭韻", "連續打字首相同的字，加分越來越高。選到時會先讓你綁定一組字。"],
  "through the looking glass": ["鏡中奇遇", "倒著打的字變兩倍多，但畫面會直接顯示要打的順序，照抄就好，倒打獎勵變 3 倍。"],
  "banker": ["銀行家", "開啟獎金池：打對的字會累積額外分數，按 Enter 領出，而且手動領出多 50%。打錯會損失一部分。"],
  "book club": ["讀書會", "每關的第一次獎勵，固定會有一個你最大家族的單字包。"],
  "bookends": ["書擋", "每回合每個家族的第一組無錯同家族連打會加分，你擁有該家族的字越多加越多。"],
  "carbon copy": ["複寫紙", "同一回合完成不同的難度詛咒，會重複給它們的獎勵。種類越多，重複越多次（最多 3 次）。"],
  "carry forward": ["結轉", "超過第一個 reroll 標記的分數會帶到下一回合，最多是下回合目標的一半。"],
  "chain letter": ["連鎖信", "照順序無錯打完綁定的字會加分：第二個字 +40，第三個字再 +80。"],
  "change of pace": ["變換節奏", "先打 6 個字母以上的長字，接著打 4 個字母以下的短字，長字會再計分一次。"],
  "clean finish": ["完美收尾", "連續 4 個字無錯，就拿到一般回合目標分的 20%。每回合一次，打錯或挑戰失敗會重新計數。"],
  "closing line": ["結尾句", "最後 5 秒內的第一個無錯字有大筆加分，每回合一次。"],
  "collector’s edition": ["典藏版", "之後選到指定家族的單字包，裡面的字全部變 Premium。之前選過的也會補上。"],
  "command line": ["指令列", "打 / 再打字庫裡任何一個字，可以取代眼前的普通字。每到連擊檢查點充能一次。"],
  "compound": ["複利", "無錯的字讓獎金池倍率成長變兩倍快，沒有上限。"],
  "deep cut": ["大刀闊斧", "從字庫移除最多 8 個字。"],
  "dividend match": ["紅利加碼", "有強化的字剛好踩在連擊檢查點（4、8、12…）時，Dividends 加倍。"],
  "dividends": ["紅利", "連擊每 4 個字就加分一次（4、8、12…）。"],
  "dog-eared": ["摺角", "選最多 2 個字，每回合第一次無錯打完，基礎分就 +20，整局累積。"],
  "double feature": ["雙片聯映", "指定家族連打的兩個字裡有 Premium，Pack Pair 的獎勵就加倍。"],
  "duet": ["二重奏", "會有夥伴先幫你打有標記的字，他打完的字你可以跳過，拿 90% 的分數。"],
  "early return": ["提早領取", "獎金池累積到最低門檻後按 Enter 領出，每次都有額外加分。"],
  "echo": ["回聲", "每回合第一個含有連續相同字母的字（像 letter 的 tt）+2.00×。"],
  "embossed": ["浮雕", "字庫裡每有一個強化過的字 +0.03×，回合開始時計算。"],
  "eraser": ["橡皮擦", "每回合前 3 次打錯自動當作打對，不掉準確率、連擊和無錯獎勵。"],
  "even money": ["偶數連鎖", "連續打字母數為偶數的字：第二個 +40、第三個 +80、之後每個 +120。數字和符號會中斷連鎖。"],
  "familiar faces": ["熟面孔", "每回合第一次拿到家族連鎖加分時，該家族每有一個字再 +10。"],
  "family album": ["家族相簿", "無錯的同家族連鎖中，換到不同單字包的字會加分，換越多包加越多（+30、+60…）。"],
  "full spectrum": ["全光譜", "同一回合打到 4 個不同家族就有 +200，之後每多一個新家族加更多，8 個全到共 5,000 分。不用連續打。"],
  "family shorthand": ["家族速記", "指定家族有 8 個字以上時，無錯打完一個字後，下一個同家族但不同單字包的字只打字首就算完整。"],
  "first cut": ["初剪", "每回合你第一個交出的錯字，會在回合結束時從字庫刪掉。按空白鍵前改正就能保住。"],
  "first edition": ["初版", "之後的字庫獎勵全部升一級。"],
  "foreword": ["前言", "可以隨時調整釘選開場字的順序，下回合生效。"],
  "forks": ["岔路", "打到一行結尾時，可以選接下來要打哪一行。每回合第一次無錯跳行有加分。"],
  "free hand": ["自由手", "可以打相鄰的任何一個字。無錯連成一排或一列 3 個字有獎勵。"],
  "full circuit": ["完整迴路", "照順序打完 3 個綁定的字，額外獲得它們總和兩倍的分數。"],
  "gold edition": ["黃金版", "最多 4 個字變成 Premium。"],
  "gold leaf": ["金箔", "最多 2 個字變成 Premium。"],
  "gold press": ["燙金", "一般回合打到目標分的兩倍，就讓一個字變成 Premium。"],
  "gold run": ["黃金連打", "連續打 Premium 字：第二個 +50、第三個 +100、之後每個 +150。"],
  "heavy rotation": ["強力輪播", "選最多 5 個字，讓它們更常出現。"],
  "high score": ["最高分", "指定家族無錯連打時剛好踩到連擊檢查點，家族加分會重複給，連擊越高重複越多次。"],
  "homecoming": ["回家", "每次開始一段新的居家（Home）無錯連鎖，字庫裡每有一個居家字就 +10。居家字越多越強。"],
  "house style": ["家族風格", "指定家族的無錯連鎖中踩到連擊檢查點會加分，該家族的字越多加越多。每回合最多 2 次。"],
  "interpreter": ["口譯員", "完成一次拼字類的難度詛咒後，接下來 3 個普通字可以用同樣方式打，每個 +1.00×。"],
  "last line": ["最後一行", "一般回合時間到後，還能再打最多 3 個無錯的字。打錯就結束。"],
  "long exposure": ["長時間曝光", "「隱藏」詛咒的字會保留第一個字母讓你看。"],
  "long format": ["長篇", "每回合多 4 秒，但一開始要先扣一筆分數。"],
  "longhand": ["長字手寫", "7 個字母以上的字 +0.25×。"],
  "margin marks": ["頁邊註記", "選最多 2 個字，同時獲得「越用越強」和「複合字」。"],
  "master copy": ["母帶", "連擊的第一個字決定這段連擊的最低基礎分，所以用高分字開頭最划算。"],
  "mirror bank": ["鏡像字庫", "強化一個字時，會有另一個字母數相同的字也得到一樣的強化。"],
  "mise en place": ["備料", "每回合第一組無錯的廚房（Kitchen）連打，兩個字都再計分一次。"],
  "momentum": ["動能", "連擊第 3 個字起，倍率成長更快。"],
  "search engine": ["搜尋引擎", "選一個字，並免費加入包含它的字。之後每次打對它，就拿到本回合還沒打過的那些字的基礎分。"],
  "color wheel": ["色輪", "連續打不同家族的字，連越長加越多（+10、+40、+90、+160…最高 +490）。重複家族時，從它上次出現之後重新算。"],
  "united colors": ["百色齊放", "有 5 個家族各至少 4 個字就 +0.10×，每多一個家族加倍，8 個全滿 +0.80×。"],
  "extra curriculum": ["課外活動", "額外選一個難度詛咒。這局每完成過一種不同的詛咒就 +0.15×。"],
  "overqualified": ["資歷過高", "在難度詛咒下打對的字，基礎分永久 +10（限這一局）。"],
  "index": ["索引", "每回合一次：打對一個字，就拿到字庫裡所有同字首的字的基礎分。單字包也更常出現。"],
  "open stacks": ["開架書庫", "免費選一個單字包。字庫超過起始字數後，每多一個字 +0.03×。單字包也更常出現。"],
  "overprint": ["疊印", "額外選一個難度詛咒，它的倍率加成變 3 倍，疊加詛咒的獎勵也變 3 倍。"],
  "overtime": ["加班", "每連續 10 個無錯的字 +3 秒，每回合最多 2 次。"],
  "pack pair": ["成對單字包", "家族連鎖加分多 50%。每選過一個該家族的單字包再多 50%，最多 +200%。"],
  "perennial": ["多年生", "每回合種植（Growing）家族的無錯連打，一次比一次多：+30、+60、+90、+120、之後 +150。中途換家族不會重算。"],
  "peripheral vision": ["周邊視野", "「窄視野」詛咒下，能看到的字母變兩倍遠。"],
  "pocket edition": ["口袋版", "字庫少於起始字數時，每少一個字 +0.02×。適合一直刪字的玩法。"],
  "print run": ["加印", "一般回合超過目標 50%，就讓一個字更常出現。"],
  "quick reply": ["快速回覆", "對話（Conversation）家族無錯連打時，第二個字比第一個短，家族加分就加倍。"],
  "quick study": ["快速上手", "「爆發」詛咒會先讓你 4 個字母才開始跑條。"],
  "reading list": ["閱讀清單", "選一個字，每回合固定讓它拿到指定詛咒的第一個標記。"],
  "red pencil": ["紅筆", "從字庫移除最多 4 個字。"],
  "reprise": ["重奏", "每回合第一個觸發的 augment 獎勵加倍。"],
  "rolling return": ["滾動收益", "存過一次後，獎金池剩下的分數會在回合結束時入帳，並把一半帶到下回合。"],
  "round trip": ["來回票", "無錯連打 3 個指定家族的字，三個字再計分一次。"],
  "run-on sentence": ["不斷句", "過關後連擊和倍率會保留到下一回合。"],
  "rush job": ["趕工", "每回合少 3 秒，但前 3 個無錯的字計分兩次。"],
  "safety margin": ["安全邊際", "「嚴格」詛咒打錯時少扣 25%。"],
  "second draft": ["二稿", "每回合第一次改正錯字，或連擊達到 5，就有加分（擇一，每回合一次）。"],
  "second edition": ["再版", "每關一次：一般回合超過目標 75%，就能選一個字變成 Premium。"],
  "second proof": ["二校", "下一次失敗不扣命，可以拿一次字庫獎勵後重打同一回合。用掉就沒了。"],
  "second wind": ["重振旗鼓", "每達到一個 reroll 標記，時間 +1 秒。"],
  "shift grace": ["免按 Shift", "「首字大寫」詛咒忘記按 Shift 也算對。"],
  "short count": ["短計數", "連擊每 3 個字就再增加倍率，直到連擊中斷。"],
  "short form": ["短字精選", "記下這局打過最高分的 6 個短字（4 個字母以下）。每打對第 3 個短字，就拿到這 6 個字的總分。"],
  "signature": ["招牌", "每回合第一個有釘選、Premium 或提高出現率的字 +1.00×。"],
  "sixth impression": ["第六印", "每 6 個無錯的字加一次分，跨回合累積，打錯不會歸零。"],
  "fifteenth edition": ["第十五版", "每第 15 個無錯的字會得到一個永久強化，跨回合累積。"],
  "sketchbook": ["素描本", "工作室（Studio）家族每組無錯連打，會把第一個字的基礎分再給一次。"],
  "soft landing": ["軟著陸", "打錯時獎金池保留 70%（原本是 40%）。"],
  "spare change": ["零錢", "每個打對的字，每 2 個字母 +10。"],
  "spotlight": ["聚光燈", "選一個字變成 Premium，而且更常出現（至少 3 倍權重）。"],
  "steady hand": ["穩定之手", "每回合第一次連擊達到 4 就有加分。"],
  "stepping stones": ["踏腳石", "選最多 2 個字，每回合第一次無錯打完時連擊算 2 下。"],
  "switchback": ["之字路", "戶外（Outdoors）家族無錯連打時，字母數奇偶交替，家族加分就加倍。"],
  "syndication": ["聯播", "選最多 3 個字大幅提高出現率（至少 3 倍）。"],
  "tempo lock": ["節拍鎖定", "打字速度穩定維持 3 秒（上下 10 WPM 內），時間流逝就變慢一半。"],
  "term deposit": ["定存", "連擊到檢查點時按 Enter 領獎金池，連擊越高倍數越高（8 連 2×、12 連 3×…）。"],
  "vowel guide": ["母音指引", "「只打母音」詛咒會把要打的字母畫底線。"],
  "typesetter": ["排字工", "「字母對調」詛咒會直接顯示對調後的樣子，照抄就好。"],
  "transpose": ["字母對調", "把畫底線的兩個字母對調再打（trail → trial）。"],
  "title case": ["首字大寫", "第一個字母大寫，其餘小寫。"],
  "narrow view": ["窄視野", "只看得到前方少少幾個字母，每打一個才多露出一個。"],
  "hidden": ["隱藏", "一開始打，這兩個字就會消失，要先記住再打。"],
  "reverse": ["倒著打", "從最後一個字母打回來（flow → wolf）。"],
  "vowels only": ["只打母音", "只照順序打母音（cloud → ou）。沒有母音就打 y。"],
  "punctuation": ["標點混入", "單字中有兩個字母變成標點符號，要連符號一起照打。"],
  "upside down": ["上下顛倒", "字母上下顛倒顯示，還是從左到右照打。"],
  "number row": ["數字混入", "單字中有兩個字母變成數字，要連數字一起照打。"],
  "burst": ["爆發", "這兩個字要打得比你平常速度快，包含中間的空白鍵。"],
  "strict": ["嚴格", "紅框內打錯，會立刻扣掉那個字原本的分數。"],
  "overlap": ["疊加", "同一段字會有兩到三種難度詛咒，全部照做才拿得到合併獎勵。"],
  "pace caret": ["追逐游標", "粉紅游標會在後面追，被追上前要達到目標分。跳字或交出錯字會讓它更靠近。"],
  "blind copy": ["盲打", "打錯看起來也像打對，連擊和準確率也會隱藏。錯誤還是會算。"],
  "perfect copy": ["完美謄寫", "一打錯分數就歸零。過了檢查點後，最多只會掉回檢查點的分數。改正錯字也救不回來。"],
  "tab stops": ["定位點", "單一個字的得分不能超過進度條的下一個標記，多的會浪費。過了第三個標記就恢復正常。"],
  "overload": ["超載", "更多字有難度詛咒，而且一個字可能同時有好幾種，全部都要照做。"],
  "rematch": ["再戰", "追逐游標再次登場，還會挑你之前打不好的字和詛咒。"],
  "clean": ["無錯", "整個字沒打錯過。會增加連擊，也才拿得到無錯獎勵。橡皮擦可以保護它。"],
  "correct": ["打對", "交出正確的拼法。中途打錯再改正也算，拿得到完整的單字分數。"],
  "streak": ["連擊", "連續無錯的字數。第 3 個字起倍率開始上升，10 連 1.63×、15 連 2.08×。打錯或挑戰失敗就中斷。"],
  "streak checkpoint": ["連擊檢查點", "連擊每 4 個字就是一個檢查點，有些 augment 會在這時給獎勵。"],
  "premium": ["Premium（◆）", "讓單字基礎分 +80 的強化，之後還會再乘倍率。改正過的字或縮寫也拿得到全額。"],
  "draw weight": ["抽取權重", "越高越早出現；3 倍以上時，字庫重洗前就可能再次出現。"],
  "family frequency": ["家族頻率提升", "選定家族現在和之後的字，出現率都變兩倍。不佔強化欄位。"],
  "pinned opener": ["釘選開場字", "最多釘 5 個字，每回合開頭照你選的順序出現。跟它綁定的字會一起跟著出現。"],
  "pack family": ["單字家族", "單字包的大分類，例如早餐包和烘焙包都屬於廚房。連續打同家族的不同單字可以拿家族加分。"],
  "family bonus": ["家族加分", "連續打完同家族的不同單字就加分，連越多字加越多。"],
  "base points": ["基礎分", "單字的底分，每個要打的字母 10 分。Premium、越用越強這類加成會先加進來，最後才乘倍率。"],
  "word value": ["單字分數", "字母分數加上這個字的強化和獎勵。只打對一部分，就照比例給分。"],
  "banker’s pot": ["獎金池", "銀行類 augment 共用的池子。打對會累積額外分數，按 Enter 領出，等越久可能領越多。打錯會損失一部分，回合結束時剩下的會入帳。"],
  "plain word": ["普通字", "沒有難度標記的字。Premium 等強化仍然有效。"],
  "regular round": ["一般回合", "訪客來之前的三個計時天。"],
  "first reroll mark": ["第一個 reroll 標記", "達到一般回合目標的 125% 可拿一次 reroll，後面的標記越來越貴。第三個標記會補回一條命。"],
  "difficulty mark": ["難度標記", "單字旁邊的符號，代表要換一種打法。說明會顯示在文章上方。"],
  "spelling mod": ["拼字類詛咒", "倒著打、字母對調、只打母音、首字大寫這四種。"],
  "linked words": ["綁定單字", "永遠照固定順序連在一起出現的字，最多 3 個。"],
  "shortcut": ["縮寫", "用較短的拼法拿完整單字分數。難度標記對兩種拼法都有效；但依打字量給的獎勵，只算你實際打的字母。"],
  "well worn": ["越用越強", "選定的字每回合第一次無錯打完，基礎分就 +20，整局累積。"],
  "compound word": ["複合字", "選定的字每回合第一次無錯打完，連擊算 2 下。"],
  "assigned reading": ["指定閱讀", "自己決定每回合指定詛咒的第一個標記落在哪個字上。"],
  "remove": ["移除", "把選定的字從字庫拿掉，之後每一關都不會再出現，重新開局才會恢復。字庫至少要留 1 個字。"],
  "change family": ["更換家族", "把單字改到別的家族，方便湊家族加分。換回原本的家族會空出強化欄位。"],
  "duplicate": ["複製強化", "把一個字的強化複製到另一個字，取較強的那個。對方要有空的欄位。"],
  "word pack": ["單字包", "一次加入一組單字，附帶顯示的強化。"],
  "initials": ["字首", "單字的第一個字母。toast 和 ticket 都是 t 開頭，就算相同。"],
  "acrostic initials": ["藏頭字首", "例如 apple shovel dirt 打 asd 再按空白鍵，也可以字首和完整單字混著打。"],
  "raise frequency": ["提高出現率", "選定的單字更常被抽到。"],
  "link words": ["綁定單字", "讓選定的字永遠照順序連在一起出現，最多串 3 個。"],
  "make a shortcut": ["設定縮寫", "幫單字設短拼法（至少 3 個字母），打短的也拿完整的單字分數。"],
  "make premium": ["升級為 Premium（◆）", "讓指定單字的基礎分 +80，之後還會再乘倍率。"],
  "pin opener": ["釘選開場字", "指定的字固定出現在每回合最前面，依選擇順序排列，最多 5 個。"],
  "imprint": ["印記", "讓一個普通字每回合一次觸發某個密室單字的效果。原本的密室單字被移除，效果就消失。"],
  "split": ["分裂", "每次洗牌，選定的密室單字會多出現一次。"],
  "summon": ["召喚", "每回合一次，第一次家族連打會把一個密室單字叫到前面。"],
  "recurrence": ["重現", "每回合一次，打對選定的密室單字後，它很快會再出現一次。"],
  "fusion": ["融合", "把兩個密室單字合成一個：保留第一個字，並加上第二個的效果，第二個會消失。"],
  "awaken": ["覺醒", "把一個普通字換成你還沒有的隨機密室單字。"],
  // 有數量變化或別名的卡片
  "remove a word": ["移除單字", "從字庫刪掉不想打的字。之後每一關都不會再出現，直到這場遊戲結束；重新開局才會恢復。"],
  "link a pair": ["綁定單字", "讓選定的字永遠照順序連在一起出現，最多串 3 個。"],
  // 家族
  "kitchen": ["廚房家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "growing": ["種植家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "outdoors": ["戶外家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "home": ["居家家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "studio": ["工作室家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "travel": ["旅行家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "play": ["遊戲家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  "conversation": ["對話家族", "單字分類之一。連續打同家族的字可以湊連鎖。"],
  // 畫面標題
  "shape your word bank": ["調整你的字庫", ""],
  "choose an augment": ["選一個 augment（整局有效的被動能力）", ""],
  "choose a difficulty mod": ["選一個難度詛咒（越難，倍率加越多）", ""],
  "secret room": ["密室商店", "用 reroll 當錢，第一個字免費。打出 [ ] 裡的字來操作。"],
  "word bank": ["你的字庫", ""],
  "how to play": ["玩法說明", ""],
  "keycap shop": ["鍵帽商店（純外觀）", ""],
  "make a word premium": ["選一個字升級為 Premium", ""],
  "choose a family": ["選擇家族", ""],
  "good job typing!": ["打得好！", ""],
  "choose a word for graft": ["選一個字給嫁接", "之後加入或移到它家族的字，會複製它放得下的強化。"],
  "score check": ["分數考驗", "目標分多 25%，時間不變。"],
  "shutters": ["百葉窗", "每秒有一半的字消失，下一秒換另一半。可以憑記憶打，或等它出現。"],
  "dead key": ["死鍵", "每 4 個字有 1 個是暗的，字母分數算 0，但還是會累積連擊，家族和 augment 獎勵也照算。"],
  "marathon": ["馬拉松", "時間和目標分都變兩倍。達標就算贏，之後還可以繼續刷分。"],
  "starting deck": ["選擇起始牌組", "← → 換牌組，↑ ↓ 換難度，Enter 開始。"],
  "leave this run?": ["要離開這一局嗎？", "已發現的內容和鍵帽會保留，但這局不算完成。"]
};

// 密室商店的單字（有些跟 augment 同名但效果不同，所以分開放）
const FT_ROOM = {
  "patience": ["耐心", "存下最多 5 個不同單字的基礎分，打出 patience 時連同倍率一次領出。回合結束還沒打，只拿一半。"],
  "magnet": ["磁鐵", "把最多 2 個跟前一個打對的字同家族的字，拉到前面來。"],
  "amplify": ["擴音", "這回合每有一種不同的 augment 得過分，下一個字就 +0.50×。augment 越多越強。"],
  "refund": ["退款", "第一次打錯後會出現 refund，打出它可以補回損失的分數。沒損失就照基礎分給。"],
  "jackpot": ["頭獎", "抽獎：隨機獲得 70、210、490 或 7,777 分。"],
  "gild": ["鍍金", "接下來 2 個字這次出現時視為 Premium。"],
  "shelter": ["避難所", "前後 3 個字以內打錯一次，連擊不會斷。"],
  "prune": ["修剪", "打出這個字，下次選字庫獎勵時可免費移除一個字。"],
  "ivy": ["常春藤", "打出 ivy 再打另一個字，下回合起兩個字都 +30 基礎分，還能各自再往下傳一次。"],
  "graft": ["嫁接", "選一個有強化的字，之後加入同家族的新字會複製它的強化。"],
  "compost": ["堆肥", "之後每移除一個字，它的基礎分就加到 compost 上，整局有效。適合一直刪字的玩法。"],
  "phoenix": ["鳳凰", "打對 3 次就多一條命，下一條命需要 5 次，再來 7 次，依此類推。"],
  "bloom": ["綻放", "每回合一次，bloom 所屬家族的每個字基礎分 +10，整局累積。"],
  "echo": ["回聲", "前一個字有打對的話，獲得它基礎分的 3 倍。"],
  "ghost": ["幽靈", "時間 +2 秒。"],
  "domino": ["骨牌", "目前連擊每一個字 +50 分，最多 600 分。"],
  "midas": ["點金", "讓前後兩個字變成 Premium，再依字庫裡 Premium 字的數量，每個 +60 分。"],
  "overtime": ["加班", "用剩餘時間的三分之一（最多 5 秒）換取這回合剩下時間倍率兩倍。每回合一次。"],
  "glitch": ["故障", "每回合會變成不同的 6 字母單字，基礎分 100–240，還帶 1–2 個臨時強化。"],
  "fossil": ["化石", "每有一回合沒打對它，基礎分就永久 +80。放越久越值錢。"],
  "tandem": ["協力車", "接下來 2 個打對的字，各自再加上基礎分兩倍的獎勵。"],
  "rewind": ["倒帶", "恢復這回合最高的連擊倍率。"],
  "blackout": ["停電", "接下來 4 個字不用管難度詛咒，倍率照算。"],
  "wildcard": ["百搭", "夾在兩個不同家族的字中間打，家族連鎖不會中斷。"],
  "cocoon": ["繭", "先收走下一個符合條件的字，下一關會帶著最多 3 個隨機強化回來。"],
  "scavenger": ["拾荒者", "每移除一個字，就隨機拿走它的一個強化。可以超過 3 個。"],
  "sourdough": ["酸種麵團", "隨機讓一個廚房字基礎分 +10，那個字之後也能把加成傳下去。"],
  "tetris": ["消行", "直接清掉這一行剩下的字，拿到它們的基礎分，並觸發其中密室單字的效果。"],
  "fission": ["核分裂", "下一個字有 2 個強化就得分兩倍，3 個就三倍，依此類推。"],
  "infinity": ["無限", "基礎分從 10 開始，每打一次就翻倍。最多可以帶 320 到下一回合。"],
  "hourglass": ["沙漏", "每過一回合存 2 秒，過 Boss 存 4 秒，最多 6 秒。打出它就加到時間上。"],
  "insurance": ["保險", "差一點沒達標時，用它的基礎分補足差額，用過就離開字庫。"],
  "kaleidoscope": ["萬花筒", "接下來 5 個字，1 秒內開始打就保持原本家族；等圖示變了再打就會換家族。"],
  "mimic": ["模仿", "重複你上一個觸發的密室單字效果。"],
};

// 這幾個 Boss 用說明文字辨認
const FT_BY_DESC = [
  ["The target is 25% higher", ["目標分提高", "目標分多 25%，時間不變。"]],
  ["Half the words disappear", ["單字輪流消失", "每秒有一半的字消失，下一秒換另一半。可以憑記憶打，或等它出現。"]],
  ["Dim words still build", ["暗字不計分", "每 4 個字有 1 個是暗的，字母分數算 0，但還是會累積連擊，家族和 augment 獎勵也照算。"]],
  ["Double the time, double the target", ["馬拉松", "時間和目標分都變兩倍。達標就算贏，之後還可以繼續刷分。"]]
];

// 每日挑戰
const FT_DAILY = {
  "gold rush": ["淘金熱", "每個字都是 Premium。在鈴響前，你能讓獎勵持續成長多久？"],
  "the one": ["唯一", "Boss 只計算你得分最高的那個字。想辦法把其中一個字養到最強。"],
  "going infinite": ["無限翻倍", "infinity 每打一次就翻倍，一開始只有一個。你能讓它翻倍十次嗎？"],
  "perfectly balanced": ["完美平衡", "目標是剛好 3,400 分。2,600 到 3,400 之間都算過關，但只要超過 3,400 就輸了。你能多接近？"],
  "greenhouse": ["溫室", "Boss 戰只有 ivy 能得分。在它再次出現之前，你能讓多少字生根？"],
  "the gambler": ["賭徒", "只有第 7 個和第 14 個字會給分。你能讓兩次 jackpot 都算到嗎？"],
  "double trouble": ["雙重麻煩", "同時有兩種規則。你能從倒著打換到只打母音，而不斷掉連擊嗎？"],
  "the long way home": ["漫漫回家路", "末班車要開了。每回合有 30 秒，要跑完去程和回程。"],
  "free for all": ["自由發揮", "9 個字、走 6 步。哪條路線分數最高？"],
  "the floor is lava": ["地板是岩漿", "每個字打完就消失，直到字庫用完。刪掉一些字，你想要的字就會更快回來。"]
};
const FT_DAILY_NOTE = ["每日挑戰怎麼玩", "先過一個計時回合，再選完所有字庫修改和 augment，最後打 Boss\nNormal／Advanced：一般和進階的目標\nBoss passage（按 B）：Boss 戰要打的文章，選卡前先看\n台灣時間下午 1 點換新題（美國夏令時間是中午 12 點）"];

// 起始牌組
const FT_DECK = {
  "original": ["原版", "從 6 個家族的 32 個字和 2 次 reroll 開始。"],
  "pocket": ["口袋", "從 20 個字開始，每個新單字包只加 2 個字。"],
  "hometown": ["家鄉", "字庫有一半是同一個家族。"],
  "blank check": ["空白支票", "從 8 次 reroll 開始，但 reroll 所需的分數高 10%。"],
  "overdrive": ["超速", "只有交出錯字才會斷連擊，但倍率成長只有三分之二。"],
  "black market": ["黑市", "一開始就有 2 個隨機密室單字。密室商店多 1 個選項，字庫獎勵少 1 個選項。"],
  "redacted": ["塗黑", "每回合最多會有 8 個字被換掉。有強化或密室效果的字不會被換。"]
};

const FT_NORM = (name) => (name || "").toLowerCase().replace(/'/g, "’").replace(/\s+/g, " ")
  .replace(/^(?:aa|ae|09|ɐ|[^a-z0-9/]+)\s+(?=[a-z])/, "").replace(/\+$/, "").trim();

const FT_LOOKUP = (name, room = false, desc = "") => {
  const k = FT_NORM(name);
  if (Object.hasOwn(FT_DAILY, k)) return FT_DAILY[k];
  const fam = k.match(/^(\w+) family$/);
  if (fam && /家族$/.test(FT_DICT[fam[1]]?.[0] || "")) return [FT_DICT[fam[1]][0], ""];
  if (room && Object.hasOwn(FT_ROOM, k)) return FT_ROOM[k];
  // 單複數都找得到
  for (const v of [k, k + "s", k.replace(/s$/, ""), k.replace(/ies$/, "y")]) {
    if (Object.hasOwn(FT_DICT, v)) return FT_DICT[v];
  }
  if (/^remove \d+ words$/.test(k)) return FT_DICT["remove a word"];
  if (/^discontinue \d+ words$/.test(k)) return FT_DICT["discontinue a word"];
  if (/^link \d+ pairs$/.test(k)) return FT_DICT["link a pair"];
  if (/^[a-z] words$/.test(k)) return [`${k[0].toUpperCase()} 開頭的單字包`, "一次加入一組相同字首的單字，有些字會自帶強化。"];
  if (FT_IS_CARD(name)) return [k.replace(/^(\S+) (?:\+([\d,]+) base|\$([\d,]+) base price)$/, (_, w, a, b) => `${w}　基本價 ${a ? "+" + a : "$" + b}`), ""];
  const move = k.match(/^move to ([a-z ]+)$/);
  if (move && Object.hasOwn(FT_DICT, move[1])) return [`換到${FT_DICT[move[1]][0]}行業`, ""];
  const grade = k.match(/^pick 1 of (\d) (\w+) edits?$/);
  if (grade) return ["每晚只能選一台機器", `這台是「${{ common: "普通", uncommon: "優良", rare: "稀有", legendary: "傳說" }[grade[2]] || grade[2]}」等級，選了會出現 ${grade[1]} 個強化，挑 1 個。`];
  const quota = k.match(/^today’s quota · (\$[\d,]+)$/);
  if (quota) return [`今天的目標 ${quota[1]}`, ""];
  const till = k.match(/^(\$[\d,]+) on the till$/);
  if (till) return [`${till[1]} 進帳`, ""];
  if (/^\d+ visits to win$/.test(k)) return [`打贏 ${parseInt(k)} 次訪客就破關`, ""];
  if (/^\+\d+ rerolls?$/.test(k)) return [`reroll ${k.match(/\d+/)[0]} 次入袋`, ""];
  const earn = (name || "").match(/^\+\$([\d,]+) from ([\w ]+)$/i);
  if (earn && FT_DICT[earn[2].toLowerCase()]) return [`${FT_DICT[earn[2].toLowerCase()][0]}連鎖 +$${earn[1]}`, ""];
  const visitor = k.match(/^(.+?) · (miles pace|vera veil|rita keys|iris loupe|sal sparks|penny ledger|flo bloom|marcel mode|june bell)$/);
  if (visitor && Object.hasOwn(FT_DICT, visitor[1])) return [FT_DICT[visitor[1]][0], ""];
  const gain = (name || "").match(/^\+([\d,]+) from (\w+)$/);
  if (gain && FT_DICT[gain[2].toLowerCase()]) return [`${FT_DICT[gain[2].toLowerCase()][0]}連鎖 +${gain[1]} 分`, ""];
  if (/ augment$/.test(k) && /^choose /.test(k)) return ["選一個 augment（整場有效的被動能力）", ""];
  if (/^duplicate \d+ pairs$/.test(k)) return FT_DICT["duplicate"];
  if (/^graft · pick a word/.test(k)) return ["嫁接：選一個要複製的字", "挑強化最多的字最划算。"];
  if (/ line$/.test(k)) return ["產品線（單字包）：" + name.replace(/ line$/i, ""), "一次加入一組單字，有些字會自帶強化。"];
  if (/ pack$/.test(k)) return ["單字包：" + name.replace(/ pack$/i, ""), "一次加入一組單字，有些字會自帶強化。"];
  const hit = FT_BY_DESC.find(([t]) => desc.startsWith(t));
  return hit ? hit[1] : Object.hasOwn(FT_ROOM, k) ? FT_ROOM[k] : null;
};

// 字庫畫面的對照表
const FT_BANK = [
  ["排序 Sort", "Modified first：強化過的優先\nA–Z：照字母\nHighest base score：基礎分高的優先\nMost mistyped：最常打錯的優先\nLargest families：最大的家族優先\nHighest draw weight：最常被抽到的優先\nShortest first：短的優先\nLongest first：長的優先"],
  ["家族 Pack families", "Kitchen 廚房｜Growing 種植｜Outdoors 戶外｜Home 居家\nStudio 工作室｜Travel 旅行｜Play 遊戲｜Conversation 對話\n後面的數字是「該家族字數／字庫總字數」"],
  ["其他", "All words：全部單字\nModified：只看強化過的\nDetails：顯示詳細資料\n右邊的 +數字：打完整個字的基礎分"]
];

// 挑單字畫面（選完升級後）
const FT_PICK = [
  ["怎麼操作", "點選要套用的單字，再按 Apply 確定\nBack：回上一頁\nN words left：還可以選幾個字\nTry a word：游標移到單字上直接打，可以試打"],
  ["單字卡怎麼看", "右邊的 +數字：打完整個字的基礎分\n下方小方格：強化欄位，每個字最多 3 格\n◆：已升級為 Premium\n彩色的字：密室單字，打出來會觸發特殊效果\nIn Cocoon：在繭裡的字，下一關帶著強化回來\n勾選 Details 後：\nN typos：打錯過幾次\nN shown：這一局出現過幾次\nN× draw：抽取權重，越高越常出現"],
  FT_BANK[0]
];

// Details（Shift）模式的 augment 詳細說明。{0} {1} 會填入原文第幾個數字，{A} 是「+數字」、{L} 是最後一個數字
const FT_DETAIL = {
  "digraph": "選一組字母（例如 th）。打對含有它的字得 +{0}，每次命中讓下一次的獎勵再加 {1}，跨回合累積。每個字只算一次。",
  "fresh ribbon": "一開始有 8 格充能，每個無錯的字用 1 格換 +0.50×。每選一個單字包補 4 格，沒用完的會保留。",
  "letter of the day": "金色字母加空白鍵，就拿整個字的分數再加 {0}，每回合一次。把整個字打完就能留著不用。每用一次，下次獎勵再加 {1}。",
  "odometer": "打對的字每 50 個字母換 2 秒。字母數會保留，例如這回合剩 40 個，下回合再 10 個就觸發。",
  "hot type": "無錯的字讓之後的字 +0.10×，最多 +1.00×，跨回合保留。交出錯字會扣 0.40×。",
  "cut and paste": "移除單字時，把它的 Premium、抽取權重和 Well Worn 搬到另一個字。放得下的強化都會取較強的那個。",
  "word clock": "最多可以免費打 3 個字。交出第 3 個字，或出現沒被保護的打錯，計時就開始，看哪個先發生。",
  "personal best": "連擊達到 4，從那個字到回合結束都 +0.25×，之後打錯也不會消失。每成功一次，下次目標加 1。",
  "unbound": "Premium、抽取權重、Well Worn、複合字可以無限疊加。就算賣掉 Unbound，已疊的強化也會保留。",
  "living dictionary": "出現指定家族的普通字時，可以改打字庫裡任何一個同家族的字，獎勵照你實際打的字計算。",
  "contagion": "選一個 Premium 字，無錯打它兩次，回合結束時開始傳染。每個帶傳染的字會讓另一個字變成 Premium 並帶傳染。進度跨回合保留。",
  "acrostic": "例如 apple shovel dirt，打 asd 再按空白鍵。至少用一個字首並且無錯打完，得 +{A}。無錯打完 10 個完整的字可再充能。",
  "alliteration": "連續兩個打對且字首相同的字，會把兩者中較低的基礎分，用第二個字的倍率再給一次。連續相同時依序給 1、2、3 份，之後每次 4 份。",
  "through the looking glass": "倒著打的字會直接照要打的順序顯示，例如 mint 顯示 tnim，照抄就有 3 倍的倒打獎勵。其他標記照樣有效。",
  "banker": "每次手動領出都多 50%，包含定存的利息。獎勵無條件捨去到 10 的倍數。",
  "book club": "第一次獎勵會提供你最大家族中還沒拿過的單字包。數量相同時，以最近選過的為準。",
  "bookends": "每回合每個家族一次：較長那個字的字母分，乘上你擁有該家族的字數，除以 8，再無條件進位到 10 的倍數。",
  "carbon copy": "第一種新詛咒多給 1 份獎勵，第二種 2 份，之後每種 3 份。每份都用完成那個字的倍率。",
  "carry forward": "超過第一個 reroll 標記的分數會帶到下回合，最多是下回合目標的一半。",
  "chain letter": "無錯打完綁定的兩個字 +40，第三個綁定的字再 +80。",
  "change of pace": "先打 6 個字母以上的字，再打 4 個以下的字，就用第二個字的倍率，再給一次第一個字的基礎分和詛咒獎勵。",
  "clean finish": "每個一般回合一次，無條件進位到 10 的倍數。打錯或挑戰失敗會重新計數。",
  "closing line": "每回合最後 5 秒內，第一個無錯的字得 +{A}。",
  "collector’s edition": "之後拿到的指定家族單字包，每個字都是 Premium。之前選過的同家族單字包，有空欄位的字也會補上。",
  "command line": "打 /、再打單字、再按空白鍵，照那個字自己的強化計分。一開始就能用，每到連擊檢查點再充能。",
  "compound": "獎金池倍率的成長變兩倍，沒有上限。",
  "deep cut": "選最多 8 個字移除，字庫至少要留 {L} 個字。",
  "dividend match": "在連擊 4、8、12… 時打有任何強化的字，再得 +{A}。",
  "dividends": "每到連擊檢查點得 +{0} 分，第一次在 4，接著 8、12，依此類推。",
  "dog-eared": "讓它們獲得「越用越強」：每回合第一次無錯打完，基礎分 +20，整局有效。",
  "double feature": "指定家族的連打中，任一個字是 Premium，成對單字包的獎勵就加倍。",
  "duet": "夥伴以 35 WPM 打有標記的字，他打完的字你到了就拿 90% 分數。每回合你第一個無錯的標記字得 +{A}。完美謄寫那關夥伴不會出現。",
  "early return": "每次手動領出，只要池子裡至少有 {0} 分，就再得 +{1}。利息不算在門檻內。",
  "echo": "每回合第一個打對且含有連續相同字母的字 +2.00×，例如 grass 的 ss、letter 的 tt。",
  "embossed": "回合開始時，每有一個強化過的字 +0.03×。同一個字只算一次。",
  "eraser": "每回合前 3 次打錯都算打對，準確率、連擊和無錯獎勵都保留。",
  "even money": "每個字的字母數都要是偶數。第二個字 +40、第三個 +80、之後每個 +120。數字和符號會中斷連鎖。",
  "familiar faces": "例如字庫有 12 個廚房字，廚房連打就多 120 分。",
  "family album": "連鎖中每換到一個新單字包，依已經有的包數，每包 +30。第二包 +30、第三包 +60，依此類推。",
  "full spectrum": "第 4 到第 8 個家族依序得 +200、+300、+600、+1300、+2600，順序不限。8 個全到共 5,000 分。",
  "family shorthand": "該家族至少要有 8 個字。無錯打完一個字後，可以只打同家族另一個單字包的字首。用過後，要打完一個完整的字才能再用。",
  "first cut": "回合結束時，會失去你第一個交出的錯字。按空白鍵前改正就能保住。字庫永遠至少留 1 個字。",
  "first edition": "每次字庫獎勵都升一級，包含單字包，例如移除 1 個變成移除 2 個。已經最高級的不變。",
  "foreword": "打開 Word bank，展開 Pinned order 就能調整。綁定的字會一起移動，新順序下回合生效。",
  "forks": "打別行的第一個字就能跳過去。每回合第一次無錯跳行得 +{A}。",
  "free hand": "在同一排或同一列，無錯打完 3 個相鄰的字，得到它們總分的一半，無條件捨去到 10 的倍數。每個字每個方向只算一次。每回合第一次無錯繞路得 +{A}。",
  "full circuit": "把 3 個字的字母分、Well Worn 和 Premium 加總後再乘 2。改正過的字也算。",
  "gold edition": "最多 4 個字變成 Premium，每個在乘倍率前 +{L} 基礎分。",
  "gold leaf": "最多 2 個字變成 Premium，每個在乘倍率前 +{L} 基礎分。",
  "gold press": "達到一般目標的兩倍時，回合結束會讓你第一個無錯且有空欄位的字變成 Premium。都不符合就給另一個合適的字。",
  "gold run": "第二個 Premium 字 +50，第三個 +100，之後每個 +150。改正過的字也算。",
  "heavy rotation": "每個字抽取權重 +1。達到 3× 以上，字庫重洗前就可能再次出現。",
  "high score": "指定家族無錯連打時踩到連擊檢查點，會重複給家族基本加分：連擊 4 給 1 次、8 給 2 次、12 給 3 次，依此類推。",
  "homecoming": "每段新的居家連鎖，第一組無錯連打就給獎勵。重新開始一段連鎖就能再拿。",
  "house style": "從連鎖的第二個字開始，踩到檢查點就得到 {0} × 該家族字數 ÷ 16，無條件進位到 10 的倍數。每回合最多 2 次。",
  "interpreter": "完成一次拼字類詛咒後，可以選擇繼續用同樣方式打。每次用對，照畫面上單字的完整長度計分，再加倍率獎勵。",
  "last line": "一般回合鈴響後可以繼續打。第一次失誤，或打完第三個無錯的字就結束。",
  "long exposure": "每個「隱藏」的字都會保留第一個字母。每回合第一次完成隱藏的一組字得 +{A}。",
  "long format": "每回合開始時多 4 秒，但分數從 −{L} 開始（其他獎勵另計）。",
  "longhand": "原本的單字至少 7 個字母，就 +0.25×。",
  "margin marks": "最多 2 個字同時獲得「越用越強」和「複合字」。每回合第一次無錯打完，永久 +20 基礎分，連擊算 2 下。",
  "master copy": "這段連擊的最低基礎分由第一個字決定，包含 Premium 和 Well Worn，之後才乘倍率。",
  "mirror bank": "選字給 Premium、Well Worn、複合字或提高出現率時，另一個字母數相同且有空位的字也會隨機得到同樣的強化。套用前可以先預覽。",
  "mise en place": "再拿一次兩個字的字母分和 Well Worn 獎勵。",
  "momentum": "從第三個字起，每個無錯的字在原本的連擊倍率外再 +{0}×。",
  "search engine": "選字庫裡的一個字，免費加入包含它的新單字。之後每次打對它，就拿到這回合還沒打過、包含它的所有字的基礎分。",
  "color wheel": "不同家族的連鎖依序給 +10、+40、+90、+160、+250、+360、+490。重複家族時，只保留它上次出現之後的部分。要比之前更長的連鎖才給分。",
  "united colors": "回合開始時，計算至少有 4 個字的家族數：5 個 +0.10×、6 個 +0.20×、7 個 +0.40×、8 個 +0.80×。",
  "extra curriculum": "這局每完成過一種你擁有的詛咒 +0.15×。疊加時每種都算，升級版和原版算同一種。「窄視野」只要過關就算完成。",
  "overqualified": "回合結束時，在難度詛咒下完成的字，每完成一次永久 +10 基礎分。一段裡的每個字都算，疊加時每個字只算一次。",
  "index": "第一個有相同字首可配對的打對單字，會拿到其他所有同字首單字的基礎分。縮寫可以用比較有利的字首。每回合一次，單字包也更常出現。",
  "open stacks": "現在就選一個免費的單字包。回合開始時，超過 {1} 個字的部分每個 +0.03×。單字包更常出現，這點不會和「索引」疊加。",
  "overprint": "額外選一個詛咒，它的倍率加成是平常的 3 倍。完成 2 種疊加得 +{1} 基礎分，3 種得 +{3}。",
  "overtime": "每連續 10 個無錯的字 +3 秒，每回合最多 2 次。連擊中斷就重新計數。",
  "pack pair": "家族加分多 50%，每選過一個該家族的單字包再多 50%，最多 +200%。無條件進位到 10 的倍數。",
  "perennial": "每組連打依序 +30、+60、+90、+120，之後每組 +150。中途換家族不會失去進度。",
  "peripheral vision": "可以看到游標前方 {0} 個字母。",
  "pocket edition": "回合開始時，字庫比 {L} 個字每少一個 +0.02×。",
  "print run": "超過一般目標 50% 時，第一個符合條件的無錯單字抽取權重 +1，通常最高 4×。都不符合就給另一個字。",
  "quick reply": "第二個字比較短時，重複給一次家族基本加分和成對單字包的獎勵。",
  "quick study": "進度條從第 4 個字母開始跑，但所有字母都算進速度。每回合第一次成功的「爆發」得 +{A}。",
  "reading list": "讓一個字獲得「指定閱讀」，每回合第一個可用的指定詛咒標記會保留給它。",
  "red pencil": "選最多 4 個字移除，字庫至少要留 {L} 個字。",
  "reprise": "第一個符合條件的加分或加秒獎勵變兩倍。如果先觸發的是橡皮擦，就省下一次；如果是節拍鎖定，時間會變成四分之一速。",
  "rolling return": "先存過一次，再把分數留在獎金池。結算時這些分數會入帳，並把 50% 帶到下回合的池子，無條件捨去到 10 的倍數。",
  "round trip": "拿到 3 個字的字母分和 Well Worn 獎勵。只要相鄰的字不同就行。第 4 個字開始算新的一組。",
  "run-on sentence": "下一回合以同樣的連擊和倍率開始。",
  "rush job": "每回合開始時少 3 秒。前 3 個無錯的字，各自用自己的倍率再給一次基礎分和詛咒獎勵。",
  "safety margin": "「嚴格」打錯時少扣 25% 的分數。每回合第一次完成嚴格得 +{A}。",
  "second draft": "改正錯字並打完那個字，或連擊達到 5，先發生的那個給 +{A}，每回合一次。",
  "second edition": "每關一次：一般回合達到目標的 175% 以上，就再選一個字變成 Premium。",
  "second proof": "用掉二校後，拿一次字庫獎勵，並帶著目前的配置重打同一回合或 Boss。",
  "second wind": "一般回合每達到一個 reroll 標記 +1 秒，一次跨過 2 個就多 2 秒。",
  "shift grace": "「首字大寫」的第一個鍵可以不按 Shift。每回合第一次完成首字大寫得 +{A}。",
  "short count": "連擊 3、6、9… 時各再 +{0}×，持續到連擊中斷。",
  "short form": "記下這局不同的打對短字（4 個字母以下）中，基礎分最高的 6 個。每回合每打對第 3 個短字，就用它的倍率給這 6 個的總分。",
  "signature": "每回合一次：第一個打對且有釘選、Premium 或額外抽取權重的字 +1.00×。",
  "sixth impression": "每 6 個無錯的字得 +{0}。計數跨回合保留，失誤只會暫停，不會歸零。",
  "fifteenth edition": "每第 15 個無錯的字，回合結束時獲得 Premium、Well Worn、複合字或抽取權重其中一種。欄位滿了就給下一個有空位的字。進度會保留。",
  "sketchbook": "重複給一次第一個字的字母分和 Well Worn 獎勵。",
  "soft landing": "打錯後獎金池保留 70%（原本是 40%），無條件捨去到 10 的倍數。",
  "spare change": "3 個字母的字 +10，4 個字母的 +20。只計算字母。",
  "spotlight": "那個字獲得 Premium，抽取權重至少 3×。",
  "steady hand": "每回合第一次連擊達到 4 得 +{0}。",
  "stepping stones": "讓它們獲得「複合字」：每回合第一次無錯打完，連擊算 2 下。",
  "switchback": "先打字母數為奇數的字再打偶數的，或反過來，就重複給一次家族基本加分和成對單字包的獎勵。",
  "syndication": "每個字抽取權重至少 3×，字庫重洗前就可能再次出現。",
  "tempo lock": "速度維持在上下 10 WPM 內 3 秒，時間就變慢至少 3 秒。繼續保持穩定可以延長。",
  "term deposit": "在連擊檢查點按 Enter：第一次 1×、第二次 2×、第三次 3×，依此類推。領出或連擊中斷後重新計數。",
  "vowel guide": "照著畫底線的字母打「只打母音」。每回合第一次完成得 +{A}。",
  "typesetter": "「字母對調」的字照畫面抄就好。每回合第一個打對的得 +{A}。",
};

// 逐句翻譯：字庫升級、難度詛咒、Boss 的敘述（數字照原文帶入）
const FT_SENTENCES = [
  // 教學
  [/^Each correct letter is worth (\d+) ?pts\.$/, "每打對一個字母 $1 分。"],
  [/^(\d+) or more correct words in a row begin increasing your score multiplier\.$/, "連續打對 $1 個字以上，倍率就開始上升。"],
  [/^The streak resets on typo\.$/, "一打錯，連擊就歸零。"],
  // 每日挑戰的插入卡
  [/^Insert (\S+) (before|after) (?:each|every) original (\S+) slot(?:, even if replaced)?\.$/, (m) => `在每個原本是 ${m[3]} 的位置${m[2] === "after" ? "後" : "前"}面插入一個 ${m[1]}，就算那個字已經被換掉也算。`],
  [/^Mimic copies the previous prismatic\.$/, "mimic 會複製前一個密室單字的效果。"],
  // 家族連鎖提示
  [/^((?:\S+ → )+\S+) Match icons in a row for a family bonus\.$/, "$1。連續打圖示相同的字就有家族加分。"],
  [/^Longer chains pay more\.$/, "連越長加越多。"],
  [/^((?:Compound Word|Well Worn|Premium)(?:(?:, | and |, and )(?:Compound Word|Well Worn|Premium))+)\.$/, (m) => "附帶" + m[1].split(/, and |, | and /).map((x) => `「${FT_LOOKUP(x)[0]}」`).join("、") + "。"],
  // 混合單字包：只列出附帶的強化
  [/^Well Worn and Compound Word\.$/, "附帶「越用越強」和「複合字」。"],
  [/^(Well Worn|Compound Word|Premium) on (\S+)(?: with (\d+)× draw)?\.$/, (m) => `${m[2]} 附帶「${FT_LOOKUP(m[1])[0]}」${m[3] ? `，抽取權重 ${m[3]}×` : ""}。`],
  [/^Add (\S+) before every original (\S+) slot\.$/, "在文章裡每個原本是 $2 的位置前面，插入一個 $1。"],
  [/^Add (\S+) after every original (\S+) slot\.$/, "在文章裡每個原本是 $2 的位置後面，插入一個 $1。"],
  [/^\* Best after you’ve finished at least one run\.(?: \*)?$/, "建議至少完整玩完一局再來挑戰。"],
  [/^\*\.$/, ""],
  [/^You’ll keep your discoveries and keycaps\.$/, "已發現的內容和鍵帽會保留。"],
  [/^This run won’t count as a finish\.$/, "但這局不算完成。"],
  [/^(\d+) of your (\d+) bank words belong to (Kitchen|Growing|Outdoors|Home|Studio|Travel|Play|Conversation)\.$/, "你的字庫 $2 個字裡，有 $1 個是$3家族。"],
  [/^(\d+) of your (\d+) bank words belongs to (Kitchen|Growing|Outdoors|Home|Studio|Travel|Play|Conversation)\.$/, "你的字庫 $2 個字裡，有 $1 個是$3家族。"],
  [/^Type (\S+) and (\S+) back to back for a family bonus\.$/, "連續打 $1 和 $2 就有家族加分。"],
  [/^Words you add or move into its family will copy the edits that fit\.$/, "之後加入或移到它家族的字，會複製它放得下的強化。"],
  [/^Then choose up to (\d+) words to move into it\.$/, "接著選最多 $1 個字移過去。"],
  [/^Then choose one word to move into it\.$/, "接著選 1 個字移過去。"],
  [/^Type the underlined pair in the opposite order\.$/, "把畫底線的兩個字母反過來打。"],
  [/^For example, swap ai in trail to type trial\.$/, "例如 trail 的 ai 對調，打 trial。"],
  [/^Each letter you type reveals one more ahead\.$/, "每打一個字母，前方就多露出一個。"],
  [/^Read both words before you start\.$/, "開始前先看完兩個字。"],
  [/^Your first letter hides the pair\.$/, "一打第一個字母，兩個字就會隱藏。"],
  [/^Type them from memory\.$/, "憑記憶打出來。"],
  [/^Start with the last letter\.$/, "從最後一個字母開始。"],
  [/^For light, type thgil\.$/, "例如 light 打 thgil。"],
  [/^Type the vowels in order\.$/, "照順序打母音。"],
  [/^For cloud, type ou\.$/, "例如 cloud 打 ou。"],
  [/^If there are no vowels, type the y letters\.$/, "沒有母音就打 y。"],
  [/^Two letters side by side turn into punctuation\.$/, "相鄰的兩個字母會變成標點符號。"],
  [/^Type the whole word, including both marks\.$/, "整個字照打，包含兩個符號。"],
  [/^Type the word from left to right\.$/, "從左到右打。"],
  [/^Each correct letter turns upright\.$/, "打對的字母會轉正。"],
  [/^Two letters side by side turn into digits\.$/, "相鄰的兩個字母會變成數字。"],
  [/^Type the whole word, including both digits\.$/, "整個字照打，包含兩個數字。"],
  [/^Type the pair in one quick burst\.$/, "一口氣快速打完兩個字。"],
  [/^The timer measures from the first letter to the last, including the Space between words\.$/, "從第一個字母計時到最後一個，包含中間的空白鍵。"],
  [/^With Quick Study, the bar waits for your fourth letter\.$/, "有「快速上手」時，進度條會等到第 4 個字母才開始。"],
  [/^Finish the pair before the bar reaches the end\.$/, "在進度條跑完前打完兩個字。"],
  [/^A typo inside the red brackets costs that word’s value immediately\.$/, "在紅框內打錯，會立刻扣掉那個字的分數。"],
  [/^Finish both words correctly to earn the bonus\.$/, "兩個字都打對才有獎勵。"],
  [/^Standard rules\.$/, "標準規則。"],
  [/^(?:Start with no rerolls|No starting rerolls)\.$/, "一開始沒有 reroll。"],
  [/^(?:Boss targets are 12% higher|\+12% boss targets)\.$/, "Boss 目標分多 12%。"],
  [/^Two choices per offer\.$/, "每次獎勵只有 2 個選項。"],
  [/^(?:Mods can overlap naturally|Mods can overlap)\.$/, "難度詛咒會自然疊加。"],
  [/^Start with (\d+) words from (\d+) families and (\d+) rerolls\.$/, "從 $2 個家族的 $1 個字和 $3 次 reroll 開始。"],
  [/^Start with (\d+) words from (\d+) families\.$/, "從 $2 個家族的 $1 個字開始。"],
  [/^Get 4 rerolls after each of the first 2 bosses\.$/, "前 2 個 Boss 打完後，各得 4 次 reroll。"],
  [/^Reroll targets are 10% higher\.$/, "reroll 所需的分數高 10%。"],
  [/^Start with 2 random prismatics\.$/, "一開始有 2 個隨機密室單字。"],
  [/^Refresh the shop for free once per visit\.$/, "每次進密室可以免費換一次貨。"],
  [/^From level 2 onward, most challenges affect only marked words\.$/, "第 2 關起，大部分詛咒只影響有標記的字。"],
  [/^Misses break your streak\.$/, "失誤會中斷連擊。"],
  // 每日挑戰的替換卡
  [/^Replace every (\S+) with (\S+)\.$/, "把文章裡的 $1 全部換成 $2。"],
  // 密室店主的對話
  [/^Remember me\? You outran me\.$/, "還記得我嗎？你跑贏了我。"],
  [/^Now you’re in my shop\.$/, "現在你來到我的店了。"],
  [/^Your first word is free\.$/, "第一個字免費。"],
  [/^The next costs 2 rerolls, then 3, and so on\.$/, "下一個要 2 次 reroll，再下一個 3 次，依此類推。"],
  [/^Come back once per level by clearing a regular round with (\d+)% accuracy or better\.$/, "每關可以再來一次，條件是一般回合以 $1% 以上的準確率過關。"],
  [/^Back so soon\? I’ll trade you a word for rerolls\.$/, "這麼快又來啦？拿 reroll 來跟我換單字吧。"],
  [/^I kept your first word safe\.$/, "你的第一個字我幫你留著。"],
  [/^Still free\.$/, "還是免費。"],
  [/^Remove (one word|up to \d+ words) from your bank for this run\.$/, "從字庫移除$1，效果持續到這場遊戲結束。"],
  [/^Remove (one word|up to \d+ words) for this run\.$/, "移除$1，效果持續到這場遊戲結束。"],
  [/^Keep at least (\d+) words? in your bank\.$/, "字庫至少要留 $1 個字。"],
  [/^Choose (one pack family|up to \d+ pack families)\.$/, "選$1。"],
  [/^Double the draw weight of current and future words in each family\.$/, "選到的家族，現在和之後的字抽取權重都變兩倍。"],
  [/^Once per family\.$/, "每個家族只能選一次。"],
  [/^Uses no edit slots\.$/, "不佔強化欄位。"],
  [/^Draw words from (one pack family|up to \d+ pack families) twice as often\.$/, "$1的字出現率變兩倍。"],
  [/^Give (one word|up to \d+ words) \+(\d+)× draw weight\.$/, "$1的抽取權重 +$2×。"],
  [/^At 3× or higher, a word can repeat before the bank cycles\.$/, "達到 3× 以上，字庫輪完一遍前就可能再次出現。"],
  [/^Choose (one word|up to \d+ words) to draw more often\.$/, "選$1，讓它更常出現。"],
  [/^Move (one word|up to \d+ words) into a family you choose\.$/, "把$1移到你選的家族。"],
  [/^Each move uses one edit slot\.$/, "每次移動會用掉 1 個強化欄位。"],
  [/^Returning a word to its original family frees the slot\.$/, "換回原本的家族會空出欄位。"],
  [/^Move (one word|up to \d+ words) into a different family\.$/, "把$1移到別的家族。"],
  [/^Give (one word|up to \d+ words) \+(\d+) base points before multipliers\.$/, "$1在乘倍率前 +$2 基礎分。"],
  [/^Corrected words and shortcuts earn the full bonus\.$/, "改正過的字和縮寫也拿得到全額。"],
  [/^Add (\d+) base points to (one word|up to \d+ words)\.$/, "$2 +$1 基礎分。"],
  [/^Choose (one word|up to \d+ words)\.$/, "選$1。"],
  [/^Each one gains (\d+) permanent base points the first time you type it cleanly each round\.$/, "每回合第一次無錯打完，基礎分永久 +$1。"],
  [/^Choose (one word|up to \d+ words) to gain (\d+) base points per round with a clean copy\.$/, "選$1，每回合無錯打完就 +$2 基礎分。"],
  [/^The first time you type each one cleanly per round, it adds 2 to your streak\.$/, "每回合第一次無錯打完，連擊算 2 下。"],
  [/^Choose (one word|up to \d+ words) to count twice toward your streak once per round\.$/, "選$1，每回合一次，連擊算 2 下。"],
  [/^Pin (one word|up to \d+ words) to the start of every round\.$/, "把$1固定在每回合開頭。"],
  [/^New pins follow existing ones in the order you pick them\.$/, "新釘的字會依你選的順序，排在原本釘選的字後面。"],
  [/^(\d+) of (\d+) slots open\.$/, "釘選欄位還剩 $1 格（共 $2 格）。"],
  [/^Link (a pair|up to \d+ pairs)\.$/, "綁定$1。"],
  [/^Pick the first word, then the word that follows it\.$/, "先選第一個字，再選接在後面的字。"],
  [/^Extend a chain to 3 words\.$/, "一串最多可以延長到 3 個字。"],
  [/^Link (a pair|up to \d+ pairs) so the words always appear together in order\.$/, "綁定$1，讓它們永遠照順序連在一起出現。"],
  [/^Choose a shorter spelling of at least three letters for full word value\.$/, "選一個至少 3 個字母的短拼法，照樣拿完整的單字分數。"],
  [/^Letter patterns can match either spelling\.$/, "看字母規律的獎勵，兩種拼法擇一符合就算。"],
  [/^Typing bonuses count only the letters you type\.$/, "依打字量給的獎勵，只算你實際打的字母。"],
  [/^Give a word a shorter spelling for full points\.$/, "幫一個字設短拼法，照樣拿滿分。"],
  [/^Choose a word for the first available (.+?) mark each round\.$/, "選一個字，每回合第一個可用的「$1」標記給它。"],
  [/^Pinned and linked words keep their places\.$/, "釘選和綁定的字位置不變。"],
  [/^Choose which word gets the first (.+?) mark each round\.$/, "選哪個字拿到每回合第一個「$1」標記。"],
  [/^Choose a word, then a second word with room for its edits\.$/, "先選一個字，再選另一個有空欄位的字。"],
  [/^Copy the edits that fit and keep the stronger value of each\.$/, "複製放得下的強化，每種都取較強的。"],
  [/^Copy one word’s edits to another word with room for them\.$/, "把一個字的強化複製到另一個有空欄位的字。"],
  [/^Add (\d+) words and double this family’s draw weight\.$/, "加入 $1 個字，並讓這個家族的抽取權重變兩倍。"],
  [/^All Premium\.$/, "全部都是 Premium。"],
  [/^Three linked words\.$/, "其中 3 個字已綁定。"],
  [/^Add (\d+) words with a linked pair\.$/, "加入 $1 個字，其中兩個已綁定。"],
  [/^Add (\d+) words, including (\d+) Premium\.$/, "加入 $1 個字，其中 $2 個是 Premium。"],
  [/^Add (\d+) Premium words\.$/, "加入 $1 個 Premium 字。"],
  [/^Add (\d+) words\.$/, "加入 $1 個字。"],
  [/^Add (\d+) (Kitchen|Growing|Outdoors|Home|Studio|Travel|Play|Conversation) words\.$/, "加入 $1 個$2家族的字。"],
  [/^Draw (\S+) more often\.$/, "$1 會更常出現。"],
  [/^Every current and future (Kitchen|Growing|Outdoors|Home|Studio|Travel|Play|Conversation) word gets double draw weight\.$/, "$1家族現在和之後的字，抽取權重都變兩倍。"],
  [/^(\d+) Premium words? earns? \+(\d+) base points\.$/, "$1 個 Premium 字各 +$2 基礎分。"],
  [/^(\S+(?: → \S+)+) draw together\.$/, "$1 會連在一起出現。"],
  [/^(\S+) has (\d+)× draw weight\.$/, "$1 的抽取權重是 $2×。"],
  [/^Also boosts draw weight\.$/, "同時提高抽取權重。"],
  [/^Also boosts draw weight and adds Premium\.$/, "同時提高抽取權重並加上 Premium。"],
  [/^(?:The word|The recipient) gets \+(\d+) draw weight\.$/, "那個字的抽取權重 +$1。"],
  [/^(?:The word|The recipient) gets \+(\d+) draw weight and Premium\.$/, "那個字的抽取權重 +$1，並變成 Premium。"],
  [/^Swap the two underlined letters\.$/, "把畫底線的兩個字母對調。"],
  [/^Capitalize the first letter\.$/, "第一個字母大寫。"],
  [/^See (\d+) letters ahead\.$/, "只看得到前方 $1 個字母。"],
  [/^Memorize both words before you start typing\.$/, "開始打之前，先記住兩個字。"],
  [/^Type the marked word backwards\.$/, "把有標記的字倒著打。"],
  [/^Type only the vowels in order\.$/, "只照順序打母音。"],
  [/^Copy the word with two punctuation marks mixed in\.$/, "單字混入兩個標點符號，要照著打。"],
  [/^Read the flipped letters from left to right\.$/, "字母上下顛倒，從左到右讀。"],
  [/^Copy the word with two digits mixed in\.$/, "單字混入兩個數字，要照著打。"],
  [/^Type both words faster than your usual pace\.$/, "兩個字都要打得比平常快。"],
  [/^A typo costs what the word would have scored\.$/, "打錯會扣掉那個字原本的分數。"],
  [/^Start with a capital letter, then use lowercase\.$/, "第一個字母大寫，後面用小寫。"],
  [/^Each correct marked word earns \+(\d+) base\.$/, "每打對一個有標記的字 +$1 基礎分。"],
  [/^\+(\d+) base for finishing both words at the required pace\.$/, "以要求的速度打完兩個字，+$1 基礎分。"],
  [/^\+(\d+) base for finishing both words correctly\.$/, "兩個字都打對，+$1 基礎分。"],
  [/^\+(\d+) base for recalling both words correctly\.$/, "兩個字都記對，+$1 基礎分。"],
  [/^Words score as usual through the smaller window\.$/, "視野變小，但計分照常。"],
  [/^Words score as usual\.$/, "計分照常。"],
  [/^All Hidden words appear in full before you start them\.$/, "「隱藏」的字在你開始打之前會完整顯示。"],
  [/^Reach the target before the pink cursor catches you\.$/, "在粉紅游標追上之前達到目標分。"],
  [/^I start six letters behind at (\d+) WPM\.$/, "它從你後方 6 個字母開始，以 $1 WPM 追趕。"],
  [/^Each word you skip or submit with a mistake moves me 2 letters closer\.$/, "每跳過一個字或交出錯字，它就靠近 2 個字母。"],
  [/^Typos look correct\.$/, "打錯看起來也像打對。"],
  [/^Your streak and accuracy are hidden too\.$/, "連擊和準確率也會隱藏。"],
  [/^Mistakes still count\.$/, "錯誤還是會算。"],
  [/^If you spot one, you can fix it with Backspace\.$/, "自己發現的話，可以用 Backspace 改正。"],
  [/^The target is 25% higher\.$/, "目標分多 25%。"],
  [/^The clock stays the same\.$/, "時間不變。"],
  [/^The target above already includes the increase\.$/, "上方顯示的目標已經加上去了。"],
  [/^Words and bonuses score as usual\.$/, "單字和獎勵照常計分。"],
  [/^A typo resets your score to 0, or to the checkpoint if you’ve reached it\.$/, "一打錯分數就歸零，過了檢查點則掉回檢查點。"],
  [/^Reach ([\d,]+) points to lock them in\.$/, "達到 $1 分就會鎖定。"],
  [/^Fixing a typo won’t undo the reset\.$/, "改正錯字也救不回來。"],
  [/^A typo also empties your pot\.$/, "打錯也會清空獎金池。"],
  [/^Half the words disappear every second\.$/, "每秒有一半的字消失。"],
  [/^Type from memory or wait for them to return\.$/, "可以憑記憶打，或等它們出現。"],
  [/^You see the whole passage for one second\.$/, "一開始有一秒能看到全文。"],
  [/^Then every other word disappears\.$/, "接著每隔一個字會消失。"],
  [/^When those words return, the rest disappear\.$/, "它們回來時，換另一半消失。"],
  [/^A word can’t score past the next mark on the bar\.$/, "單一個字的得分不能超過進度條的下一個標記。"],
  [/^Extra points are lost\.$/, "多的分數會浪費。"],
  [/^If you’re 20 points from a mark, a 500-point word earns just 20\.$/, "例如離標記差 20 分，打出 500 分的字也只拿 20。"],
  [/^After the third mark, you get the full score again\.$/, "過了第三個標記就恢復正常。"],
  [/^Dim words still build your streak, but their letters score 0\.$/, "暗的字會累積連擊，但字母分數算 0。"],
  [/^Every fourth word starting with the first is dim\.$/, "從第一個字開始，每 4 個字有 1 個是暗的。"],
  [/^Premium and Well Worn add nothing to it\.$/, "Premium 和 Well Worn 對它沒用。"],
  [/^Family and augment bonuses still count\.$/, "家族和 augment 的獎勵照算。"],
  [/^More words have mods\.$/, "更多字有難度詛咒。"],
  [/^If you see several icons on a word, follow all of them\.$/, "一個字有好幾個圖示時，全部都要照做。"],
  [/^Up to (\d+) mods can apply at once\.$/, "最多同時有 $1 種。"],
  [/^For example, with Reverse and Title Case, type “star” as “Rats”\.$/, "例如倒著打加首字大寫，star 要打成 Rats。"],
  [/^Double the time, double the target\.$/, "時間和目標分都變兩倍。"],
  [/^Keep scoring after you win\.$/, "達標後還能繼續得分。"],
  [/^As soon as you reach the target, you’ve won\.$/, "一達標就算贏。"],
  [/^The round keeps going until time runs out, even if your score drops\.$/, "就算分數下降，回合也會打到時間結束。"],
  [/^Reach the target before Pace Caret catches you\.$/, "在追逐游標追上之前達到目標分。"],
  [/^Watch for words and mods that gave you trouble\.$/, "小心之前讓你卡關的字和詛咒。"],
];

const FT_QTY = (x) => {
  if (x === "one word") return "1 個字";
  if (x === "one pack family") return "1 個家族";
  if (x === "a pair") return "一組字";
  const m = x.match(/^up to (\d+) (words|pack families|pairs)$/);
  if (m) return `最多 ${m[1]} ${{ words: "個字", "pack families": "個家族", pairs: "組字" }[m[2]]}`;
  const d = Object.hasOwn(FT_DICT, x.toLowerCase()) && /^[A-Z]/.test(x) ? FT_DICT[x.toLowerCase()][0].replace(/家族$/, "") : null;
  return d || x;
};

// 回傳完整譯文；有任何一句對不上就回傳 null，讓面板改顯示原文
const FT_TRANSLATE = (name, desc, details) => {
  const text = (desc || "").replace(/'/g, "’").replace(/\s+([.,])/g, "$1").trim();
  if (!text) return null;
  if (FT_IS_CARD(name)) return FT_CARD(text);
  // 嫁接提示會夾在句子中間，先抽出來，最後再補上
  const graft = text.match(/⑂ (\d+) words? · from ([a-z]+)/);
  if (graft) {
    const rest = FT_TRANSLATE(name, text.replace(/\s*⑂ \d+ words? · from [a-z]+/g, " ").replace(/\s+/g, " "), details);
    return rest && `${rest}\n嫁接：其中 ${graft[1]} 個字會複製 ${graft[2]} 的強化。`;
  }
  const k = FT_NORM(name);
  if (details && Object.hasOwn(FT_DETAIL, k)) {
    const nums = text.match(/\d[\d,.]*\d|\d/g) || [];
    const plus = text.match(/\+(\d[\d,]*)(?![\d.,]*×)/)?.[1];
    let ok = true;
    const zh = FT_DETAIL[k].replace(/\{(\w)\}/g, (_, t) => {
      const v = t === "A" ? plus : t === "L" ? nums.at(-1) : nums[+t];
      if (v === undefined) ok = false;
      return v;
    });
    return ok ? zh : null;
  }
  const done = [];
  for (const part of text.replace(/([a-z])\.(?=\d)/g, "$1. ").split(/(?<=\.)\s+/)) {
    const line = /\.$/.test(part) ? part : part + ".";
    const hit = FT_SENTENCES.find(([re]) => re.test(line));
    if (!hit) return null;
    const m = line.match(hit[0]);
    done.push(typeof hit[1] === "function" ? hit[1](m) : hit[1].replace(/\$(\d)/g, (_, i) => FT_QTY(m[+i])));
  }
  return [...new Set(done)].join("").replace(/([\u4e00-\u9fff])(\d)/g, "$1 $2");
};

// 滑過單字卡的提示（例如「whisker +70 base」）：由多個小片段組成，逐段翻譯
const FT_CARD_PARTS = [
  [/^(\d+)× draw weight/, "抽取權重 $1×"], [/^(\d+)× draw/, "抽取權重 $1×"], [/^(\d+)\/(\d+) edits/, "強化欄位用了 $1／$2 格"],
  [/^Frequency (\d+)× draw weight/, "抽取權重 $1×"], [/^(?:·\s*)?(\d+)× word weight doubled by (\w+)/, "（單字本身 $1×，$2家族再加倍）"],
  [/^(?:·\s*)?repeats enabled/, "重洗前可再次出現"],
  [/^Premium(?: ·)? \+(\d+) base points/, "Premium：+$1 基礎分"],
  [/^Well Worn(?: ·)? \+(\d+) base so far, grows by (\d+) on the first clean full copy each round/, "越用越強：目前 +$1，每回合第一次無錯打完再 +$2"],
  [/^Well Worn(?: ·)? \+(\d+) base, grows by (\d+) each round/, "越用越強：目前 +$1，每回合再 +$2"],
  [/^Compound Word(?: ·)? first clean copy each round adds (\d+) to your streak/i, "複合字：每回合第一次無錯打完，連擊算 $1 下"],
  [/^(?:Pin opener )?Pinned opener (\d+) of (\d+)/, "釘選開場字：第 $1 個（最多 $2 個）"],
  [/^Linked words ((?:\S+ → )+\S+)/, "綁定單字：$1"],
  [/^(?:Change family )?Family suit(?: ·)? (\w+)/, "家族：$1"],
  [/^Assigned Reading First available (.+?) slot each round/, "指定閱讀：每回合第一個「$1」標記"],
  [/^(?:Shortcut )?Type (\S+) for the full value of (\S+?)\./, "縮寫：打 $1 就拿 $2 的完整分數"],
  [/^On apply/, "套用後："], [/^Shortcut/, "縮寫："],
  [/^A shorter spelling for full word points\./, "用較短的拼法拿完整分數"],
  [/^Letter patterns can match either spelling\./, "看字母規律的獎勵，兩種拼法擇一符合就算"],
  [/^Typing bonuses count only the letters you type\./, "依打字量給的獎勵，只算實際打的字母"],
  [/^(\d+) typos?/, "打錯 $1 次"], [/^(?:·\s*)?(\d+) shown/, "這局出現 $1 次"]
];
const FT_IS_CARD = (name) => /^\S+ (?:\+[\d,]+ base|\$[\d,]+ base price)$/i.test(name || "");
const FT_CARD = (desc) => {
  let t = (desc || "").replace(/'/g, "’").replace(/\s+/g, " ").trim();
  const out = [];
  while (t) {
    t = t.replace(/^·\s*/, "");
    const hit = FT_CARD_PARTS.find(([re]) => re.test(t));
    if (!hit) return null;
    const m = t.match(hit[0]);
    out.push(hit[1].replace(/\$(\d)/g, (_, i) => FT_QTY(m[+i])));
    t = t.slice(m[0].length).trim();
  }
  return out.join("\n") || null;
};

// ---------- 徽章（成就） ----------
const FT_BADGE = {
  "first draft": ["初稿", "打贏第一個 Boss。"],
  "over target i": ["超標 I", "一般回合拿到目標的 1.5 倍分數。"],
  "over target ii": ["超標 II", "一般回合拿到目標的 4 倍分數。"],
  "over target iii": ["超標 III", "一般回合拿到目標的 25 倍分數。"],
  "family reunion": ["家族團聚", "同一回合裡連打 10 個同家族的字，相鄰的兩個字不能一樣。"],
  "heavy type": ["重磅字", "單一個字拿到 10,000 分。"],
  "final copy": ["定稿", "六關全破。"],
  "pass on edits": ["免修改", "每次強化單字都跳過，而且破關。"],
  "factory stock": ["原廠出貨", "起始字庫完全沒動過（包括單字的屬性），而且破關。"],
  "one take": ["一次到位", "一條命都沒掉就破關。"],
  "minimalist": ["極簡主義", "進入第 5 關時，字庫只有 16 個字以下。"],
  "hoarder": ["囤積狂", "字庫增加到 60 個字。"],
  "monoculture": ["單一栽培", "字庫裡有 75% 是同一個家族。"],
  "world traveler": ["環遊世界", "同一回合裡，八個家族的字都得過分。"],
  "one hit wonder": ["一字成名", "過關的那回合，有 75% 的分數來自同一個字。"],
  "chain reaction": ["連鎖反應", "連續打出 15 個同家族的字。"],
  "self-made": ["白手起家", "沒選過稀有或傳說級的 augment，就打贏第 4 關。"],
  "window shopping": ["只看不買", "一次 reroll 都沒用過（密室裡也算），就打到最終 Boss「再戰」。"],
  "full house": ["滿堂彩", "擁有 5 個不同的彩色（密室）單字。"],
  "bad influence": ["帶壞大家", "把 Ivy 擴散到字庫裡的每個字。"],
  "uncut": ["一刀未剪", "沒移除過任何單字就破關。"],
  "the chosen one": ["天選之字", "破關時，有一個起始單字整場累積拿到 100,000 分。"],
  "calculated": ["精打細算", "一般回合剛好達標，或只超過 9 分以內。"],
  "close enough": ["差一點點", "一般回合只差 10 分以內沒過。"],
  "financial responsibility": ["理財有方", "Jackpot 抽中最大獎。"],
  "i meant to do that": ["我是故意的", "連續 5 個字都打錯再改正，而且那回合有過關。"],
  "fastest fingers in the west": ["西部最快的手", "追逐游標還沒追到第一個字母，就打贏牠。"],
  "absolutely necessary": ["絕對必要", "靠「藏頭」或「家族速記」，用一個字首就讓單字得分。"],
  "what are the odds?": ["這機率？", "一次選牌出現三個傳說級 augment。"]
};
// 還沒拿到的隱藏徽章只翻遊戲給的提示，不爆雷
const FT_BADGE_HINT = {
  "right on the money": "分毫不差。",
  "that last letter might have helped": "要是有打到最後那個字母就好了。",
  "a very sensible investment": "非常明智的投資。",
  "put backspace to work. then finish strong": "讓 Backspace 忙起來，然後漂亮收尾。",
  "leave the caret on the starting line": "把游標留在起跑線上。",
  "how much can a legendary do with one letter": "傳說級的牌，光靠一個字母能做到什麼程度？",
  "three flashes of gold": "三道金光。"
};
const FT_HINT = (t) => FT_BADGE_HINT[t.toLowerCase().replace(/[“”"]/g, "").replace(/[.?!]+$/, "").trim()];

// ---------- 打字時的規則小提示：固定範例，不會顯示當下那個字的答案 ----------
const FT_RULE = {
  "vowels only": "只打母音：cloud → ou",
  "reverse": "倒著打：flow → wolf",
  "transpose": "畫底線的兩個字母對調：trail → trial；打縮寫也要對調：con → cno",
  "title case": "第一個字母大寫：flow → Flow",
  "number row": "照畫面打，數字也要打",
  "punctuation": "照畫面打，符號也要打",
  "upside down": "字母顛倒而已，左到右照打",
  "hidden": "先背起來，開始打就消失",
  "narrow view": "一次只露出幾個字母，慢慢打",
  "burst": "這兩個字要打得比平常快",
  "strict": "打錯會扣分，慢慢來"
};

// ---------- 2026-12-30 改版（Signs by Cobb）----------
{
  const swap = [["每回合", "每天"], ["跨回合", "跨天"], ["下一回合", "隔天"], ["下回合", "隔天"], ["一般回合", "一般日"], ["同一回合", "同一天"], ["這回合", "當天"], ["那回合", "當天"], ["回合結束", "當天結束"], ["回合開始", "當天開始"],
    ["過一回合", "過一天"], ["回合", "天"], ["密室單字", "活墨字"], ["密室商店", "夜市"], ["密室", "夜市"], ["家族", "行業"], ["字庫", "型錄"], ["廚房字", "餐館字"]];
  const fix = (t) => typeof t === "string" ? swap.reduce((s, [a, b]) => s.replaceAll(a, b), t) : t;
  for (const table of [FT_DICT, FT_ROOM, FT_DETAIL, FT_BADGE, FT_BADGE_HINT]) for (const k in table) table[k] = Array.isArray(table[k]) ? table[k].map(fix) : fix(table[k]);
  for (const s of [...FT_SENTENCES, ...FT_CARD_PARTS]) { const f = s[1]; s[1] = typeof f === "function" ? (m) => fix(f(m)) : fix(f); }
  for (const list of [FT_BANK, FT_PICK]) for (const s of list) s[1] = fix(s[1]);
  // 改名的 augment 與強化：[新名稱, 舊名稱, 新的中文名]
  for (const [now, old, zh] of [
    ["ink bleed", "contagion", "暈墨（原：傳染）"], ["mirror type", "through the looking glass", "鏡像字"], ["house catalogue", "book club", "自家型錄"], ["fine print", "change of pace", "小字附註（原：變換節奏）"],
    ["industry album", "family album", "行業相簿"], ["industry shorthand", "family shorthand", "行業速記"], ["mirror stock", "mirror bank", "鏡像庫存"], ["extra shift", "second wind", "加班時段（原：第二口氣）"],
    ["blotter", "soft landing", "吸墨紙"], ["change industry", "change family", "換行業"], ["industry frequency", "family frequency", "行業出現率"], ["industry bonus", "family bonus", "行業連鎖加分"], ["premium stock", "make premium", "Premium（◆）"],
    ["advertise", "raise frequency", "打廣告（提高出現率）"], ["priority order", "pin opener", "優先訂單（固定開場）"], ["product line", "word pack", "產品線（單字包）"], ["first reroll mark", "first reroll mark"], ["regular day", "regular round", "一般日"], ["base price", "base points", "基本價"],
    ["catalogue", "word bank", "型錄（字庫）"]
  ]) if (FT_DICT[old]) { FT_DICT[now] = [zh || FT_DICT[old][0], FT_DICT[old][1]]; if (FT_DETAIL[old]) FT_DETAIL[now] = FT_DETAIL[old]; }
}
Object.assign(FT_DICT, {
  "diners": ["餐館", "原本的廚房（Kitchen）行業。"], "transit": ["交通", "原本的旅行（Travel）行業。"], "growers": ["種植", "原本的 Growing 行業。"], "parks": ["公園", "原本的戶外（Outdoors）行業。"],
  "arts": ["藝術", "原本的工作室（Studio）行業。"], "home goods": ["居家用品", "原本的居家（Home）行業。"], "games": ["遊戲", "原本的 Play 行業。"], "telegraph": ["電報", "原本的對話（Conversation）行業。"],
  "industry": ["行業", "單字的分類（以前叫家族）。連續打同行業的字有額外收入。"],
  "one machine per night": ["每晚只能選一台機器", "先選機器，再從 3 個強化裡挑 1 個。選了就不能換機器。"],
  "pick one": ["三選一", ""],
  "edit words": ["編輯單字", "加入新字、移除字、縮短字。想讓好字更常出現，就選這台來移除。"],
  "arrange words": ["排列單字", "固定開場、綁在一起、提高出現率。"],
  "boost words": ["強化單字", "加價錢、加倍率、加連擊。最直接的賺錢選擇。"],
  "inkwell": ["墨水瓶", "選一個字，當天第一次無錯打完，之後的字都 +0.20×。越早出現越賺。"],
  "boldface": ["粗體", "這個字打對時 +1.50×。"],
  "imprint": ["壓印", "讓一個普通字擁有活墨字的效果，每天一次。"],
  "living ink": ["活墨字", "有特殊效果的彩色字（以前叫密室單字／Prismatic）。"],
  "starter": ["酵頭", "無錯打完，讓另一個餐館字基本價 +10。"], "rooted": ["生根", "每天一次傳給下一個字，每個根 +30。"], "inked": ["染墨", "無錯打兩次，當天結束時把 Premium 傳出去。"],
  "free trial": ["免費試用", "Boss：打第一個字後，紅墨會開始追你，碰到就輸。要在被追上前達標。"],
  "no proofs": ["不給校稿", "Boss：打錯看起來也像打對，統計數字也會藏起來。放慢、看準再打。"],
  "quality control": ["品質管制", "Boss：打錯字，銷售額會歸零重來（檢查點保住的除外）。寧可慢，不要錯。"],
  "capped invoices": ["發票上限", "Boss：每個字能賺的錢有上限，超過的會浪費。普通字先打，高價字留到後面。"],
  "custom orders": ["客製訂單", "Boss：一個字可能同時有 2～3 種詛咒，全部都要照做。"],
  "model 9000": ["9000 型", "最終 Boss：追逐戰，還會挑你最常打錯的字和詛咒。"],
  "contract lost": ["合約丟了（這場結束）", ""], "contract won": ["保住合約（破關！）", ""], "contract kept": ["保住合約（破關！）", ""],
  "leave this run?": ["要離開這場嗎？", "已發現的東西和郵票（Stamps）會留著，但這場不算完成。"],
  "welcome back!": ["歡迎回來！", "遊戲換了新外觀和新故事。"],
  "how to play": ["怎麼玩", "鐘響前達到目標銷售額，按下第一個字母才開始計時。\nSpace：送出這個字，漏打的字母算錯\nBackspace：改錯字，或回到上一個字\nEsc：暫停｜B：看型錄（選強化時或暫停中）\n每打對一個字母都有錢。每三天有一位訪客（Boss），贏 6 次就破關。"],
  "strict": ["嚴格", "打錯會扣掉那個字的全部價值。慢慢來。"]
});
Object.assign(FT_ROOM, {
  "bloom": ["綻放", "每天一次，bloom 所屬行業的每個字基本價 +100，整場累積。"],
  "sourdough": ["酸種麵團", "隨機讓一個餐館字基本價 +100。"],
  "infinity": ["無限", "基本價從 100 開始，每打一次就翻倍，最多帶 3,200 到隔天。"],
  "shelter": ["避難所", "接下來 6 個字，共有 3 次打錯不斷連擊的機會。"],
  "cocoon": ["繭", "先收走一個字，下一區會帶著最多 3 個強化回來。"],
  "hourglass": ["沙漏", "每過一天存 2 秒，過訪客存 4 秒，最多 6 秒。打出它就加到時間上。"]
});
Object.assign(FT_BADGE, {
  "industry insider": ["行業老手", "同一天連打 10 個同行業的字，相鄰的兩個字不能一樣。"],
  "final copy": ["定稿", "贏過全部 6 位訪客。"],
  "window shopping": ["只看不買", "一次 reroll 都沒用過，就打到最終 Boss。"],
  "fastest fingers in the west": ["西部最快的手", "自動排字機還沒追到第一個字母，就打贏它。"]
});
const FT_WORDS = (x) => /^(?:one word|a word|one)$/.test(x) ? "1 個字" : `最多 ${x.match(/\d+/)?.[0]} 個字`;
FT_SENTENCES.unshift(
  [/^Raise the base price of (one|up to \d+) words? by \$(\d+)\.$/, (m) => `${FT_WORDS(m[1])}的基本價 +${m[2]}。`],
  [/^Choose (one word|up to \d+ words)\.$/, (m) => `選${FT_WORDS(m[1])}。`],
  [/^The first clean copy each day adds \$(\d+) to its price\.$/, "每天第一次無錯打完，價錢就永久 +$1。"],
  [/^Choose (one word|up to \d+ words) to count twice toward your streak once per day\.$/, (m) => `選${FT_WORDS(m[1])}，每天一次，連擊算 2 下。`],
  [/^Its first clean copy adds \+([\d.]+)× mult to later words that day\.$/, "每天第一次無錯打完，當天之後的字都 +$1×。"],
  [/^Give an ordinary word a Living Ink effect once per day\.$/, "讓一個普通字每天發動一次活墨字的效果。"],
  [/^Retry this day after your upgrade\.$/, "選完強化後，重新挑戰這一天。"],
  [/^You finished \$([\d,]+) below target\.$/, "離目標還差 $$1。"], [/^No lives left\.$/, "沒有命了。"],
  [/^Start with (\d+) words from (\d+) industries and (\d+) rerolls\.$/, "從 $2 個行業的 $1 個字和 $3 次 reroll 開始。"],
  [/^Standard rules\.$/, "標準規則。"]
);
// 還沒解鎖的活墨字提示、Boss 名稱的中文
const FT_VISIT = (n) => FT_LOOKUP(n)?.[0] || n;

// ---------- 2.0.1：補齊翻譯 ----------
Object.assign(FT_DICT, {
  "settings": ["設定", ""],
  "rent day": ["繳租日", "Boss：目標提高 25%，時間不變。沒有特殊規則，純拼火力。"],
  "discontinue a word": ["停產（移除單字）", "從型錄拿掉不想打的字，好字就會更常出現。"],
  "prune · free removal": ["修剪：免費移除", "prune 的效果，移除後照樣能拿正常的強化。"],
  "prune · free removals": ["修剪：免費移除", "prune 的效果，移除後照樣能拿正常的強化。"]
});
FT_CARD_PARTS.unshift(
  [/^Well Worn(?: ·)? \+(\d+) base so far, grows by (\d+) on the first clean full copy each day/, "越用越強：目前 +$1，每天第一次無錯打完再 +$2"],
  [/^Compound Word(?: ·)? first clean copy each day adds (\d+) to your streak/i, "複合字：每天第一次無錯打完，連擊算 $1 下"],
  [/^Priority order Pinned opener (\d+) of (\d+)/, "優先訂單：固定第 $1 個出現（最多 $2 個）"],
  [/^(?:Change industry )?Industry · (Home goods|\w+)/, "行業：$1"],
  [/^Remove from the catalogue/, "從型錄移除"],
  [/^Boldface(?: ·)? \+([\d.]+)× mult(?: on correct copies| on this word when correct)?/, "粗體：打對時 +$1×"],
  [/^Inkwell(?: ·)? First clean copy(?: each day)? adds \+([\d.]+)× mult to later words(?: that day)?/, "墨水瓶：第一次無錯打完，當天之後的字 +$1×"],
  [/^From ([A-Z][\w’& -]*?)(?= ·|$)/, "來自單字包 $1"]
);
{
  const N = (x) => /^(?:one|a) /.test(x) ? "1 個" : `最多 ${x.match(/\d+/)[0]} 個`;
  FT_SENTENCES.unshift(
    [/^Remove (one word|up to \d+ words) from your catalogue for this run\.$/, (m) => `從型錄移除${N(m[1])}字，整場有效。`],
    [/^Remove (one word|up to \d+ words) for this run\.$/, ""],
    [/^Remove (one word|up to \d+ words)\.$/, (m) => `移除${N(m[1])}字。`],
    [/^You still get your (?:catalogue|bank) reward\.$/, "正常的強化照樣能拿。"],
    [/^Keep at least (\d+) words? in your catalogue\.$/, "型錄至少要留 $1 個字。"],
    [/^Draw words from (one industry|up to \d+ industries) twice as often\.$/, (m) => `${N(m[1])}行業的字，出現率變兩倍。`],
    [/^Choose (one industry|up to \d+ industries)\.$/, ""],
    [/^Double the draw weight of current and future words in each industry\.$/, "之後加入的同行業字也算。"],
    [/^Once per industry\.$/, "每個行業只能用一次。"], [/^Uses no edit slots\.$/, "不佔強化欄位。"],
    [/^Pin (one word|up to \d+ words) to the start of every day\.$/, (m) => `讓${N(m[1])}字固定在每天最前面出現。`],
    [/^New pins follow existing ones in the order you pick them\.$/, "新的會排在原本固定的後面。"],
    [/^(\d+) of (\d+) slots open\.$/, "還剩 $1 個位置（共 $2 個）。"],
    [/^Corrected words and shortcuts earn the full bonus\.$/, "改正過的字和縮寫也拿得到。"],
    [/^Move (one word|up to \d+ words) into (?:a different|another) industry\.$/, (m) => `把${N(m[1])}字換到別的行業。`],
    [/^Move (one word|up to \d+ words) into an industry you choose\.$/, ""],
    [/^Each move uses one edit slot\.$/, "每換一個字佔 1 格強化欄位。"],
    [/^Returning a word to its original industry frees the slot\.$/, "換回原本的行業會空出來。"],
    [/^Give (one word|up to \d+ words) \+([\d.]+)× mult on correct copies\.$/, (m) => `${N(m[1])}字打對時 +${m[2]}×。`],
    [/^Only the chosen words? gets? the bonus\.$/, "只有選中的字有效。"], [/^Repairs count\.$/, "改正過的也算。"],
    [/^Hit the target before the red ink catches you\.$/, "在紅墨追上之前達標。"], [/^One touch and you lose\.$/, "碰到就輸。"],
    [/^Expect your toughest words and mods\.$/, "會出現你最常打錯的字和詛咒。"],
    [/^Typos look correct\.$/, "打錯看起來也像打對。"], [/^Streak, multiplier and accuracy stay hidden\.$/, "連擊、倍率和準確率都會隱藏。"],
    [/^Until you hit the target, a typo resets sales to \$0 or your checkpoint\.$/, "達標前打錯，銷售額會歸零或退回檢查點。"],
    [/^Each word pays up to the next cap\.$/, "每個字最多只能賺到下一個上限。"], [/^After the third cap, words pay in full\.$/, "過了第三個上限就全額計算。"],
    [/^The target is (\d+)% higher\.$/, "目標提高 $1%。"], [/^The clock stays the same\.$/, "時間不變。"],
    [/^Half the words disappear each second\.$/, "每秒會有一半的字消失。"], [/^Type from memory or wait for them to return\.$/, "憑記憶打，或等它們再出現。"],
    [/^Dim words are reprints\.$/, "暗的字是重印。"], [/^Their letters pay \$0 but still build your streak\.$/, "字母不給錢，但照樣累積連擊。"],
    [/^Build a pot as you type\.$/, "打字時會累積獎金池。"], [/^Keep (\d+)% of the pot after a typo\.$/, "打錯時保留 $1%。"],
    [/^Switch packs in a clean industry chain for extra pay\.$/, "無錯的行業連鎖中，換到不同單字包的字就多給錢。"]
  );
}

Object.assign(FT_DICT, {
  "night market": ["夜市", "用 reroll 當錢買活墨字，標 FREE 的不用錢。Leave 離開。"],
  "next block": ["下一區的條件", ""]
});

// ---------- 2.0.3 ----------
FT_BANK[0][1] = "Modified first：強化過的優先\nA–Z：照字母\nHighest base price：基本價高的優先\nMost mistyped：最常打錯的優先（想移除字時很好用）\nLargest industries：最大的行業優先\nHighest draw weight：最常出現的優先\nShortest first：短的優先\nLongest first：長的優先";
FT_BANK[1] = ["行業 Industries", "Diners 餐館｜Growers 種植｜Parks 公園｜Home goods 居家用品\nArts 藝術｜Transit 交通｜Games 遊戲｜Telegraph 電報"];
{
  const tag = (t) => t.split(/ \+ /).map((x) => { const w = x.match(/^(\d+)× draw$/); return w ? `抽取權重 ${w[1]}×` : `「${FT_LOOKUP(x)?.[0] || x}」`; }).join("＋");
  FT_SENTENCES.unshift(
    [/^([a-z]+) \(([A-Z][A-Za-z ]*)\) · (.+)\.$/, (m) => `${m[1]}（${FT_LOOKUP(m[2])?.[0] || m[2]}）：${tag(m[3])}。`],
    [/^((?:Compound Word|Well Worn|Premium|Boldface|Inkwell)(?: and (?:Compound Word|Well Worn|Premium|Boldface|Inkwell))*)\.$/, (m) => `附帶${tag(m[1].replace(/ and /g, " + "))}。`],
    [/^Add (\d+) words and double this industry’s draw weight\.$/, "加入 $1 個字，而且這個行業的出現率變兩倍。"],
    [/^Add (\d+) ([A-Z][A-Za-z ]*) words\.$/, (m) => `加入 ${m[1]} 個${FT_LOOKUP(m[2])?.[0] || m[2]}字。`],
    [/^Every current and future ([A-Z][A-Za-z ]*) word gets double draw weight\.$/, (m) => `現在和之後的${FT_LOOKUP(m[1])?.[0] || m[1]}字，出現率都變兩倍。`],
    [/^(\d+) Premium words? earns? \+(\d+) base points\.$/, "其中 $1 個字是 Premium（+$2）。"],
    [/^(\d+) packs? owned, including starting packs\.$/, "你已有這個行業的 $1 個單字包（含起始）。"],
    [/^Catalogue share (\d+)% → (\d+)% · focus (.+)\.$/, "占型錄比例 $1% → $2%（focus $3）。"],
    [/^Copy edits from one word to another\.$/, "把一個字的強化複製給另一個字。"], [/^Choose up to (\d+) pairs\.$/, "最多選 $1 組。"],
    [/^Keep the stronger edits\.$/, "重複的強化會保留比較強的。"], [/^Each new edit needs room\.$/, "收的那個字要有空的強化欄位。"], [/^Reuse a source with a new recipient\.$/, "同一個來源可以複製給不同的字。"],
    [/^Words added or moved into that industry copy the edits that fit\.$/, "之後加入或換到那個行業的字，會複製放得下的強化。"],
    [/^For example, pick “([a-z]+)” and “([a-z]+)” gets (.+) when added\.$/, (m) => `例如選 ${m[1]}，之後加入的 ${m[2]} 就會有${tag(m[3].replace(/ and /g, " + "))}。`]
  );
}

FT_SENTENCES.unshift(
  [/^Give (a word|up to \d+ words) a shorter spelling for full pay\.$/, (m) => `${m[1] === "a word" ? "幫 1 個字" : `幫最多 ${m[1].match(/\d+/)[0]} 個字`}設短拼法，照拿全額。`],
  [/^Also boosts draw weight and adds Premium\.$/, "還會提高出現率，並附帶 Premium。"], [/^Also boosts draw weight\.$/, "還會提高出現率。"], [/^Also adds Premium\.$/, "還會附帶 Premium。"]
);

// ---------- 2.2.3：改名的打字機型號 ----------
Object.assign(FT_DECK, {
  "reserve": ["儲備", "從 8 次 reroll 開始，但 reroll 目標高 10%。"],
  "flywheel": ["飛輪", "只有交出錯字才會斷連擊；打錯在送出前改掉就沒事。"]
});
FT_SENTENCES.push(
  [/^Start with (\d+) rerolls?\.$/, "一開始就有 $1 次 reroll。"],
  [/^Start with (\d+) words\.$/, "從 $1 個字開始。"],
  [/^The third mark still restores a missing life at the usual (?:score|sales)\.$/, "第三個標記補命的目標不變。"],
  [/^Fix typos before submitting to keep building your streak\.$/, "打錯在送出前改掉，連擊就能繼續累積。"],
  [/^Only a wrong submission breaks it\.$/, "只有交出錯字才會斷連擊。"],
  [/^Only (?:a wrong submission|wrong submissions) breaks? your streak\.$/, "只有交出錯字才會斷連擊。"]
);
FT_SENTENCES.push(
  [/^(?:Special visit targets are 12% higher|\+12% visit targets)\.$/, "特別訪客的目標高 12%。"],
  [/^Each step adds to the last\.$/, "難度會一級一級疊加。"]
);

// ---------- 2.2.4：在真的遊戲上補齊（開場故事、教學、強化卡、訪客）----------
Object.assign(FT_DICT, {
  "product catalogue": ["型錄（字庫）", ""],
  "paused": ["暫停中", "Resume：繼續｜Catalogue：看型錄\nRestart run：整場重來｜Leave run for hub：放棄這場，回首頁"],
  "before the shift": ["開工前", "還沒開始計時。\nResume：回去打字｜Catalogue：看型錄\nRestart run：整場重來｜Leave run for hub：放棄這場，回首頁"],
  "run menu": ["選單", "Resume：繼續｜Catalogue：看型錄\nRestart run：整場重來｜Leave run for hub：放棄這場，回首頁"],
  "old man cobb": ["老闆 Cobb", ""], "first order": ["第一張訂單", ""], "multiplier": ["倍率", ""], "same industry": ["同行業", ""],
  "catalogue upgrades": ["型錄強化", ""], "a day short": ["今天沒達標", ""], "life protected": ["保住一條命", ""], "miles pace": ["Miles Pace", ""],
  "held sales": ["保留中的銷售額", ""], "don’t sit on it": ["別放太久", ""], "wild living ink": ["野生活墨字", ""], "industries": ["行業", ""]
});
FT_SENTENCES.unshift(
  // 開場故事
  [/^Ah, my new apprentice\.$/, "啊，我的新學徒。"], [/^You should’ve seen this street\.$/, "你真該看看這條街以前的樣子。"],
  [/^There was a printer on every corner\.$/, "以前每個轉角都有一家印刷店，"], [/^until Miles Pace brought in his Automatic Typesetter\.$/, "直到 Miles Pace 帶來他的自動排字機。"],
  [/^Work dried up\.$/, "生意就沒了。"], [/^I’m the last one setting type by hand\.$/, "現在只剩我還在手工排字。"],
  [/^We still get work\.$/, "我們還是接得到工作，"], [/^One district at a time\.$/, "一個街區一個街區來。"],
  [/^Each block brings bigger orders and higher sales targets\.$/, "每過一區，訂單更大，銷售目標也更高。"],
  [/^Win all six blocks and the whole district’s business is ours\.$/, "六區都贏下來，整個街區的生意就是我們的。"],
  [/^Then the next district comes calling\.$/, "然後下一個街區會找上門，"], [/^Back to block one\.$/, "再從第一區開始。"],
  [/^Looks like the map stall’s lost its P again\.$/, "看來地圖攤的 P 又掉了。"], [/^They send a word, you print the sign\.$/, "他們給一個字，你就印出招牌。"], [/^Give it a go\.$/, "試試看吧。"],
  [/^The cat’ll supervise\.$/, "貓會監工。"], [/^He’s got seniority\.$/, "牠比你資深。"],
  // 老闆的教學
  [/^Type (\S+)\.$/, (m) => `打出 ${m[1]}。`], [/^Hit Space to print\.$/, "按空白鍵送出。"], [/^That’s (\$[\d,]+) per matching letter\.$/, (m) => `每打對一個字母 ${m[1]}。`],
  [/^The multiplier boosts earnings from each word you type\.$/, "倍率會提高每個字賺的錢。"],
  [/^Streaks build your multiplier\.$/, "連擊會提高倍率。"], [/^One typo resets your streak, even if you fix it\.$/, "打錯一次連擊就歸零，改正也一樣。"],
  [/^Brackets link words from the same industry\.$/, "框起來的是同行業的字。"], [/^Print them in order for a bonus\.$/, "照順序打完有額外收入。"],
  [/^(.* → \S+) Longer chains in one industry pay more\.$/, (m) => `${m[1]}\n同行業連越長，賺越多。`], [/^Longer chains in one industry pay more\.$/, "同行業連越長，賺越多。"],
  [/^Print (\S+) then (\S+) for an industry bonus\.$/, (m) => `先打 ${m[1]} 再打 ${m[2]}，就有行業加分。`],
  [/^Miss it and we lose a life\.$/, "沒達標就少一條命。"], [/^That cost us a life\.$/, "少了一條命。"], [/^Lucky for us, we’ve got one more shot\.$/, "還好我們還有一次機會。"],
  [/^Pick an upgrade and try again\.$/, "選一個強化再試一次。"], [/^Second Proof saved us a life\.$/, "Second Proof 幫我們保住一條命。"],
  [/^Pick one upgrade\.$/, "選一個強化。"], [/^Hold Shift to see how it works\.$/, "按住 Shift 看詳細說明。"],
  [/^Hit (\d+%) of the day’s target and I’ll throw in a reroll\.$/, (m) => `達到當天目標的 ${m[1]}，就送一次 reroll。`],
  [/^(\$[\d,]+) in sales\.$/, (m) => `賣了 ${m[1]}。`], [/^You deserve a bonus\.$/, "該給你獎勵。"],
  [/^The first reroll takes (\d+%) of the day’s target\.$/, (m) => `第一次 reroll 要達到當天目標的 ${m[1]}。`], [/^Use it now or save it\.$/, "可以現在用，也可以存著。"],
  [/^Reroll this machine’s offers or save it for later\.$/, "可以重抽這台機器的選項，也可以留著以後用。"],
  [/^Every three days, a visitor puts you to the test\.$/, "每三天會有一位訪客來考驗你。"], [/^Miles here thinks a machine can do your job\.$/, "這位 Miles 覺得機器能取代你。"],
  [/^Pick an augment\.$/, "選一個 Augment。"], [/^It lasts the whole run\.$/, "整場有效。"],
  [/^Clients pay extra for special requests\.$/, "客人願意為特殊要求多付錢。"], [/^Pick one you can handle\.$/, "挑一個你應付得來的。"],
  [/^Press Enter between words to bank the pot\.$/, "在字與字之間按 Enter，把獎金池存起來。"], [/^Each mistake eats into those held sales\.$/, "每次打錯都會扣掉一部分。"],
  [/^Type this word in full to add it to your catalogue and file its plate in the Archive\.$/, "完整打出這個字，就會加入型錄並收進圖鑑。"],
  [/^Night time is when we improve the shop\.$/, "晚上是改良店面的時間。"], [/^Only one machine a night though, kid\.$/, "不過一晚只能用一台機器喔。"],
  [/^See “(\w+)” above ([A-Z][a-z]+ Words)\?(?: |\n)Every upgrade in there is \w+\.$/, (m) => `「${FT_LOOKUP(m[2])?.[0] || m[2]}」上面寫的 ${m[1]} 是稀有度，裡面的強化都是這個等級。`],
  [/^The top line gives the rarity of every upgrade inside\.$/, "最上面那行是裡面強化的稀有度。"],
  [/^You’ll keep your discoveries and Stamps\.$/, "已發現的東西和郵票會留著。"], [/^This run won’t count as a finish\.$/, "這場不算完成。"],
  // 強化卡（按 Shift 看到的詳細版）
  [/^The first clean copy each day raises its base price by \$(\d+) for the run\.$/, "每天第一次無錯打完，基本價 +$1，整場有效。"],
  [/^The first time you type each one cleanly per day, it adds (\d+) to your streak\.$/, "每天第一次無錯打完，連擊算 $1 下。"],
  [/^Give (one word|up to \d+ words) \+(\d+)× draw weight\.$/, (m) => `${FT_WORDS(m[1])}的抽取權重 +${m[2]}×。`], [/^At (\d+)× or higher, a word can repeat before the catalogue cycles\.$/, "到 $1× 以上，型錄還沒輪完就能再出現。"],
  [/^Each word’s first clean copy adds \+([\d.]+)× mult to later words that day\.$/, "每個字當天第一次無錯打完，之後的字都 +$1×。"],
  [/^Resets each day\.$/, "每天重新計算。"], [/^Streak breaks keep the bonus\.$/, "斷連擊也不會消失。"],
  [/^Link (a pair|up to \d+ pairs) so the words always appear together in order\.$/, (m) => `綁定${m[1] === "a pair" ? "一組字" : `最多 ${m[1].match(/\d+/)[0]} 組字`}，每次都會照順序一起出現。`],
  [/^Link (a pair|up to \d+ pairs)\.$/, ""], [/^Pick the first word, then the word that follows it\.$/, "先選前面的字，再選後面的字。"], [/^Extend a chain to 3 words\.$/, "一串最多 3 個字。"],
  [/^Choose a shorter spelling of at least three letters for full word value\.$/, "設一個至少 3 個字母的短拼法，照拿全額。"],
  [/^Letter patterns can match either spelling\.$/, "看字母規律的獎勵，兩種拼法擇一符合就算。"], [/^Typing bonuses count only the letters you type\.$/, "依打字量給的獎勵，只算實際打的字母。"],
  [/^Choose which word gets the first (.+) mark each day\.$/, (m) => `選一個字，每天第一個「${FT_LOOKUP(m[1])?.[0] || m[1]}」標記都給它。`],
  [/^Choose a word for the first available (.+) mark each day\.$/, (m) => `選一個字，每天第一個「${FT_LOOKUP(m[1])?.[0] || m[1]}」標記都給它。`], [/^Pinned and linked words keep their places\.$/, "固定和綁定的字位置不變。"],
  [/^The word gets \+(\d+) draw weight and Premium\.$/, "這個字的抽取權重 +$1，並附帶 Premium。"], [/^The word gets \+(\d+) draw weight\.$/, "這個字的抽取權重 +$1。"],
  [/^Add (\d+) words, including (\d+) Premium\.$/, "加入 $1 個字，其中 $2 個是 Premium。"], [/^Add (\d+) Premium words\.$/, "加入 $1 個字，全部都是 Premium。"], [/^Add (\d+) words\.$/, "加入 $1 個字。"],
  [/^Add (\d+) words with a linked pair\.$/, "加入 $1 個字，其中兩個綁在一起。"], [/^All Premium\.$/, "全部都是 Premium。"], [/^Three linked words\.$/, "三個綁在一起的字。"],
  [/^Draw ([a-z]+) more often\.$/, (m) => `${m[1]} 會更常出現。`], [/^([a-z]+(?: → [a-z]+)+) draw together\.$/, (m) => `${m[1]} 會一起出現。`], [/^([a-z]+) has (\d+)× draw weight\.$/, (m) => `${m[1]} 的抽取權重是 ${m[2]}×。`],
  // 訪客的詳細說明
  [/^I start six letters behind at (\d+) WPM\.$/, "它落後你 6 個字母，以 $1 WPM 追上來。"], [/^Each word you skip or submit with a mistake moves me (\d+) letters closer\.$/, "每跳過或打錯一個字，它就靠近 $1 個字母。"],
  [/^Once you win, the machine stops\.$/, "達標後機器就會停。"], [/^Keep printing for rerolls\.$/, "可以繼續打，賺 reroll。"],
  [/^Hit the target to lock in the win\.$/, "達標就確定贏了。"], [/^Keep printing for rerolls until the bell\.$/, "鐘響前可以繼續打，賺 reroll。"],
  [/^Backspace still fixes mistakes\.$/, "Backspace 還是可以改錯字。"], [/^Held sales stay sealed\.$/, "獎金池也會隱藏。"], [/^Enter still banks them\.$/, "按 Enter 照樣能存。"],
  [/^The target above already includes the increase\.$/, "上面的目標已經加過了。"], [/^Words and bonuses score as usual\.$/, "單字和獎勵照常計算。"],
  [/^Reach (\$[\d,]+) to lock it in\.$/, (m) => `達到 ${m[1]} 就能保住。`], [/^Fixing a typo won’t undo the reset\.$/, "歸零後改正也救不回來。"], [/^Before the target, a typo also empties your pot\.$/, "達標前打錯，獎金池也會清空。"],
  [/^You see the whole passage for one second\.$/, "一開始能看到全文一秒。"],
  [/^With (\$\d+) left on an invoice, a (\$\d+) word pays (\$\d+)\.$/, (m) => `例如上限只剩 ${m[1]}，打出 ${m[2]} 的字也只拿 ${m[3]}。`], [/^The next word starts a fresh invoice\.$/, "下一個字會從新的上限開始算。"],
  [/^Industry and augment bonuses still count\.$/, "行業和 Augment 的獎勵照算。"],
  [/^You have twice as long to sell twice as much\.$/, "時間兩倍，目標也兩倍。"], [/^The extra time also counts toward rerolls\.$/, "多出來的時間也能賺 reroll。"],
  [/^Double the time, double the target\.$/, "時間和目標都變兩倍。"],
  // 型號
  [/^Each new pack adds (\d+)\.$/, "每個新單字包加 $1 個字。"], [/^(\d+) of your (\d+) starting packs serve one industry\.$/, "$2 個起始單字包裡有 $1 個是同一個行業。"],
  [/^Get (\d+) rerolls after each of the first (\d+) special visits\.$/, "前 $2 次訪客，每次打完給 $1 次 reroll。"],
  [/^Only submitting a wrong word breaks your streak\.$/, "只有交出錯字才會斷連擊。"], [/^The bonus grows at ⅔ speed\.$/, "但倍率成長只有 ⅔。"],
  [/^Start with (\d+) random Living Ink words\.$/, "一開始隨機帶 $1 個活墨字。"], [/^Get (\d+) more Night Market choices? and (\d+) fewer catalogue choices?\.$/, "夜市多 $1 個選項，型錄強化少 $2 個選項。"], [/^Refresh the Night Market free once per visit\.$/, "每次進夜市可免費換一批。"],
  [/^Up to (\d+) words change each day\.$/, "每天最多換掉 $1 個字。"], [/^Edits and Living Ink effects keep words safe\.$/, "強化過或有活墨效果的字不會被換掉。"],
  [/^To unlock, finish four runs or earn Minimalist\.$/, "解鎖條件：打完 4 場，或拿到 Minimalist 徽章。"], [/^To unlock, earn Industry Insider\.$/, "解鎖條件：拿到 Industry Insider 徽章。"],
  [/^To unlock, save six rerolls in a run\.$/, "解鎖條件：一場裡存到 6 次 reroll。"], [/^To unlock, clear a day with at least (\d+) corrected words\.$/, "解鎖條件：某一天改正至少 $1 個字並過關。"],
  [/^To unlock, collect (\d+) different Living Ink plates in the Archive\.$/, "解鎖條件：圖鑑收集 $1 種活墨字。"], [/^To unlock, start a day in block 5 or 6 with (\d+) edited words\.$/, "解鎖條件：在第 5 或第 6 區，帶著 $1 個強化過的字開始一天。"],
  [/^To unlock, finish a campaign run\.$/, "解鎖條件：打完一場。"], [/^\((\d+)\/(\d+)\)\.$/, "（目前 $1／$2）"],
  [/^No starting rerolls\.$/, "一開始沒有 reroll。"], [/^Mods can overlap\.$/, "難度詛咒會自然疊加。"],
  // 難度詛咒
  [/^Type it backwards\. ?$/, "倒著打。"], [/^([a-z]+) → ([a-z]+)\.$/, (m) => `例如 ${m[1]} → ${m[2]}。`], [/^Swap the underlined letters\.$/, "畫底線的兩個字母對調。"],
  [/^Each keystroke reveals one more letter\.$/, "每打一下，多露出一個字母。"], [/^Memorize both words\.$/, "先把兩個字記住。"], [/^Your first letter hides them\.$/, "打第一個字母後就會消失。"],
  [/^Type just the vowels\.$/, "只打母音。"], [/^If none, type the y’s\.$/, "沒有母音就打 y。"], [/^Copy the whole word, punctuation and all\.$/, "照畫面打，符號也要打。"],
  [/^Type left to right\.$/, "從左到右照打。"], [/^Correct letters flip upright\.$/, "打對的字母會轉正。"], [/^Copy the whole word, including both digits\.$/, "照畫面打，兩個數字也要打。"],
  [/^Type both words in one burst\.$/, "兩個字要一口氣打完。"], [/^The space counts too\.$/, "中間的空白也算。"], [/^One typo costs that word’s value\.$/, "打錯一次就扣掉那個字的價值。"],
  [/^Finish both words at (\d+)% of your usual speed\.$/, "用平常速度的 $1% 打完兩個字。"], [/^\+(\d+) base for finishing both words at the required pace\.$/, "夠快打完兩個字，基本價 +$1。"],
  [/^\+(\d+) base for (?:finishing|recalling) both words correctly\.$/, "兩個字都打對，基本價 +$1。"], [/^([a-z]+) \(([A-Z][A-Za-z ]*)\)\.$/, (m) => `${m[1]}（${FT_LOOKUP(m[2])?.[0] || m[2]}）。`]
);
// 訪客說的話
const FT_QUOTE = {
  "you get a six-letter head start": "讓你先跑 6 個字母。", "straight into the envelope. no proofs": "直接裝進信封，不用校稿。", "the rent went up. it’s due today": "房租漲了，今天要繳。",
  "one bad letter and i void the batch": "錯一個字母，整批作廢。", "keep typing. shutter test in progress": "繼續打，正在測試百葉窗。", "four separate invoices. no carryover": "四張發票分開算，不能挪用。",
  "faded already? i kept the warranty": "這麼快就褪色了？保固單我還留著。", "my notes? yes, i want all of them": "我的要求？對，全部都要。", "sold out! we’re adding a late show": "完售！我們要加開晚場。"
};
// 說明裡還寫著舊行業名稱的，換成新的
{
  const names = { Kitchen: ["廚房", "餐館", "Diners"], Growing: ["種植", "種植", "Growers"], Outdoors: ["戶外", "公園", "Parks"], Home: ["居家", "居家用品", "Home goods"], Studio: ["工作室", "藝術", "Arts"], Travel: ["旅行", "交通", "Transit"], Play: ["遊戲", "遊戲", "Games"], Conversation: ["對話", "電報", "Telegraph"] };
  for (const [k, v] of Object.entries(FT_DICT)) if (!/^原本的/.test(v[1] || "")) for (const [old, [zh, now, en]] of Object.entries(names)) v[1] = (v[1] || "").replaceAll(`${zh}（${old}）`, `${now}（${en}）`);
}
FT_DICT["choose an industry"] = ["選一個行業", ""];
for (const v of Object.values(FT_BADGE)) v[1] = (v[1] || "").replace(/第 (\d) 關/g, "第 $1 區").replace("彩色（夜市）單字", "活墨字");
FT_CARD_PARTS.unshift([/^(?:Linked words )?Dealt together in the order shown/, "照順序一起出現"], [/^([a-z]+(?: → [a-z]+)+)/, "綁定：$1"], [/^Starts each day in pinned order/, "每天照固定順序最先出現"], [/^Increased draw weight/, "出現率提高"]);
Object.assign(FT_BADGE_HINT, { "leave the red ink on the starting line": "讓紅墨停在起跑線。" });
FT_DICT["sell an augment"] = ["賣掉 Augment", "可以換回 reroll。已經套用在字上的強化會留著，賣掉的這場不會再抽到。"];
FT_DICT.frequency ||= ["出現率提高", ""];
for (const table of [FT_DICT, FT_DETAIL, FT_ROOM]) for (const k in table) {
  const fix = (t) => typeof t === "string" ? t.replaceAll("每關", "每區").replaceAll("下一關", "下一區") : t;
  table[k] = Array.isArray(table[k]) ? table[k].map(fix) : fix(table[k]);
}
for (const s of FT_PICK) s[1] = s[1].replaceAll("下一關", "下一區");
// 夜市攤主的話
Object.assign(FT_QUOTE, {
  "you work for old man cobb? first living ink plate’s on me": "你在 Cobb 老頭那裡做事？第一張活墨字算我請客。", "your first plate’s still on me": "第一張還是算我請客。",
  "still printing by hand? good": "還在手工印刷？很好。", "fresh off the night shift. have a look": "剛下夜班的新貨，看看吧。", "fresh stock": "新貨到。",
  "i used to build automatic typesetters. funny what they throw away": "我以前是做自動排字機的。他們丟掉的東西真有意思。", "the company called them defective. i call them a living": "公司說這些是瑕疵品，我說這是生計。"
});
FT_SENTENCES.unshift(
  [/^Earn \+([\d,]+) at your first streak of (\d+) each day\.$/, "每天第一次連擊到 $2，+$1。"], [/^Earn \+([\d,]+) for a clean word in the last (\d+) seconds\.$/, "最後 $2 秒無錯打完一個字，+$1。"],
  [/^Pay (\$[\d,]+) for (\d+) extra seconds each day\.$/, (m) => `每天多 ${m[2]} 秒，但一開始先扣 ${m[1]}。`], [/^Earn \+([\d,]+) every (\d+) words in a streak\.$/, "連擊每 $2 個字，+$1。"],
  [/^Every third word in your streak adds \+([\d.]+)×\.$/, "連擊每第三個字，倍率 +$1×。"], [/^Every sixth clean word earns \+([\d,]+)\.$/, "每第六個無錯的字，+$1。"],
  [/^Add \+([\d.]+)× per word from the third in your streak\.$/, "連擊從第三個字起，每個字倍率 +$1×。"], [/^Cash out ([\d,]+)\+ with Enter for \+([\d,]+) every time\.$/, "每次按 Enter 領 $1 以上，就再 +$2。"],
  [/^Earn \+([\d,]+) for your first correction or a streak of (\d+)\.$/, "第一次改正錯字，或連擊到 $2，+$1。"],
  [/^Each gets \+(\d+) draw weight\.$/, "每個字的抽取權重 +$1。"], [/^At (\d+)× or higher, it can repeat before the catalogue reshuffles\.$/, "到 $1× 以上，型錄還沒輪完就能再出現。"]
);
FT_CARD_PARTS.unshift([/^(?:Assigned Reading )?First available (.+?) slot each day/, "指定閱讀：每天第一個「$1」標記"]);
FT_SENTENCES.unshift([/^Clear all (?:three|\d+) words for \+(\d+) base\.$/, "全部打對，基本價 +$1。"]);
FT_CARD_PARTS.unshift(
  [/^Rooted \+(\d+) base points\./, "生根：基本價 +$1"], [/^Once per day, (\S+) can root the next word\./, "每天一次，$1 可以傳給下一個字"], [/^New roots can spread next day\./, "新生根的字隔天才能再傳"],
  [/^(\d+) letters × (\d+)/, "$1 個字母 × $2"], [/^\+(\d+) Living Ink/, "活墨 +$1"]
);
FT_SENTENCES.unshift(
  [/^Pick a free pack\.$/, "免費選一個單字包。"], [/^\+([\d.]+)× per word above (\d+)\.$/, "型錄超過 $2 個字後，每多一個字 +$1×。"], [/^See more packs\.$/, "單字包更常出現。"]
);
FT_CARD_PARTS.unshift([/^Inkwell · first clean copy adds \+([\d.]+)× mult for the rest of the day/, "墨水瓶：每天第一次無錯打完，當天剩下時間倍率 +$1×"]);
FT_SENTENCES.unshift([/^See (\d+) letters ahead\.$/, "只看得到前方 $1 個字母。"], [/^Type one to reveal another\.$/, "每打一個才多露出一個。"]);
FT_CARD_PARTS.unshift([/^\+([\d,]+) (Premium|Pinned|Shortcut|Rooted|Well Worn)(?= |$)/, "$2 +$1"]);

// ---------- 2.2.4：Night Owl 型號 ----------
Object.assign(FT_DECK, { "night owl": ["夜貓子", "一開始有 2 個隨機活墨字。夜市多 1 個選項，型錄獎勵少 1 個選項。"] });
FT_SENTENCES.push(
  [/^Start with (\d+) random Living Ink words?\.$/, "一開始就有 $1 個隨機活墨字。"],
  [/^Get (\d+) more Night Market choices? and (\d+) fewer catalogue choices?\.$/, "夜市多 $1 個選項，型錄獎勵少 $2 個選項。"]
);
FT_SENTENCES.push(
  [/^The first clean copy each day raises its base price by \$(\d+) for the (?:run|contract)\.$/, "每天第一次無錯打完，這一場的基本價就 +$1。"],
  [/^The first time you type each one cleanly (?:per|each) day, it adds (\d+) to your streak\.$/, "每天第一次無錯打完，連擊 +$1。"]
);

// ---------- 2.2.5 ----------
Object.assign(FT_DICT, { "strict loss": ["嚴格的扣分", ""] });
FT_SENTENCES.push([/^Second Edition raises one base price by \$(\d+)\.$/, "「再版」的獎勵：選一個字，基本價 +$1。"]);

// ---------- 2.3.2 ----------
// 需要玩家自己操作才有效果的 Augment（依遊戲原文整理），說明最前面會標出要做的動作
const FT_MANUAL = {
  "letter of the day": "只打金色字母，再按空白鍵",
  "acrostic": "連打 3 個字的字首，再按空白鍵",
  "industry shorthand": "下一個字只打字首，再按空白鍵",
  "command line": "打 / 和型錄裡的字，再按空白鍵",
  "banker": "按 Enter 領出",
  "term deposit": "連擊到檢查點時按 Enter 領出",
  "early return": "獎金池夠了就按 Enter 領出",
  "duet": "夥伴打完的字，按空白鍵跳過",
  "living dictionary": "直接改打型錄裡同行業的另一個字",
  "forks": "打別行的第一個字就跳過去",
  "free hand": "直接打旁邊亮起的字",
  "interpreter": "接下來的普通字，照剛才的詛咒規則打",
  "foreword": "打開 Catalogue，展開 Pinned order，按 ← → 調整"
};
FT_SENTENCES.unshift(
  [/^Trim your catalogue below (\d+) words for \+([\d.]+)× per word below that\.$/, "型錄少於 $1 個字時，每少一個字 +$2×。"],
  [/^Capitalize the first letter of each word\.$/, "每個字的第一個字母都要大寫。"],
  [/^Two correct words with matching initials repeat the lower base value at the second word’s multiplier\.$/, "連續打對兩個相同字首的字，把基礎分較低的那個，用第二個字的倍率再計分一次。"],
  [/^Consecutive matches pay (\d+), (\d+), (\d+), then (\d+) copies each\.$/, "一直接下去，每次依序再計 $1、$2、$3 次，之後每次都是 $4 次。"]
);
FT_CARD_PARTS.unshift(
  [/^Starter(?: ·)? Type this word correctly to give another (\w+) word \+(\d+) base points\./, "酵母：打對這個字，另一個$1字的基本價 +$2"],
  [/^Inked(?: ·)? Type this word cleanly twice to spread Premium at the end of the day\./, "沾墨：無錯打完 2 次，當天結束時把 Premium 傳出去"]
);

// ---------- 單字卡上的強化縮圖：代號 → [縮圖, 英文, 中文, 一句說明] ----------
const FT_MARKS = {
  pin: ["↥", "Priority order", "固定開場", "每天照順序最先出現"],
  favor: ["×N", "Frequency", "出現率", "N 越大越常抽到，3 以上會重複出現"],
  premium: ["◆", "Premium", "Premium", "基本價 +80"],
  worn: ["+20", "Well Worn", "越用越強", "每次無錯打完，基本價 +20"],
  boldface: ["×", "Boldface", "粗體", "這個字打對時 +1.50×"],
  inkwell: ["×↑", "Inkwell", "墨水瓶", "每次無錯打完，當天後面的字倍率都提高"],
  bridge: ["⇉", "Compound Word", "複合字", "每次無錯打完，連擊算 2 下"],
  link: ["↔", "Linked words", "綁定單字", "照順序連在一起出現"],
  shortcut: ["⌁", "Shortcut", "縮寫", "打短拼法也拿整個字的錢"],
  convert: ["◇", "Change industry", "換過行業", "算在新的行業裡"],
  assigned: ["§", "Assigned Reading", "指定閱讀", "每天第一個指定標記落在這個字"],
  starter: ["♨", "Starter", "酵頭", "打對時讓另一個餐館字基本價 +10"],
  rooted: ["❧", "Rooted", "生根", "每天一次傳給下一個字"],
  contagious: ["✣", "Inked", "染墨", "無錯打兩次，當天結束把 Premium 傳出去"],
  imprint: ["✧", "Imprint", "壓印", "每天一次，帶有活墨字的效果"],
  fusion: ["✦", "Fusion", "融合", "同時觸發兩個活墨字的效果"],
  split: ["⑂", "Split", "分裂", "每次洗牌多出現一次"],
  summon: ["↗", "Summon", "召喚", "每天第一次行業連打時被叫到前面"],
  recurrence: ["↻", "Recurrence", "重現", "打對後三個字內再出現一次"],
  ink: ["彩色", "Living Ink", "活墨字", "有特殊效果"]
};
// 滑過單字卡時的提示補齊
{
  const end = "(?=\\d+ (?:typos?|shown|letters)|-?\\d+ Living Ink base|$)", re = (t) => new RegExp("^" + t + end);
  FT_CARD_PARTS.unshift(
    [/^(?:·\s*)?(\d+)× word weight doubled by (Diners|Growers|Parks|Home goods|Arts|Transit|Games|Telegraph)/, "（單字本身 $1×，$2行業再加倍）"],
    [/^Well Worn(?: ·)? \+(\d+) base, grows by (\d+) each day/, "越用越強：目前 +$1，每天再 +$2"],
    [/^Inkwell(?: ·)? First clean copy adds \+?([\d.]+)× mult for the rest of the day/i, "墨水瓶：當天第一次無錯打完，之後的字都 +$1×"],
    [/^(\d+) edits?(?!\w)/, "用了 $1 個強化"], [/^From ([A-Z][\w’&-]*(?: [A-Z&][\w’-]*)*)/, "來自單字包 $1"],
    [/^(\d+) letters × (\d+)/, "基本價：$1 個字母 × $2"], [/^(-?\d+) Living Ink base/, "基本價：活墨字 $1"],
    [/^([+−-]\d+) Living Ink/, "活墨字 $1"], [/^([+−-]\d+) Overqualified/, "Overqualified $1"], [/^([+−-]\d+) Premium/, "Premium $1"], [/^([+−-]\d+) Well Worn/, "越用越強 $1"],
    [re("Imprint Once per day, also trigger ([a-z]+)\\. .+?"), "壓印：每天一次，同時觸發 $1 的效果"],
    [re("Fusion Also trigger ([a-z]+)\\. .+?"), "融合：同時觸發 $1 的效果"],
    [re("Split .+?"), "分裂：每次洗牌多出現一次"], [re("Summon .+?"), "召喚：每天第一次行業連打時被叫到前面"], [re("Recurrence .+?"), "重現：每天一次，打對後三個字內再出現"]
  );
}
// 2026-12-31 改版：越用越強、複合字、墨水瓶從「每天第一次」改成每次無錯打完都算
FT_CARD_PARTS.unshift(
  [/^Well Worn(?: ·)? \+(\d+) base(?: so far)?, grows by (\d+) per clean copy/, "越用越強：目前 +$1，每次無錯打完再 +$2"],
  [/^Inkwell(?: ·)? Each clean copy adds \+?([\d.]+)× mult for the rest of the day/i, "墨水瓶：每次無錯打完，當天之後的字都 +$1×"],
  [/^Compound Word(?: ·)? Each clean copy adds (\d+) to your streak/i, "複合字：每次無錯打完，連擊算 $1 下"]
);
FT_DICT["well worn"][1] = "選定的字每次無錯打完，基本價就 +20，整場累積。";
FT_DICT["compound word"][1] = "選定的字每次無錯打完，連擊算 2 下。";
FT_DICT["inkwell"][1] = "選一個字，每次無錯打完，當天之後的字都 +0.20×。越早出現越賺。";

// ---------- 2.5.1：2026-12-31 遊戲改版 ----------
Object.assign(FT_DICT, {
  "hot lead": ["熱鉛", "連擊每 8 下，接下來 3 秒倍率變兩倍。"],
  "gold rush": ["淘金熱", "無錯打完 Premium 字後的 2 秒內，每個字基本價 +80。"],
  "carbon roll": ["複寫紙捲", "同一個字當天無錯重複打，依序付 2、3、4 倍。"],
  "relay": ["接力", "綁定的字無錯打完，基本價會帶給下一個綁定的字。"],
  "graveyard shift": ["大夜班", "鈴響後可以繼續打，直到第一次打錯，或被幽靈追上。"],
  "sleight of hand": ["戲法", "特別訪客：開場和達標一半時，會把你的字重新洗牌。固定開場和綁定都會失效，照游標那個字打就好。"],
  "short circuit": ["短路", "特別訪客：每打 3 個字，火花就弄壞前面的一個字，那個字不給錢，也不會斷連擊。"],
  "standard rules": ["標準規則", ""], "no refunds": ["概不退款", ""], "bigger orders": ["更大的訂單", ""], "repeat business": ["回頭客", ""],
  "dog-eared": ["摺角", "讓 4 個字獲得「越用越強」：每次無錯打完，基本價 +20。"],
  "gold edition": ["黃金版", "最多 6 個字變成 Premium。"], "gold leaf": ["金箔", "最多 4 個字變成 Premium。"],
  "heavy rotation": ["強力輪播", "有 6 次提高出現率的機會，同一個字最多疊到 5×。"],
  "margin marks": ["頁邊註記", "讓 3 個字同時獲得「越用越強」和「複合字」。"],
  "reading list": ["閱讀清單", "選一個字，每天固定讓它拿到指定詛咒的第一個標記。"],
  "spotlight": ["聚光燈", "讓 2 個字變成 Premium，出現率至少 3×。"],
  "stepping stones": ["踏腳石", "讓 4 個字獲得「複合字」：每次無錯打完，連擊算 2 下。"],
  "syndication": ["聯播", "讓 4 個字的出現率至少 3×。"]
});
Object.assign(FT_DETAIL, {
  "hot lead": "連擊跨過 8、16、24… 的那個字起，{0} 秒內單字倍率變兩倍。複合字能更快達到。",
  "gold rush": "無錯打完 Premium 字，就開始（或重新計算）{0} 秒。這段時間的字在乘倍率前基本價 +{1}，本來就是 Premium 的也有。",
  "carbon roll": "計算每個字當天無錯打完的次數，每重複一次就多付一份，最多共四份。多付的用同樣倍率，但不會觸發強化。",
  "relay": "綁定的字每次無錯打完，會把整個基本價加到下一個無錯的字（乘倍率前）。第三個字會拿到前兩個的。",
  "graveyard shift": "打錯或被追上，這天就結束。鈴響 {0} 秒後，幽靈從後面 {1} 個字母處以 {2} WPM 出發，每秒再快 {3} WPM。有「最後一行」時多領先 {4} 個字母。",
  "unbound": "Premium、越用越強、複合字、粗體、墨水瓶都可以無限疊加。就算賣掉無限裝訂，已疊的強化也會保留。",
  "dog-eared": "每次無錯打完，那個字的基本價 +{0}，整場累積。",
  "gold edition": "最多 {0} 個字變成 Premium，每個在乘倍率前基本價 +{L}。", "gold leaf": "最多 {0} 個字變成 Premium，每個在乘倍率前基本價 +{L}。",
  "heavy rotation": "有 {0} 次機會，每次讓一個字的出現率 +1×。可以重複選同一個字，最多疊到 5×；3× 以上會重複出現。",
  "last line": "鈴響後可以繼續打，訪客戰也行。第一次失誤，或打完第三個無錯的字就結束。有「大夜班」時，改成多領先 {0} 個字母。",
  "margin marks": "每次無錯打完，基本價 +{0}，連擊算 {1} 下。每個字會用掉兩格強化欄位。",
  "reading list": "讓一個字獲得「指定閱讀」，每天第一個可用的指定詛咒標記會保留給它。",
  "spotlight": "基本價 +{0}，出現率至少 {1}×。每個字會用掉兩格強化欄位。",
  "stepping stones": "每次無錯打完，連擊算 {0} 下。",
  "syndication": "出現率至少提高到 {0}×，重洗前就能重複出現。"
});
Object.assign(FT_DECK, { "original": ["原版", "從 6 個行業的 32 個字開始。"], "night owl": ["夜貓子", "一開始有 2 個隨機活墨字。型錄強化從 2 個選項挑，夜市多一張活墨字可選。"] });
{
  const who = (x) => x === "one word" ? "1 個字" : `最多 ${x.match(/\d+/)[0]} 個字`, W = "(one word|up to \\d+ words)";
  const s = (t) => new RegExp("^" + t + "\\.$");
  FT_SENTENCES.unshift(
    // 難度
    [s("Standard rules"), "標準規則。"], [s("(\\d+) lives and (\\d+) rerolls"), "$1 條命和 $2 次 reroll。"],
    [s("No Refunds"), "概不退款："], [s("Submit a wrong word and it pays \\$0"), "交出打錯的字，一毛錢都拿不到。"], [s("Fix it before Space to get paid"), "按空白鍵前改正就有錢。"],
    [s("Cleared"), "已經過關。"], [s("Beat (.+) ([IVX]+) to unlock ([IVX]+)"), (m) => `用${FT_DECK[FT_NORM(m[1])]?.[0] || m[1]}打贏難度 ${m[2]}，就能解鎖難度 ${m[3]}。`],
    [/^Best streak · (\d+) clean words? (\d+) phrase bonus(?:es)?(?: · (\d+) manual banks)? · (\d+\/\d+) regular targets(?: · Best run \$([\d,]+))?\.$/, (m) => `最長連擊 ${m[1]} 個字，連鎖獎勵 ${m[2]} 次${m[3] ? `，領出 ${m[3]} 次` : ""}，一般日過關 ${m[4]}${m[5] ? `，最佳紀錄 $${m[5]}` : ""}。`],
    [s("Bigger Orders"), "更大的訂單："], [s("Day targets \\+(\\d+)%"), "每天目標 +$1%，"], [s("Visit targets \\+(\\d+)%"), "訪客目標 +$1%。"],
    [s("Overlap"), "疊加："], [s("Compatible mods can share a word from the start"), "從一開始，同一個字就可能有好幾種難度標記。"],
    [s("Repeat Business"), "回頭客："], [s("Every visitor you beat adds a small rule to Day 3 of all later blocks"), "每打贏一位訪客，之後每一區的第 3 天都會多一條小規則。"],
    [s("Start with 32 words from (\\d+) industries"), "從 $1 個行業的 32 個字開始。"], [s("Choose from (\\d+) catalogue upgrades and (\\d+) Night Market plates"), "型錄強化有 $1 個選項，夜市有 $2 張活墨字可選。"],
    // 強化卡
    [s("Spend (\\d+) draw boosts? \\(\\+1× each\\)"), "有 $1 次提高出現率的機會，每次 +1×。"], [s("Pick again to stack up to (\\d+)×"), "可以重複選同一個字，最多疊到 $1×。"],
    [s("At (\\d+)×, a word can repeat before the catalogue reshuffles"), "到 $1× 時，型錄重洗前就能重複出現。"],
    [s("Spend (\\d+) draw boosts"), "有 $1 次提高出現率的機會。"], [s("Stack up to (\\d+)× per word"), "同一個字最多疊到 $1×。"],
    [s("Each clean copy adds \\$(\\d+) to (?:its|that word’s) (?:base )?price(?: for the run)?"), "每次無錯打完，基本價 +$1，整場累積。"],
    [s("Each clean copy raises (?:its|this word’s) base price by \\$(\\d+) for the run"), "每次無錯打完，基本價 +$1，整場累積。"],
    [s("Each clean copy adds (\\d+) to your streak"), "每次無錯打完，連擊算 $1 下。"], [s("Each clean copy counts twice toward your streak"), "每次無錯打完，連擊算 2 下。"],
    [s("Each clean copy of this word advances your streak by two"), "每次無錯打完這個字，連擊算 2 下。"],
    [s("Each clean copy adds \\+?([\\d.]+)× mult to later words that day"), "每次無錯打完，當天之後的字都 +$1×。"],
    [s("Apply (Well Worn|Premium|Compound Word|Well Worn and Compound Word) to (?:up to )?(\\d+) words"), (m) => `讓 ${m[2]} 個字獲得${m[1].split(" and ").map((x) => `「${FT_LOOKUP(x)?.[0] || x}」`).join("和")}。`],
    [s("Give (\\d+) words Premium and (\\d+)× draw weight"), "讓 $1 個字變成 Premium，出現率至少 $2×。"], [s("Give (\\d+) words (\\d+)× draw weight"), "讓 $1 個字的出現率至少 $2×。"],
    [s("Assign the first (.+) mark to a word"), (m) => `選一個字，固定拿到第一個「${FT_LOOKUP(m[1])?.[0] || m[1]}」標記。`],
    [s("Stack upgrades on a word without an edit limit"), "同一個字可以無限疊強化。"],
    // 新 Augment
    [s("Every (\\d+) streak steps, double your mult for (\\d+)s"), "連擊每 $1 下，接下來 $2 秒倍率變兩倍。"],
    [s("After a clean Premium word, add \\$(\\d+) base per word for (\\d+)s"), "無錯打完 Premium 字後，$2 秒內每個字基本價 +$1。"],
    [s("Clean repeats pay 2×, then 3×, then 4×"), "同一個字當天無錯重複打，依序付 2、3、4 倍。"],
    [s("Clean linked words carry their base price into the next link"), "綁定的字無錯打完，基本價會帶給下一個綁定的字。"],
    [s("Type up to (\\d+) more clean words after the timer runs out"), "時間到後，還能再打最多 $1 個無錯的字。"],
    [s("Type past the bell"), "鈴響後可以繼續打。"], [s("Stop at your first typo or when the ghost catches you"), "第一次打錯，或被幽靈追上就結束。"],
    // 訪客
    [s("I shuffle your words at the start and halfway to target"), "開場和達標一半時，會把你的字重新洗牌。"], [s("Pins and links won’t hold their places"), "固定開場和綁定的位置都會失效。"],
    [s("Assigned Reading also loses its spot"), "指定閱讀的位置也會失效。"], [s("Draw weights still count"), "出現率仍然有效。"], [s("The clock pauses for the shuffle"), "洗牌時會暫停計時。"], [s("Keep typing the word at the caret"), "照游標那個字繼續打就好。"],
    [s("Every (\\d+) prints, a spark zaps a word ahead"), "每打 $1 個字，火花會弄壞前面的一個字。"], [s("Watch the gap close"), "它會越來越近。"],
    [s("The next word stays put"), "下一個字不受影響。"], [s("The zapped copy pays nothing and costs no streak"), "被電到的字不給錢，也不會斷連擊。"], [s("Your catalogue is safe"), "型錄裡的字不會消失。"],
    // 教學
    [s("Print the bracketed words in order"), "依序打出括號框住的字。"], [s("Print them in order for an increasing bonus"), "依序打完，獎勵會越來越多。"], [s("The first reroll is earned at (\\d+%) of the day’s target"), (m) => `達到當天目標的 ${m[1]}，就能拿到第一次 reroll。`]
  );
}
Object.assign(FT_BADGE, { "window shopping": ["只看不買", "一次 reroll 都沒用過（夜市也算），就打到最後一位訪客。"] });
Object.assign(FT_QUOTE, { "pick a word. any word. now try to find it": "選一個字，隨便哪個都行。現在把它找出來。", "just testing the wiring. mind the sparks": "只是測一下線路，小心火花。" });

// ---------- 2.5.1：更正多 10 倍的金額；行業連鎖改成重複的字也算 ----------
Object.assign(FT_ROOM, {
  "bloom": ["綻放", "每天一次，bloom 所屬行業的每個字基本價 +10，整場累積。"],
  "sourdough": ["酸種麵團", "隨機讓一個餐館字基本價 +10，整場有效，還能再傳給別的字。"],
  "infinity": ["無限", "基本價從 10 開始，每打一次就翻倍，最多帶 320 到隔天。"]
});
FT_DICT["industry"][1] = "單字的分類（以前叫家族）。連續打同行業的字有額外收入，重複的字也算。";
FT_DICT["industry bonus"][1] = "連續打完同行業的字就加分，連越多字加越多，重複的字也算。";
FT_SENTENCES.unshift([/^Repeats count\.$/, "重複的字也算。"], [/^Print two words from this industry in a row for a bonus\.$/, "連續打兩個這個行業的字就有獎勵。"]);

// 圖鑑（Archive）：還沒收錄的格子只翻畫面上的提示，用原文對照，不能寫出是哪個字
const FT_PLATE = Object.fromEntries(Object.entries({
  "Something pulls the right words closer.": "有東西會把對的字拉近。", "That sounds familiar. Again.": "聽起來好耳熟。又來了。", "Weather a few mistakes.": "撐過幾次失誤。", "Look for a little gold.": "找找看哪裡有一點金色。",
  "Give the garden room to grow.": "給花園一點成長的空間。", "Some victories are a little too close.": "有些勝利贏得有點驚險。", "Give up something valuable.": "放棄一樣有價值的東西。", "Try your luck at the Night Market.": "到夜市試試手氣。",
  "Make a little room.": "騰出一點空間。", "Keep the line going.": "讓這一串繼續下去。", "Give it a little time.": "給它一點時間。", "Gold attracts gold.": "金子會吸引金子。",
  "Some things only grow in a crowded garden.": "有些東西只在擁擠的花園裡生長。", "There’s always one more letter.": "總是還有下一個字母。", "New orders take after the old ones.": "新訂單會像舊訂單。", "Good things come to those who wait.": "好事會留給願意等的人。",
  "Even an ending can be a beginning.": "結束也可以是開始。", "Three rules. One word.": "三條規則，一個字。", "Mistakes can pay.": "犯錯也能賺錢。", "Every industry has a part to play.": "每個行業都有自己的角色。",
  "Give each augment a voice.": "讓每個 Augment 都發聲。", "Dig down to the bare essentials.": "往下挖，只留最基本的。", "Better together.": "在一起更好。", "Finish the line.": "把這一行完成。", "Build a streak, lose it, then keep going.": "累積連擊，斷掉，然後繼續打。",
  "Look for a passage crowded with marks.": "找一段擠滿標記的文字。", "Something useful left on the cutting floor.": "被剪掉的東西裡，還有能用的。", "Start with a well stocked kitchen.": "從食材充足的廚房開始。", "Fill every slot.": "把每一格都填滿。",
  "Again. And again. And again.": "再一次，再一次，再一次。", "Leave a little time on the clock.": "讓時鐘留下一點時間。", "Closer than it looked.": "比看起來還驚險。", "Four colors in one line.": "一行裡有四種顏色。", "One Living Ink word leads to another.": "一個活墨字會帶出另一個。",
  "Type the Living Ink word correctly to file its plate.": "把那個活墨字正確打出來，就會收進圖鑑。", "Available at the Night Market.": "夜市買得到。",
  "Every Living Ink plate is filed.": "所有活墨字都收齊了。", "Print a Living Ink word to file its plate here.": "打出活墨字，就會收進這裡。",
  "In your next starting catalogue.": "下一場的起始型錄就會有它。", "The district clerk owed Old Man Cobb a favor.": "區公所的職員欠 Cobb 老頭一個人情。", "Reclaimed from a customer order.": "從客人的訂單裡回收來的。",
  "Graft Premium toast. Add bagel later and it gets Premium too. Both serve Diners.": "例子：嫁接有 Premium 的 toast，之後加入 bagel，它也會有 Premium，因為兩個都是餐館字。"
}).map(([k, v]) => [FT_PLATE_KEY(k), v]));
function FT_PLATE_KEY(t) { return t.toLowerCase().replace(/'/g, "’").replace(/\s+/g, " ").trim(); }
const FT_PLATE_TEXT = (t) => {
  const ivy = t.match(/^Ivy → grass\. The next day, Ivy.s bonus grows from \+\$(\d+) to \+\$(\d+) and grass gets \+\$(\d+)\.$/);
  return ivy ? `例子：打 ivy 再打 grass，隔天 ivy 的加成從 +${ivy[1]} 變成 +${ivy[2]}，grass 也會 +${ivy[3]}。` : FT_PLATE[FT_PLATE_KEY(t)];
};
const FT_PLATE_TITLE = { "unprinted": "還沒收錄", "no plates yet": "還沒有收藏", "case complete": "全部收齊" };

// 選單按鈕：畫面上有哪個才列哪個
const FT_MENU = {
  "resume": "繼續", "back to word choices": "回去選單字強化", "back to augments": "回去選 Augment", "back to word edit": "回去挑單字", "back to mods": "回去選難度詛咒",
  "back to mod": "回到難度詛咒說明", "back to practice": "回去練習", "back to visit": "回到訪客介紹", "back to results": "回到結算", "back to typing": "回去打字", "back to night market": "回到夜市", "back to shutter": "回到夜市門口", "back": "返回",
  "try another mod": "換一個難度詛咒練習", "catalogue": "看型錄", "restart run": "整場重來", "restart day": "這天重來", "restart tutorial": "教學重來", "leave run for hub": "放棄這場，回首頁"
};
