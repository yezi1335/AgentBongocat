# Bongo Cat Tap Animation - Requirements Brief

## Executive Summary
사용자의 키보드 입력 및 마우스 클릭을 감지하여 캐릭터의 `tap_left`, `tap_right` 애니메이션을 실시간으로 재생하는 Bongo Cat 인터랙션 기능.

## User Goals
- 사용자가 키보드를 누르거나 마우스를 클릭할 때마다 캐릭터가 손(발)을 탭하는 애니메이션 재생
- 입력에 실시간으로 반응하여 캐릭터가 "살아있는" 느낌 제공

## Functional Requirements

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-01 | 글로벌 키보드 입력 감지 | High | 앱이 포커스 없어도 모든 키 입력 감지 |
| FR-02 | 글로벌 마우스 클릭 감지 | High | 앱 포커스 없이 모든 클릭 감지 |
| FR-03 | `tap_left` 애니메이션 트리거 | High | Rive Data Binding으로 왼쪽 탭 재생 |
| FR-04 | `tap_right` 애니메이션 트리거 | High | Rive Data Binding으로 오른쪽 탭 재생 |
| FR-05 | 좌/우 탭 교대 재생 | Medium | 연속 입력 시 left/right 번갈아 재생 |
| FR-06 | 입력 빈도에 따른 자연스러운 애니메이션 | Medium | 너무 빠른 입력 시 디바운스/쓰로틀 처리 |

## Non-Functional Requirements
- **성능**: 글로벌 이벤트 리스너가 시스템 성능에 영향 최소화
- **보안**: macOS 접근성 권한 필요 (Input Monitoring)
- **안정성**: 네이티브 모듈 크래시 시 앱 전체에 영향 없어야 함

## Technical Architecture

### Rive Data Binding (이미 .riv 파일에 존재)
- `tap_left` — 왼쪽 탭 애니메이션 (Trigger 또는 State Machine 전환)
- `tap_right` — 오른쪽 탭 애니메이션 (Trigger 또는 State Machine 전환)

### 글로벌 입력 감지 방식 (선택 필요)

**Option A: `iohook` (네이티브 모듈)**
- 장점: 키보드 + 마우스 모두 감지, 안정적
- 단점: 네이티브 빌드 필요, Electron 버전 호환성 이슈 가능

**Option B: macOS Accessibility API (CGEventTap)**
- 장점: OS 레벨 감지, 높은 안정성
- 단점: Node.js 네이티브 애드온 직접 작성 필요

**Option C: Electron `globalShortcut` + 제한적 감지**
- 장점: 추가 의존성 없음
- 단점: 모든 키 감지 불가, 제한적

**Option D: `node-global-key-listener` 패키지**
- 장점: 순수 JS 구현, 네이티브 빌드 불필요
- 단점: macOS에서 접근성 권한 필요

### 데이터 흐름
```
[키보드/마우스 입력] → Main Process (글로벌 리스너)
  → IPC push ('input:tap') → Renderer
    → Rive ViewModel: tap_left / tap_right 트리거
      → State Machine이 탭 애니메이션 재생
```

## User Stories
- As a user, I want to see the character tap its paws when I type so that it feels alive and responsive
- As a user, I want the character to respond to both keyboard and mouse input so that all my interactions are reflected

## Clarity Breakdown

| Dimension | Score | Status |
|-----------|-------|--------|
| Goal Clarity | 0.95 | Clear |
| Constraint Clarity | 0.85 | Clear |
| Success Criteria | 0.85 | Clear |
| **Ambiguity Score** | **0.12** | **Ready** |

## Confidence Level: High
## Open Questions
1. `tap_left`, `tap_right`는 Rive Data Binding Trigger인지 Boolean인지 확인 필요 (.riv 파일 분석)
2. 좌/우 탭 교대 로직: 단순 교대 vs 키보드 좌측/우측 키 매핑
3. macOS 접근성 권한 요청 UX 처리 방식
