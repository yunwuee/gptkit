<p align="center"><img src="icons/128.png" width="84" alt="GPTKit"></p>
<h1 align="center">GPTKit</h1>
<p align="center"><strong>简体中文</strong> · <a href="docs/README.zh-TW.md">繁體中文</a> · <a href="docs/README.en.md">English</a> · <a href="docs/README.ja.md">日本語</a> · <a href="docs/README.ko.md">한국어</a></p>
<p align="center">在 ChatGPT 网页里继续 Dot 对话，按任务选择模型、发送附件，随时找回上次的进度。</p>
<p align="center"><a href="https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip"><strong>下载 GPTKit.zip</strong></a> · <a href="docs/guide.md">使用指南</a> · <a href="https://github.com/yunwuee/gptkit/releases">发布记录</a> · <a href="https://github.com/yunwuee/gptkit/issues">反馈问题</a></p>

GPTKit 是一款独立的 Chrome / Edge 扩展。登录 ChatGPT 并确认侧栏有 **dot** 入口后，就可以在同一个标签页里派发任务、查看结果、继续追问。无需 API Key 或本地服务器。项目与 OpenAI 无隶属关系。

## 第一次使用

1. 下载并解压 [GPTKit.zip](https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip)，把文件夹放在长期保留的位置。
2. 打开 Edge 的 `edge://extensions/` 或 Chrome 的 `chrome://extensions/`，开启开发人员模式。选择“加载解压缩的扩展”，选中包含 `manifest.json` 的目录。
3. 刷新 [ChatGPT](https://chatgpt.com/)，在空白页点 **聊天**，或点左侧 **对话** 旁的 **＋**。输入任务，按 Enter 发送。选择 **工作** 可回到网页原生输入框。

> **升级旧版**　先导出重要记录。将新版文件覆盖到原扩展目录，再点“重新加载”并刷新网页。不要先卸载或更换目录，否则本机记录可能无法找回。

## 在对话里安排任务

- **按对话选择模型。** 点击输入框右侧的强度标签，拖动滑杆调整推理强度，点击型号切换模型。通过“＋ → 并行数量”选择 1–4 个子代理。实际可用的型号和工具取决于 Dot 和账号权限。
- **接续之前的工作。** 在左侧搜索标题或正文，点击记录继续追问。对话会记住各自的设置。标题菜单支持重命名、复制与导出 Markdown。
- **发送图片与文档。** 可用 Ctrl + V 粘贴截图，将文件拖入页面，或通过“＋”选择文件。发送前可以查看和移除附件。每条最多 8 个，单个 16 MB，合计 24 MB，网页可能另有限制。

<table>
<tr><th width="50%">选择子代理模型</th><th width="50%">在当前页面查看回答</th></tr>
<tr><td valign="top"><img src="docs/images/models.png" alt="在聊天输入框中选择模型和旧版模型"></td><td valign="top"><img src="docs/images/conversation.png" alt="用户提问、子代理回复和后续输入框"></td></tr>
</table>

## 新版本提醒与在线更新

点击工具栏的 GPTKit 图标即可查看版本号。**新版本提醒默认开启**。ChatGPT 标签页在前台并获得焦点时，扩展会检查 GitHub 版本，成功结果缓存 12 小时。关闭提醒会停用自动检查，仍可点 **检查更新**。

<table>
<tr><th width="50%">工具栏开关</th><th width="50%">网页更新提示（版本号为示例）</th></tr>
<tr><td align="center"><img src="docs/images/toolbar.png" width="310" alt="查看当前版本与新版本提醒开关"></td><td align="center"><img src="docs/images/reminder.png" width="350" alt="新版本可选跳过、稍后提醒或在线更新"></td></tr>
</table>

**稍后提醒** 和关闭按钮会将通知推迟 24 小时。**跳过此版本** 只对当前版本生效。

从 **v2.8.0** 起，发现新版时可直接更新。图中的 v2.9.0 仅为演示。

1. 点击网页提醒或工具栏弹窗中的 **在线更新**，等待扩展验证发布签名和文件完整性。
2. 保存草稿，等当前任务结束。保持浏览器开发者模式开启，点 **选择原安装目录并更新**，选择当前加载的 GPTKit 文件夹并允许写入。
3. 扩展会替换有变化的程序文件并重新加载。刷新 ChatGPT 页面即可使用新版。

<p align="center"><img src="docs/images/installer.png" width="440" alt="签名已验证，等待选择原安装目录（更新示例）"></p>

> **v2.7.0 用户需先手动升级一次。** 浏览器限制目录写入时也可使用上方的手动升级方法。扩展不会在后台自行安装。[查看更新与故障处理指南](docs/guide.md)

## 数据与权限

本机对话、快照和文件保存在当前浏览器配置里，同一配置切换账号仍可见。发送任务会将文字、近期上下文和选定附件交给网页 Dot，可能产生用量或触发工具操作。删除本机记录不会删除 Dot 中的副本。检查更新只查询本仓库公开的版本信息。在线更新从本仓库下载签名清单和变更文件，不向 GitHub 发送对话、附件或登录凭据。

扩展依赖网页的 Dot 入口和内嵌能力。遇到超时，请先确认 Dot 是否已经收到任务，避免重复提交。[了解权限、附件和故障处理](docs/guide.md)
