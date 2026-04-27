# AgentBongocat Speech Bubble Chat UI — Requirements Brief

## Executive Summary

캐릭터 마우스 hover 시 채팅 버튼을 노출하고, 클릭 시 말풍선 형태의 채팅 UI를 띄워 사용자가 직접 타이핑할 수 있게 한다. AI 응답 또한 캐릭터 머리 위 말풍선으로 표시한다. 기존 분리 윈도우(채팅 패널) 대신 캐릭터와 통합된 인터랙션을 제공하는 방식이다.

## User Goals

- 캐릭터와 자연스럽게 대화하는 느낌의 채팅 경험
- 별도 창 없이 캐릭터 근처에서 바로 대화 가능
- AI 응답이 캐릭터의 "말"처럼 보이는 시각적 연결감

## Feasibility Analysis

### 결론: 접근 방식은 유효하나, 하이브리드 설계 필요

말풍선 채팅 UI는 **짧은 대화에는 탁월하지만, 긴 응답/대화 이력에는 한계**가 있다. 아래 분석을 기반으로 하이브리드 접근을 권장한다.

---

## Strengths (강점)

| # | 강점 | 근거 |
|---|------|------|
| 1 | **몰입감 있는 캐릭터 중심 UX** | 말풍선은 "캐릭터가 말하고 있다"는 직관적 메타포 제공 |
| 2 | **사용자 제어 기반 인터랙션** | hover → 버튼 → 클릭의 3단계 진입은 Clippy의 실패(강제 개입)를 피함 |
| 3 | **기존 아키텍처와 호환** | 메뉴 UI와 동일한 방식으로 윈도우 확장/축소 가능 (이미 구현됨) |
| 4 | **검증된 패턴** | Desktop Pet Copilot (Tauri V2) 프로젝트에서 캐릭터 위 RPG 스타일 말풍선 + 채팅이 성공적으로 구현됨 |
| 5 | **단일 초점** | 별도 창 관리 없이 캐릭터 주변에서 모든 인터랙션 완결 |

## Risks & Constraints (위험 및 제약)

| # | 위험 | 영향도 | 완화 방안 |
|---|------|--------|-----------|
| 1 | **긴 응답 처리** | High | 코드 블록, 마크다운, 긴 텍스트는 말풍선에 담기 어려움 → 일정 길이 초과 시 확장 패널로 전환 |
| 2 | **대화 이력 스크롤** | Medium | 말풍선은 최근 메시지만 표시, 전체 이력은 별도 뷰로 접근 |
| 3 | **투명 윈도우 내 텍스트 입력** | Medium | 말풍선 자체에 불투명 배경을 넣으면 입력/가독성 문제 없음 (Electron 지원) |
| 4 | **윈도우 동적 리사이징 빈도** | Low | 메뉴 확장과 동일 메커니즘 사용, 이미 검증됨 |
| 5 | **포커스 충돌** | Medium | 타이핑 중 always-on-top 윈도우가 포커스를 가져야 함 — 다른 앱 사용 시 충돌 가능 |

## Recommended Approach: Hybrid Design

```
[Hover]          [Chat Button]       [Speech Bubble]        [Extended Panel]
                                     ┌─────────────┐        ┌──────────────┐
 캐릭터에         채팅 버튼            │ AI: 안녕!    │        │ 긴 응답...    │
 마우스 hover →  표시 →  클릭 →      │             │  길면→  │ ```code```   │
                                     │ [입력창___]  │        │ 마크다운...   │
                                     └─────────────┘        │ 스크롤 가능   │
                                      말풍선 (짧은 대화)      └──────────────┘
                                                             확장 패널 (긴 응답)
```

### 핵심 설계 원칙

1. **짧은 응답 (< ~200자)**: 말풍선으로 표시 — 자연스러운 대화감
2. **긴 응답 (코드, 마크다운 등)**: 말풍선에서 연결되는 확장 패널로 자동 전환
3. **입력**: 말풍선 하단에 한 줄 입력창, Enter로 전송
4. **대화 이력**: 말풍선에는 최근 1-2개 메시지만, "더보기"로 전체 이력 접근
5. **비개입**: hover → 버튼 노출 → 클릭 시에만 활성화 (Clippy 교훈)

## UX Lessons from History

### Clippy (Microsoft Office Assistant) 실패 교훈

- 사용자가 요청하지 않은 도움은 방해로 인식됨
- 반복적 간섭은 신뢰가 아닌 짜증을 유발
- **AgentBongocat 적용**: hover → 클릭의 사용자 주도 진입은 올바른 방향

### Desktop Pet Copilot (2025) 성공 사례

- Tauri V2 기반, 캐릭터 클릭 → 터미널 패널 팝업 + 생각 말풍선
- RPG 스타일 말풍선으로 AI 사고 과정 시각화
- 투명 윈도우 hit-testing에 미세한 배경색 트릭 사용

## Technical Architecture

