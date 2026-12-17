<p align="center"><img src="../icons/128.png" width="84" alt="GPTKit"></p>
<h1 align="center">GPTKit</h1>
<p align="center"><a href="../README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <strong>한국어</strong></p>
<p align="center">ChatGPT 화면에서 Dot 대화를 이어 가고, 작업에 맞는 모델을 고르거나 파일을 보낼 수 있습니다.</p>
<p align="center"><a href="https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip"><strong>GPTKit.zip 다운로드</strong></a> · <a href="guide.md">사용 안내서(중국어)</a> · <a href="https://github.com/yunwuee/gptkit/releases">릴리스 내역</a> · <a href="https://github.com/yunwuee/gptkit/issues">문제 신고</a></p>

GPTKit은 Chrome과 Edge용 독립 확장 프로그램입니다. ChatGPT에 로그인한 뒤 사이드바에 **dot**이 표시되는지 확인하세요. 같은 탭에서 작업을 요청하고 결과를 확인한 다음 질문을 이어 갈 수 있습니다. API 키나 로컬 서버는 필요하지 않습니다. OpenAI의 공식 제품이 아닙니다.

## 시작하기

1. [GPTKit.zip](https://github.com/yunwuee/gptkit/releases/latest/download/GPTKit.zip)을 내려받아 계속 사용할 폴더에 압축을 풉니다.
2. `chrome://extensions/` 또는 `edge://extensions/`에서 개발자 모드를 켭니다. **압축해제된 확장 프로그램을 로드합니다**를 선택하고 `manifest.json`이 있는 폴더를 지정합니다.
3. [ChatGPT](https://chatgpt.com/)를 새로 고칩니다. 새 대화 화면에서 **Chat**을 누르거나 사이드바 **Chats** 옆의 **＋**를 누릅니다. 내용을 입력하고 Enter 키로 보냅니다. **Work**에서는 ChatGPT의 기존 입력창과 모델 메뉴를 사용합니다. 두 모드 모두 로컬 대화 목록을 열 수 있습니다.

## Dot 사용하기

- **대화별 설정.** 입력창의 추론 강도를 눌러 슬라이더를 조절합니다. 슬라이더 위의 모델 이름을 누르면 모델을 바꿀 수 있습니다. **＋ → Parallel agents**에서 하위 에이전트를 1~4개 선택합니다. 사용할 수 있는 모델, 에이전트, 도구는 Dot과 계정 권한에 따라 달라집니다.
- **대화 이어 가기.** 제목이나 내용으로 검색해 이전 대화를 열 수 있습니다. 이름을 바꾸거나 Markdown으로 내보낼 수도 있습니다. 내보낸 문서에는 첨부 파일의 내용이 포함되지 않습니다.
- **파일 첨부.** Ctrl + V로 이미지를 붙여넣거나 파일을 페이지로 끌어 놓으세요. **＋**로 선택할 수도 있습니다. 보내기 전에 미리 보거나 삭제할 수 있습니다. 메시지당 최대 8개, 파일당 16 MB, 합계 24 MB까지 지원합니다. 사이트의 추가 제한이 적용될 수 있습니다.

<table>
<tr><th width="50%">모델 선택</th><th width="50%">답변 확인과 후속 질문</th></tr>
<tr><td align="center" valign="top"><img src="images/models.png" alt="모델 선택"></td><td align="center" valign="top"><img src="images/conversation.png" alt="답변 확인과 후속 질문"></td></tr>
</table>

## 새 버전 알림과 온라인 업데이트

도구 모음에서 GPTKit 아이콘을 눌러 **Update reminders**를 켜거나 끕니다. 기본값은 켜짐입니다. ChatGPT 탭이 화면에 표시되고 포커스가 있을 때 GitHub를 확인합니다. 확인에 성공한 결과는 12시간 동안 보관합니다. 알림을 꺼도 **Check for updates**로 직접 확인할 수 있습니다. **Later**를 누르거나 알림을 닫으면 24시간 후에 다시 알립니다. **Skip version**은 해당 버전만 건너뜁니다.

v2.8.0부터 알림이나 도구 모음에서 **Update online**을 선택하면 서명과 파일 해시를 확인합니다. 초안을 저장하고 실행 중인 작업이 끝날 때까지 기다리세요. 개발자 모드를 켠 상태에서 원래 설치 폴더를 선택하고 쓰기를 허용하세요. 업데이트 후 확장 프로그램이 다시 로드되면 ChatGPT 페이지를 새로 고칩니다. 이미지의 v2.9.0은 예시입니다.

<table>
<tr><th width="50%">도구 모음 설정</th><th width="50%">새 버전 알림 예시</th></tr>
<tr><td align="center" valign="middle"><img src="images/toolbar.png" width="310" alt="도구 모음 설정"></td><td align="center" valign="middle"><img src="images/reminder.png" width="350" alt="새 버전 알림 예시"></td></tr>
</table>

<p align="center"><img src="images/installer.png" width="440" alt="설치 확인 화면 예시"></p>

> **v2.7.0에서 업그레이드하거나 수동으로 업데이트하기**　중요한 대화를 먼저 내보내세요. 최신 ZIP 파일을 기존 폴더에 덮어쓰고 확장 프로그램을 다시 로드한 뒤 ChatGPT를 새로 고칩니다. 브라우저가 쓰기를 차단할 때도 이 방법을 사용할 수 있습니다. 확장 프로그램을 제거하거나 폴더를 옮기면 기록에 접근하지 못할 수 있습니다.

## 데이터와 개인정보

대화, 스냅샷, 파일은 현재 브라우저 프로필에 저장됩니다. 같은 프로필에서 ChatGPT 계정을 바꿔도 이 기록이 보입니다. 작업을 보내면 메시지, 최근 대화 내용과 선택한 첨부 파일이 Dot으로 전달됩니다. 사용량이 차감되거나 도구가 실행될 수 있습니다. 로컬 기록을 삭제해도 Dot에 전송한 사본은 남습니다. 응답 시간이 초과되면 다시 보내기 전에 Dot에서 수신 여부를 확인하세요.

버전 확인 시 공개된 릴리스 정보만 조회합니다. 설치 시 이 저장소에서 서명된 목록과 변경된 파일을 다운로드합니다. 대화 내용, 첨부 파일, 로그인 정보는 GitHub로 전송하지 않습니다.
