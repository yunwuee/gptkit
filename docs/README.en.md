<p align="center"><img src="../icons/128.png" width="84" alt="GPTKit"></p>
<h1 align="center">GPTKit</h1>
<p align="center"><a href="../README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <strong>English</strong> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a></p>
<p align="center">Pick up a Dot conversation in ChatGPT, choose a model for the task and send files without leaving the page.</p>
<p align="center"><a href="https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip"><strong>Download GPTKit.zip</strong></a> · <a href="guide.md">Guide in Chinese</a> · <a href="https://github.com/yunwuee/gptkit/releases">Releases</a> · <a href="https://github.com/yunwuee/gptkit/issues">Report an issue</a></p>

GPTKit is an independent Chrome and Edge extension. Sign in to ChatGPT and check that **dot** appears in the sidebar. You can then send tasks and read replies in the same tab. No API key or local server is required. GPTKit is not affiliated with OpenAI.

## Get started

1. Extract [GPTKit.zip](https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip) to a folder you intend to keep.
2. Open `chrome://extensions/` or `edge://extensions/`, turn on **Developer mode**, select **Load unpacked** and choose the folder containing `manifest.json`.
3. Refresh [ChatGPT](https://chatgpt.com/). On a blank page select **Chat**, or click **＋** next to **Chats** in the sidebar. Press Enter to send. **Work** keeps ChatGPT’s built-in composer and model controls. Your local chats are accessible in both modes.

## Work with Dot

- **Per-chat settings.** Click the reasoning level in the composer to adjust it. Click the model name above the slider to switch models. Under **＋ → Parallel agents**, select 1–4 agents. Available models, agents and tools depend on Dot and your account.
- **History.** Search by title or message, reopen a chat or export it as Markdown. Exports omit attachment contents.
- **Attachments.** Paste screenshots with Ctrl + V, drop files on the page or use **＋**. Preview or remove them before sending. Each message supports up to 8 files, 16 MB per file and 24 MB combined. The site may impose additional limits.

<table>
<tr><th width="50%">Choose a model</th><th width="50%">Read a reply and continue the chat</th></tr>
<tr><td align="center" valign="top"><img src="images/models.png" alt="Choose a model"></td><td align="center" valign="top"><img src="images/conversation.png" alt="Read a reply and continue the chat"></td></tr>
</table>

## Update GPTKit

**Update reminders** are on by default. When a ChatGPT tab is visible and focused, GPTKit checks GitHub and caches a successful result for 12 hours. Turn reminders off in the toolbar popup to stop automatic checks. **Check for updates** still works. **Later** and closing the notice defer it for 24 hours. **Skip version** only skips that release.

Starting with v2.8.0, select **Update online** in the notice or toolbar popup. GPTKit checks the release signature and file hashes. Save drafts, finish running tasks and keep developer mode on. Select the original installation folder and approve write access. GPTKit updates the extension files in place and reloads. Refresh ChatGPT afterward. The screenshots use v2.9.0 as an example.

<table>
<tr><th width="50%">Toolbar switch</th><th width="50%">Update notice (example)</th></tr>
<tr><td align="center" valign="middle"><img src="images/toolbar.png" width="310" alt="Toolbar switch"></td><td align="center" valign="middle"><img src="images/reminder.png" width="350" alt="Update notice (example)"></td></tr>
</table>

<p align="center"><img src="images/installer.png" width="440" alt="Verify and install an update (example)"></p>

> **Upgrading from v2.7.0 or updating manually?** Export important chats first. Extract the latest ZIP into the original folder, reload the extension and refresh ChatGPT. Use this method if the browser blocks writing. Uninstalling or moving the folder can make local history inaccessible.

## Data and privacy

Chats, snapshots and files are stored in the browser profile. Other ChatGPT accounts in that profile can see them. Sending a task passes the message, recent context and selected attachments to Dot and may consume quota or run tools. Deleting local records leaves Dot’s copies intact. Check Dot before retrying a timed-out task.

Update checks request public project information only. Installation downloads signed release metadata and changed files from this repository. No chat content, attachments or login credentials are sent to GitHub.