### Option A: 단일 윈도우 확장 (권장)

기존 캐릭터 윈도우를 상단으로 확장하여 말풍선 영역 추가.

```
[말풍선 열림]                    [말풍선 닫힘]
┌────────────────┐
│  AI 말풍선      │  ← 확장 영역
│  [사용자 입력]   │
├────────────────┤              ┌────────────────┐
│  Menu UI       │              │  Menu UI       │
│  Character     │              │  Character     │
└────────────────┘              └────────────────┘
```

- 장점: 기존 메뉴 확장 메커니즘 재사용, IPC 추가 최소화
- 단점: 윈도우 크기 변경 빈번

### Option B: 별도 말풍선 윈도우

말풍선을 독립 윈도우로 생성하여 캐릭터 위에 배치.

- 장점: 크기/위치 독립 관리, 포커스 분리
- 단점: 윈도우 간 위치 동기화 필요, 드래그 시 함께 이동 로직 필요

### IPC 추가 채널 (예상)

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `chat:send-message` | renderer → main | 메시지 전송 (기존) |
| `chat:stream-chunk` | main → renderer | 스트리밍 청크 (기존) |
| `window:expand-chat` | renderer → main | 말풍선 열림 시 윈도우 확장 |
| `window:collapse-chat` | renderer → main | 말풍선 닫힘 시 윈도우 축소 |

## Research Findings

### Chat UI 트렌드 (2025-2026)

- **AI Assistant Cards**: 단순 말풍선 대신 별도 카드/패널로 AI 응답을 표시하는 패턴이 부상
- 메시지 버블 디자인이 사용자 참여도를 72%까지 향상시킨다는 연구 결과
- 다크 블루 버블 + 흰색 텍스트가 가독성 90% 향상

### Desktop Pet 앱 동향

| App | 채팅 방식 | 특징 |
|-----|-----------|------|
| Desktop Pet Copilot | 캐릭터 클릭 → 터미널 + 말풍선 | Tauri V2, RPG 스타일 |
| Modern Clippy | 클래식 말풍선 | TypeScript, LLM 인터페이스 |
| AgentBongocat (ours) | **hover → 말풍선 채팅** | Rive 캐릭터 통합, 하이브리드 설계 |

### Electron 투명 윈도우 제약

- `transparent: true` 윈도우에서 텍스트 입력 가능 (말풍선에 opaque background 적용)
- `-webkit-app-region: no-drag`로 입력 영역 지정 필요
- `win.setBounds()` 프로그래밍 방식 리사이징 정상 동작 (이미 검증됨)

## Clarity Breakdown

| Dimension | Score | Status |
|-----------|-------|--------|
| Goal Clarity | 0.85 | Clear — 말풍선 채팅, 캐릭터 통합 |
| Constraint Clarity | 0.75 | Moderate — 긴 응답 처리 전략 미확정 |
| Success Criteria | 0.80 | Clear — 짧은 대화 말풍선, hover 진입 |
| Context | 0.90 | Clear — 기존 코드베이스 완전 파악 |
| **Ambiguity Score** | **0.17** | **Ready (< 0.20)** |

## Confidence Level: High

말풍선 채팅 방식은 기술적으로 실현 가능하며, 캐릭터 중심 UX에 적합하다. 다만 긴 응답 처리를 위한 하이브리드 설계가 핵심 성공 요인이다.

## Open Questions

- 말풍선 최대 크기 (width/height) 결정
- 긴 응답 → 확장 패널 전환 기준 (글자 수? 줄 수? 코드 블록 유무?)
- 대화 이력 접근 방식 (말풍선 내 스크롤 vs 별도 이력 뷰)
- 말풍선 디자인 — Rive 에셋으로 제작할지, CSS로 구현할지

## Sources

- [60+ Best Chat UI Design Ideas (2026 Trends) — Muzli](https://muz.li/inspiration/chat-ui/)
- [16 Chat UI Design Patterns (2026) — BricxLabs](https://bricxlabs.com/blogs/message-screen-ui-deisgn)
- [Where should AI sit in your UI? — UX Collective](https://uxdesign.cc/where-should-ai-sit-in-your-ui-1710a258390e)
- [Desktop Pet Copilot — DEV Community](https://dev.to/rain9/tired-of-boring-ai-assistants-i-built-a-desktop-pet-copilot-that-wanders-around-your-screen-and-52pg)
- [Modern Clippy — GitHub](https://github.com/vchaindz/modern-clippy)
- [Clippy Lessons for Copilot — Windows Forum](https://windowsforum.com/threads/clippy-lessons-for-microsoft-copilot-when-assistants-become-intrusive.411922/)
- [Electron BrowserWindow API](https://www.electronjs.org/docs/latest/api/browser-window)
- [Tips for AI Agent Chat Bubbles — SimplyAsk](https://www.simplyask.ai/blog/your-ai-agent-chat-bubbles-suck-heres-how-to-make-them-look-cool)
