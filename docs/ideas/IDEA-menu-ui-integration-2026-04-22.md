# AgentBongocat Menu UI Integration — Requirements Brief

## Executive Summary

캐릭터 윈도우에 별도 Rive 파일로 제작된 메뉴 UI(item, craft, coin, option)를 통합한다. 메뉴 버튼 클릭 시 캐릭터 상단으로 메뉴가 펼쳐지며, 캐릭터 윈도우를 동적으로 확장하여 렌더링한다. 우선 UI 연동만 진행하고, 각 메뉴의 실제 기능은 추후 추가한다.

## User Goals

- 캐릭터와 상호작용하는 메뉴 UI를 데스크탑 위에 자연스럽게 노출
- 메뉴 버튼으로 item/craft/coin/option 메뉴를 펼치고 접을 수 있음
- 추후 각 메뉴별 패널 기능(아이템 장착, 크래프트, 코인, 설정)을 확장

## Functional Requirements

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-01 | 메뉴 .riv 파일을 캐릭터 윈도우에서 별도 Rive 인스턴스로 로드/렌더링 | High | 별도 .riv 파일, 캐릭터 상단에 배치 |
| FR-02 | 메뉴 버튼 클릭 시 메뉴 바 펼침/접힘 (Rive 인터랙션 내장) | High | Rive 상태머신이 open/close 처리 |
| FR-03 | 메뉴 펼침 시 캐릭터 윈도우 동적 확장 (상단 방향) | High | 메뉴 닫힘 시 원래 크기로 복원 |
| FR-04 | 각 메뉴 아이템(item/craft/coin/option) 클릭 이벤트 감지 | Medium | Rive Event 수신 → 추후 기능 연결 |
| FR-05 | 기존 캐릭터 드래그 이동 기능 유지 | High | 메뉴 열린 상태에서도 드래그 가능 |
| FR-06 | 기존 Bongo Cat 타이핑 애니메이션 유지 | High | 메뉴 UI와 독립적으로 동작 |

## Non-Functional Requirements

- **Performance**: 두 개의 Rive 인스턴스가 동일 윈도우에서 원활하게 동작 (useOffscreenRenderer 활용)
- **UX**: 메뉴 열림/닫힘 시 윈도우 리사이징이 자연스럽게 처리 (위치 보정 포함)
- **Maintainability**: 메뉴 Rive 컴포넌트를 별도 래퍼 컴포넌트로 격리하여 라이프사이클 관리

## User Stories

- 사용자로서, 캐릭터 근처의 메뉴 버튼을 눌러 메뉴를 펼치고 싶다
- 사용자로서, 메뉴가 펼쳐져도 캐릭터를 드래그하여 이동할 수 있어야 한다
- 사용자로서, 메뉴 아이템(item/craft/coin/option)을 클릭하면 해당 기능이 실행되기를 원한다 (추후)

## Technical Architecture

### 윈도우 확장 전략

```
[메뉴 닫힘]          [메뉴 열림]
                    ┌──────────┐
                    │ Menu UI  │ ← 메뉴 .riv (상단 확장)
                    │ (Rive)   │
┌──────────┐       ├──────────┤
│ Character│  →    │ Character│
│  (Rive)  │       │  (Rive)  │
└──────────┘       └──────────┘
 200x200            200x(200+메뉴높이)
```

- 캐릭터 윈도우를 **위쪽으로 확장**: `win.setBounds()` 사용 (y좌표 조정 + height 증가)
- 메뉴 닫힘 시 원래 크기/위치로 복원
- `transparent: true` 윈도우는 프로그래밍 방식 리사이징(`setSize`/`setBounds`) 가능

### Rive 멀티 인스턴스

- 캐릭터와 메뉴 각각 별도 `useRive` 래퍼 컴포넌트로 격리
- `useOffscreenRenderer: true` (기본값)로 WebGL 컨텍스트 공유
- 메뉴 Rive 인스턴스는 메뉴 열림 시에만 마운트 (조건부 렌더링)

### 이벤트 흐름

