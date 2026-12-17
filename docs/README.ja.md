<p align="center"><img src="../icons/128.png" width="84" alt="GPTKit"></p>
<h1 align="center">GPTKit</h1>
<p align="center"><a href="../README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <strong>日本語</strong> · <a href="README.ko.md">한국어</a></p>
<p align="center">ChatGPT の画面で Dot との会話を再開し、タスクに合わせてモデルを選び、ファイルを添付できます。</p>
<p align="center"><a href="https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip"><strong>GPTKit.zip をダウンロード</strong></a> · <a href="guide.md">使い方（中国語）</a> · <a href="https://github.com/yunwuee/gptkit/releases">リリース履歴</a> · <a href="https://github.com/yunwuee/gptkit/issues">問題を報告</a></p>

GPTKit は Chrome と Edge 向けの独立した拡張機能です。ChatGPT にログインし、サイドバーに **dot** が表示されることを確認してください。同じタブでタスクを依頼し、回答を読んで追加の質問ができます。API キーやローカルサーバーは不要です。OpenAI の公式製品ではありません。

## 初期設定

1. [GPTKit.zip](https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip) をダウンロードし、今後も使うフォルダーに展開します。
2. `chrome://extensions/` または `edge://extensions/` でデベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」から `manifest.json` があるフォルダーを選びます。
3. [ChatGPT](https://chatgpt.com/) を再読み込みします。新規画面の **Chat** またはサイドバーの **Chats** の横にある **＋** を押し、タスクを入力して Enter キーで送信します。**Work** では ChatGPT 標準の入力欄とモデル選択を使えます。どちらのモードからもローカルの会話を開けます。

## Dot にタスクを依頼する

- **会話ごとに設定。** 入力欄の推論レベルをクリックすると、スライダーで強度を調整できます。上のモデル名を押すとモデルを変更できます。**＋ → Parallel agents** で 1～4 個のサブエージェントを選択します。利用できるモデルやエージェント、ツールは Dot とアカウントの権限によって異なります。
- **会話を再開。** タイトルや本文から検索し、前回の続きから作業できます。名前の変更や Markdown への書き出しにも対応しています。添付ファイルの内容は書き出されません。
- **ファイルを添付。** Ctrl + V で画像を貼り付けるか、ファイルをドロップするか、**＋** から選択します。送信前にプレビューと削除ができます。1 回につき最大 8 件、1 件 16 MB、合計 24 MB までです。サイト側の制限も適用されます。

<table>
<tr><th width="50%">モデルの選択</th><th width="50%">回答と追加の質問</th></tr>
<tr><td align="center" valign="top"><img src="images/models.png" alt="モデルの選択"></td><td align="center" valign="top"><img src="images/conversation.png" alt="回答と追加の質問"></td></tr>
</table>

## 更新通知とオンライン更新

ツールバーの GPTKit アイコンから **Update reminders** を切り替えます。初期設定はオンです。ChatGPT のタブが手前にあり、フォーカスされているときに GitHub を確認し、成功した結果を 12 時間保存します。オフでも **Check for updates** で手動確認できます。**Later** または閉じるボタンで通知を 24 時間延期し、**Skip version** で今回のバージョンだけをスキップできます。

v2.8.0 以降は、通知またはツールバーから **Update online** を選ぶと、署名と各ファイルのハッシュを検証します。下書きを保存し、実行中のタスクが終わるまで待ちます。デベロッパー モードはオンのまま、元のインストール先を選び、書き込みを許可してください。拡張機能が更新され再読み込みされたら、ChatGPT のページを再読み込みします。画像内の v2.9.0 は表示例です。

<table>
<tr><th width="50%">ツールバーの設定</th><th width="50%">更新通知の例</th></tr>
<tr><td align="center" valign="middle"><img src="images/toolbar.png" width="310" alt="ツールバーの設定"></td><td align="center" valign="middle"><img src="images/reminder.png" width="350" alt="更新通知の例"></td></tr>
</table>

<p align="center"><img src="images/installer.png" width="440" alt="更新の確認画面（例）"></p>

> **v2.7.0 からの移行と手動更新**　大切な会話を書き出してから、新しい ZIP を元のフォルダーに上書き展開します。拡張機能と ChatGPT のページを順に再読み込みします。ブラウザーが書き込みを許可しない場合もこの方法を使えます。アンインストールやフォルダーの移動により、履歴にアクセスできなくなることがあります。

## データとプライバシー

会話、スナップショット、ファイルはブラウザーのプロファイルに保存されます。同じプロファイルで ChatGPT のアカウントを切り替えても閲覧できます。タスクを送ると、メッセージ、直近の会話、選択した添付ファイルが Dot に渡ります。利用枠を消費したり、ツールが実行されたりする場合があります。ローカルの履歴を削除しても Dot 側のコピーは残ります。タイムアウト時は再送前に Dot の履歴を確認してください。

更新の確認では公開バージョン情報のみを照会します。インストール時にはこのリポジトリから署名済みの一覧と変更されたファイルを取得します。会話、添付ファイル、ログイン情報は GitHub に送信しません。
