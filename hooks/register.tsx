// context-check: 현재 대화의 컨텍스트 사용률을 입력창 위 한 줄에 표시한다.
// 읽기 전용: $.session.usage()(무료 호출, 상태줄과 같은 수치)만 읽는다.
// 외부 전송, 명령 실행 없음.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Snapshot } from '../types'

const snap = atom({ plugin: 'context-check', key: 'snap' } as const, null)

const LIMIT_NAMES: Record<string, string> = {
  five_hour: '5시간',
  seven_day: '7일',
  spend_limit: '지출',
}



function isNum(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n)
}

function contextText(s: Snapshot | null): string {
  if (s === null || !isNum(s.percent)) return '컨텍스트: 정보 없음'
  return `컨텍스트 ${s.percent}%`
}

function limitsText(s: Snapshot | null): string {
  if (s === null || s.limits.length === 0) return '구독 한도(별개): 정보 없음'
  const parts = s.limits.map(l => `${LIMIT_NAMES[l.kind] ?? l.kind} ${l.percentUsed}%`)
  return `구독 한도(별개): ${parts.join(', ')}`
}

function levelColor(s: Snapshot | null): 'error' | 'warning' | undefined {
  if (s === null || !isNum(s.percent)) return undefined
  if (s.percent >= 90) return 'error'
  if (s.percent >= 70) return 'warning'
  return undefined
}

async function refresh($: EngineInterface, source: Snapshot['source']) {
  let next: Snapshot | null = null
  try {
    const u = await $.session.usage()
    next = {
      tokens: u.context.tokens,
      window: u.context.window,
      percent: u.context.percent,
      limits: (u.rateLimits ?? []).map(r => ({ kind: r.kind, percentUsed: r.percentUsed })),
      source,
    }
  } catch {
    next = null // 읽지 못하면 0%로 추정하지 않고 '정보 없음'
  }
  await update($, snap, () => next)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    $.ui.status(undefined) // 이전 버전이 남긴 상태 줄 지우기 (VS Code 중복 표시 방지)
    await refresh($, 'session-start')
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    // 메인 대화의 턴만: 서브에이전트(agentId 있음)는 무시
    if (e.agentId === undefined) await refresh($, 'turn')
    return result
  })

  on('session.attach', async ($, e, next) => {
    const result = await next(e)
    await refresh($, 'session-start')
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const s = await read($, snap)
    const { Box, Text } = $.ui.resolve(e)
    const color = levelColor(s)

    return (
      <Box>
        <Text color={color} weight={color ? 'bold' : undefined} dimColor={color === undefined}>
          {contextText(s)}
        </Text>
        <Text dimColor> | {limitsText(s)}</Text>
      </Box>
    )
  })
}
