# context-check

입력창 바로 위 한 줄에 현재 대화의 컨텍스트 사용률(%)을 표시하는 읽기 전용 Claude Code mod입니다.
A read-only Claude Code mod that shows the conversation's context usage in one line above the prompt.

```
컨텍스트 7% | 구독 한도(별개): 5시간 55%, 7일 35%
```

- 갱신 시점: 세션 시작, 메인 대화의 각 턴 종료 (서브에이전트 턴 제외). 값은 직전 API 응답 기준입니다.
- 색상: 70% 이상 노랑(warning), 90% 이상 빨강(error).
- 값을 읽을 수 없으면 0%로 추정하지 않고 "정보 없음"으로 표시합니다.
- 구독 사용량 한도(5시간/7일 창)는 "구독 한도(별개)"로 따로 표시합니다.
- 외부 전송, 명령 실행 없음. 사용 API: `$.session.usage()`.

## Install

At the prompt of a terminal session:

```
/plugin install context-check --marketplace 0gnm0-afk/context-check
```

From a shell:

```
claude plugin install context-check --marketplace 0gnm0-afk/context-check
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `0gnm0-afk/context-check`, then Add plugin.