```
[Rive 메뉴 버튼 클릭]
  → Rive 상태머신: 메뉴 open/close 애니메이션
  → Rive Event 발동 ('menu_open' / 'menu_close')
  → 코드: 윈도우 크기 확장/축소 (IPC → main process)

[Rive 메뉴 아이템 클릭]
  → Rive Event 발동 ('menu_item', 'menu_craft', 'menu_coin', 'menu_option')
  → 코드: stub 핸들러 (추후 기능 연결)
```

### IPC 추가 필요 채널

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `window:expand-menu` | renderer → main | 메뉴 열림 시 윈도우 확장 |
| `window:collapse-menu` | renderer → main | 메뉴 닫힘 시 윈도우 축소 |

## Research Findings

### Rive Multi-Instance

- Rive React는 `useOffscreenRenderer` (기본 true)로 단일 WebGL 컨텍스트 공유, 16+ 애니메이션 동시 가능
- 조건부 렌더링 시 반드시 별도 래퍼 컴포넌트로 격리해야 라이프사이클 문제 없음
- `rivFile` 파라미터로 프리로드한 파일 재사용 시 성능 최적화 가능

### Electron 투명 윈도우 리사이징

- `transparent: true` + `frame: false` 윈도우는 사용자 드래그 리사이징 불가 (Electron 알려진 이슈)
- 그러나 프로그래밍 방식 `win.setBounds()` / `win.setSize()`는 정상 동작
- 윈도우 확장 시 y좌표를 메뉴 높이만큼 위로 이동해야 캐릭터 위치 유지

### 경쟁 분석 (Desktop Pet Apps)

| App | Menu 방식 | 특징 |
|-----|-----------|------|
| Shimeji | 우클릭 컨텍스트 메뉴 | 크기 조절, 행동 설정, 다중 캐릭터 |
| Bongo Cat Next | 인터랙티브 선택기 | 표정 변경, 투명도 조절, 미러 모드 |
| AgentBongocat (ours) | **Rive 인터랙티브 메뉴** | 캐릭터와 통합된 시각적 메뉴 (차별점) |

AgentBongocat의 Rive 기반 인터랙티브 메뉴는 경쟁 제품의 단순 컨텍스트 메뉴와 차별화되는 강점.

## Clarity Breakdown

| Dimension | Score | Status |
|-----------|-------|--------|
| Goal Clarity | 0.85 | Clear — 메뉴 UI 통합, UI 먼저 |
| Constraint Clarity | 0.80 | Clear — 윈도우 확장, 별도 .riv |
| Success Criteria | 0.80 | Clear — UI 연동 완료가 1차 목표 |
| Context | 0.85 | Clear — 기존 코드베이스 파악 완료 |
| **Ambiguity Score** | **0.17** | **Ready (< 0.20)** |

## Confidence Level: High

## Implementation Note

사용자가 Rive 파일명, 아트보드명, 스테이트머신명을 알고 있음. 구현 시 해당 정보 확인 후 연동.

## Open Questions

- 메뉴 .riv 파일의 정확한 파일명, 아트보드, 스테이트머신명
- 메뉴 확장 시 정확한 높이값 (Rive 파일의 아트보드 크기에 따라 결정)
- 각 메뉴 아이템 클릭 시 발동되는 Rive Event 이름

## Sources

- [Rive Nested Artboards Guide](https://help.rive.app/editor/fundamentals/nested-artboards)
- [Rive React Parameters and Return Values](https://rive.app/docs/runtimes/react/parameters-and-return-values)
- [Rive React Optimization Techniques](https://pixelpoint.io/blog/rive-react-optimizations/)
- [Electron BrowserWindow API](https://www.electronjs.org/docs/latest/api/browser-window)
- [Electron Transparent Window Resize Issue](https://github.com/electron/electron/issues/49173)
- [Bongo Cat Next (GitHub)](https://github.com/liwenka1/bongo-cat-next)
- [Shimeji Desktop Pet](https://live3d.io/shimeji_app_desktop_pet)
