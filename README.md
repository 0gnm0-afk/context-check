# context-check

Claude Code 입력창 바로 위 한 줄에 지금 대화의 컨텍스트 사용률을 보여 주는 읽기 전용 mod입니다.

```
컨텍스트 7% | 구독 한도(별개): 5시간 55%, 7일 35%
```

> **30초 요약**
> - **문제:** 대화가 길어질수록 컨텍스트 창(context window)이 찹니다. 지금 얼마나 찼는지 입력창 바로 위에서 보고 싶었습니다.
> - **한 일:** 컨텍스트 사용률과 구독 사용량 한도(5시간·7일)를 한 줄에 나란히, 서로 다른 값으로 구분해 보여 줍니다.
> - **제가 정한 것:** 보여 줄 위치와 색 기준, 값이 없을 때 0%로 추정하지 않기, 읽기 전용으로만 만들기, 실제 화면을 보고 줄인 표시 형식([아래 표](#만들면서-되돌린-결정)).
> - **근거:** [커밋](https://github.com/0gnm0-afk/context-check/commit/fe90e3f4df7d55926fb6c4ef612c4f9272d381a6) · [구현 코드](hooks/register.tsx)

이 mod를 2026-11-16에 만들어 PC에서 쓰다가 2026-11-30에 공개했습니다. 같은 방식으로 나중에 만든 mod로 채팅 옆에 폴더 트리를 띄우는 [folder-tree](https://github.com/0gnm0-afk/folder-tree)가 있습니다.

## 무엇을 하나

- **컨텍스트 사용률:** 직전 API 응답 기준으로 컨텍스트 창이 몇 % 찼는지 보여 줍니다.
- **구독 한도(별개):** 5시간·7일 창의 구독 사용량을 따로 붙여, 컨텍스트 사용률과 헷갈리지 않게 합니다.
- **색:** 70% 이상이면 경고색(노랑), 90% 이상이면 오류색(빨강) 굵은 글씨로 바뀝니다. 테마의 색을 그대로 씁니다.
- **정보 없음:** 값을 읽지 못하면 0%로 추정하지 않고 `컨텍스트: 정보 없음`으로 표시합니다.
- **갱신 시점:** 세션 시작·세션 재연결 때, 그리고 메인 대화의 턴이 끝날 때마다 갱신합니다. 서브에이전트 턴은 무시합니다.
- **읽기 전용:** `$.session.usage()` 하나만 읽습니다. 외부로 보내거나 명령을 실행하지 않고, `/compact`도 부르지 않습니다.

## 설치

터미널 세션의 입력창에서:

```
/plugin install context-check --marketplace 0gnm0-afk/context-check
```

마켓플레이스 추가를 물으면 `y`를 누르고 범위를 고릅니다. 사용자 범위(user scope)로 설치하면 모든 세션에서 불러옵니다.

셸에서:

```
claude plugin install context-check --marketplace 0gnm0-afk/context-check
```

데스크톱 앱처럼 `/plugin`이 안 되는 곳에서는 입력창 옆 + → Plugins → Add marketplace에 `0gnm0-afk/context-check`를 넣고 Add plugin을 누릅니다.

## 만든 방식

요구사항과 구현 조건을 제가 먼저 글로 정리해 Claude Code에 맡겼습니다. 그 뒤 실제 화면을 보고 표시를 한 번, 조건 문구를 한 번 고쳤습니다.

| 제가 정한 것 | Claude Code가 한 일 |
| --- | --- |
| 위치: 입력창 바로 위 한 줄 | 현재 버전의 mod 안내서와 타입 정의를 읽고 쓸 수 있는 API 확인 |
| 색 기준: 70% 노랑, 90% 빨강 | 이벤트 연결(세션 시작·턴 종료·재연결)과 화면 그리기 구현 |
| 값이 없으면 `정보 없음`, 0%로 추정하지 않기 | `claude plugin validate`(오류 없음, 작성자 정보 없음 경고 1건)와 타입 검사 통과 확인 |
| 컨텍스트 사용률과 구독 한도를 구분하기 | 사용자 범위 설치로 D: 아래 어느 폴더에서 열어도 보이게 설정 |
| 읽기 전용: 외부 전송·명령 실행 없음 | 화면 캡처를 보고 VS Code 중복 표시 원인 찾기 |
| Claude Code 앱과 VS Code 어디서든 보이게 | |

## 만들면서 되돌린 결정

| 처음 형태 | 처음 낸 쪽 | 결과 | 바꾼 형태 |
| --- | --- | --- | --- |
| VS Code에서는 입력창 아래 상태 줄에 같은 내용을 한 번 더 표시 | Claude Code(타입 정의에 VS Code는 입력창 위 줄을 그리지 않는다고 적혀 있어서) | 실제로는 VS Code도 입력창 위 줄을 그려서 같은 내용이 두 번 보임 | 상태 줄을 지우고, 세션 시작 때 이전 버전이 남긴 상태 줄도 지움 |
| `컨텍스트 42% · 84,000 / 200,000 토큰 (직전 응답 기준) \| 구독 한도(별개): 5시간 23% · 7일 10%` | 저(토큰 수와 '직전 응답 기준' 표시를 요청) | 실제 화면을 보고 제가 줄이기로 함 | `컨텍스트 7% \| 구독 한도(별개): 5시간 55%, 7일 35%` |
| 설명서·주석에 '자동 /compact 없음'을 명시 | 저(구현 조건으로 요청) | compact를 쓰기로 하면서 제가 이 조건을 빼 달라고 함 | 문구만 지움. mod에는 처음부터 compact를 부르는 코드가 없음 |

## 확인한 것과 한계

- **확인:** `claude plugin validate`와 타입 검사를 통과했습니다. Claude Code 데스크톱 앱과 VS Code의 화면 캡처를 보고 고쳤고, 그 뒤로 PC에서 쓰고 있습니다.
- **직전 응답 기준:** 턴이 끝날 때 직전 API 응답 기준 값을 읽습니다. 답변이 나오는 동안에는 앞 턴의 값이 그대로 보입니다.
- **첫 응답 전:** 세션을 막 열었을 때는 아직 응답이 없어 `정보 없음`으로 보일 수 있습니다.
- **설문이 뜰 때:** 같은 자리에 앱의 설문이 뜨면 이 줄은 잠시 비켜 줍니다.

## 구조

```
.claude-plugin/
  plugin.json        이름·버전·설명
  marketplace.json   이 저장소를 마켓플레이스로 쓰기 위한 설정
hooks/
  hooks.json         불러올 모듈 목록
  register.tsx       사용률 읽기와 한 줄 그리기
types/index.d.ts     mod 상태 타입
```

## English summary

A read-only Claude Code mod that shows how full the conversation's context window is, in one line above the prompt, next to the subscription usage limits (5-hour, 7-day) labeled as separate values. It turns yellow at 70% and red at 90%, shows "정보 없음" (no data) instead of guessing 0%, and updates at session start and after each main-conversation turn. It reads only `$.session.usage()`: no network calls, no commands, no `/compact`.
