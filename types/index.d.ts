/** 직전 API 응답 기준으로 읽은 컨텍스트·구독 사용량 스냅샷. */
export type Snapshot = {
  /** 직전 응답의 입력 토큰 수. 응답이 아직 없으면 없음. */
  tokens?: number
  /** 모델의 컨텍스트 창 크기(토큰). */
  window?: number
  /** tokens / window, 0~100 정수. 없으면 '정보 없음'. */
  percent?: number
  /** 구독 사용량 한도 창 (컨텍스트와 별개). */
  limits: { kind: string; percentUsed: number }[]
  /** 언제 읽었는지: 세션 시작 또는 메인 턴 종료. */
  source: 'session-start' | 'turn'
}

declare module 'claude-code' {
  interface PluginState {
    'context-check': { snap: Snapshot | null }
  }
}
