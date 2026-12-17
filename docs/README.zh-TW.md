<p align="center"><img src="../icons/128.png" width="84" alt="GPTKit"></p>
<h1 align="center">GPTKit</h1>
<p align="center"><a href="../README.md">简体中文</a> · <strong>繁體中文</strong> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a></p>
<p align="center">直接在 ChatGPT 網頁延續 Dot 對話，依任務選擇模型、傳送附件，隨時接續上次的進度。</p>
<p align="center"><a href="https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip"><strong>下載 GPTKit.zip</strong></a> · <a href="guide.md">使用指南（簡中）</a> · <a href="https://github.com/yunwuee/gptkit/releases">版本紀錄</a> · <a href="https://github.com/yunwuee/gptkit/issues">回報問題</a></p>

GPTKit 是一款獨立的 Chrome 與 Edge 擴充功能。登入 ChatGPT，確認側邊欄有 **dot** 入口後，就能在同一個分頁指派任務、查看回覆並繼續提問。無須 API 金鑰或本機伺服器。本專案與 OpenAI 無隸屬關係。

## 開始使用

1. 下載並解壓縮 [GPTKit.zip](https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip)，將資料夾放在日後會保留的位置。
2. 開啟 `chrome://extensions/` 或 `edge://extensions/`，啟用開發人員模式。選擇「載入未封裝項目」，指定包含 `manifest.json` 的資料夾。
3. 重新整理 [ChatGPT](https://chatgpt.com/)。在空白頁選擇「聊天」，或按側邊欄「對話」旁的 **＋**，輸入任務後按 Enter 傳送。「工作」模式保留網頁原有的輸入框與模型選單。兩種模式都能開啟本機對話。

## 在對話中安排任務

- **個別設定。** 點選輸入框右側的推理強度，拖曳滑桿調整，或按上方的型號切換模型。從「＋ → 並行數量」選擇 1–4 個子代理。實際可用的模型、代理與工具取決於 Dot 和帳號權限。
- **接續對話。** 依標題或內文搜尋，點選紀錄繼續提問。可重新命名或匯出 Markdown，匯出檔不含附件內容。
- **附加檔案。** 用 Ctrl + V 貼上截圖、拖放檔案或按 **＋** 選取。傳送前可預覽或移除。每則訊息最多 8 個檔案，單檔 16 MB，合計 24 MB。網頁可能另有限制。

<table>
<tr><th width="50%">選擇模型</th><th width="50%">在同一頁查看回覆</th></tr>
<tr><td align="center" valign="top"><img src="images/models.png" alt="選擇模型"></td><td align="center" valign="top"><img src="images/conversation.png" alt="在同一頁查看回覆"></td></tr>
</table>

## 版本提醒與線上更新

點選工具列的 GPTKit 圖示即可切換「新版本提醒」，預設為開啟。當 ChatGPT 分頁顯示在前景且有焦點時，擴充功能會查詢 GitHub，成功結果快取 12 小時。關閉後仍可手動檢查更新。選擇「稍後提醒」或關閉提示可延後 24 小時。「略過此版本」只對這一版生效。

從 v2.8.0 起，可在通知或工具列選擇「線上更新」。程式會驗證簽章並核對檔案雜湊值。請先儲存草稿、等待任務結束，並保持開發人員模式開啟。選擇原安裝資料夾並允許寫入後，擴充功能會原地更新並重新載入。最後請重新整理 ChatGPT。圖中的 v2.9.0 僅為示例。

<table>
<tr><th width="50%">工具列開關</th><th width="50%">新版本通知（範例）</th></tr>
<tr><td align="center" valign="middle"><img src="images/toolbar.png" width="310" alt="工具列開關"></td><td align="center" valign="middle"><img src="images/reminder.png" width="350" alt="新版本通知（範例）"></td></tr>
</table>

<p align="center"><img src="images/installer.png" width="440" alt="驗證並安裝更新（範例）"></p>

> **從 v2.7.0 升級或手動更新**　請先匯出重要對話。將新版 ZIP 解壓縮至原資料夾並覆蓋，重新載入擴充功能，再重新整理 ChatGPT。瀏覽器若限制寫入，也可使用此方式。移除擴充功能或變更路徑可能導致本機紀錄無法存取。

## 資料與隱私

對話、快照和檔案保存在瀏覽器設定檔中。同一設定檔切換 ChatGPT 帳號後仍能看見。傳送任務時，文字、近期對話內容與所選附件會交給 Dot，可能耗用額度或執行工具。刪除本機紀錄不會刪除 Dot 的副本。若發生逾時，請先確認 Dot 是否已收到任務。

檢查更新只會查詢本專案的公開版本資訊。線上更新時會從儲存庫下載已簽署的清單與變更的檔案。對話、附件與登入憑證不會傳送至 GitHub。
