# AgentBongocat 코인 경제 시스템 — 아이디어 브리프

## Executive Summary

AgentBongocat은 방치형 데스크탑 클리커 앱으로, 유저가 타이핑/클릭으로 코인을 획득하고, 코인으로 가챠를 돌려 아이템을 뽑고, 동일 아이템 9개를 합성하여 상위 티어 아이템으로 승급하는 경제 루프를 설계한다.

---

## User Goals

- 데스크탑에 하루 종일 띄워놓고 자연스럽게 코인이 쌓이는 경험
- 타이핑/클릭 활동이 게임 내 보상으로 연결되는 만족감
- 가챠 + 합성을 통한 컬렉션 수집의 재미
- 출석 미션과 외부 오퍼월을 통한 추가 보상 경로

---

## 코인 획득 경로 (Coin Earning Paths)

### 1. 타이핑/클릭 코인 (Primary — 50%)

| 항목 | 값 |
|------|-----|
| 키보드 입력 1회 | 1 코인 |
| 마우스 클릭 1회 | 1 코인 |
| 분당 제한 | 없음 |
| 일일 제한 | 없음 |

**설계 근거:**
- 평균 타이핑 속도 ~100-200타/분 기준, **약 5-10분 작업 = 가챠 1회** 가능
- 제한 없음 → 많이 작업할수록 많이 보상받는 직관적 구조
- 데스크탑 컴패니언 앱의 핵심 가치(타이핑 반응)와 경제를 직결

**구현 고려사항:**
- 키보드/마우스 이벤트 리스너 (Electron globalShortcut 또는 native addon)
- 코인 카운터 실시간 UI 표시 (Rive ViewModel 바인딩)
- 오프라인 시간에는 코인 미적립 (앱 실행 중에만)

### 2. 출석 미션 (Secondary — 자체 미션)

| 미션 유형 | 보상 | 주기 |
|-----------|------|------|
| 일일 출석 | 코인 500 or 랜덤 아이템 | 매일 1회 |
| 연속 출석 3일 | 코인 2,000 | 3일 연속 |
| 연속 출석 7일 | 코인 5,000 or 레어 아이템 | 7일 연속 |
| 연속 출석 30일 | 레전더리 아이템 or 코인 50,000 | 30일 연속 |

**설계 근거:**
- 일일 출석은 리텐션의 핵심 동력
- 연속 출석 보너스는 이탈 방지 메커니즘
- 코인 or 아이템 선택지를 제공하여 유저 선호도에 맞춤

### 3. 외부 오퍼월 (Tertiary — 확장 경로)

| 항목 | 설명 |
|------|------|
| 타겟 SDK | Tapjoy (Unity/IronSource 통합) |
| 제공 형태 | 광고 시청, 앱 설치, 설문 참여 등 |
| 보상 | CPA 단가에 비례한 코인 지급 |
| 현재 상태 | MVP에서는 자체 미션만, 추후 SDK 연동 |

**데스크탑 앱 오퍼월 제약사항:**
- 대부분의 오퍼월 SDK는 모바일 전용 (iOS/Android)
- 데스크탑용 대안: 웹뷰 기반 오퍼월, 자체 파트너십, 또는 웹 API 연동
- Electron의 BrowserWindow/webview를 활용한 웹 기반 오퍼월이 현실적

---

## 가챠 시스템 (Gacha System)

| 항목 | 값 |
|------|-----|
| 가챠 1회 비용 | 1,000 코인 |
| 10연차 비용 | 9,000 코인 (1회 무료 보너스) |

### 가챠 확률 테이블 (제안)

| 등급 | 확률 | 색상 |
|------|------|------|
| Common | 60% | #9CA3AF (회색) |
| Uncommon | 25% | #22C55E (초록) |
| Rare | 10% | #3B82F6 (파랑) |
| Epic | 4% | #A855F7 (보라) |
| Legendary | 1% | #FFD700 (금색) |

### 천장(Pity) 시스템 (제안)

| 등급 | 천장 |
|------|------|
| Rare 이상 보장 | 10연차 |
| Epic 이상 보장 | 50연차 |
| Legendary 보장 | 100연차 |

---

## 합성 시스템 (Synthesis System)

### 핵심 규칙
**동일 아이템 9개 → 다음 티어 동일 슬롯 랜덤 아이템 1개**

| 합성 경로 | 필요 수량 | 결과 |
|-----------|----------|------|
| Common × 9 | 9개 | Uncommon 1개 (같은 슬롯 랜덤) |
| Uncommon × 9 | 9개 | Rare 1개 (같은 슬롯 랜덤) |
| Rare × 9 | 9개 | Epic 1개 (같은 슬롯 랜덤) |
| Epic × 9 | 9개 | Legendary 1개 (같은 슬롯 랜덤) |

### 풀 합성 비용 분석 (Common → Legendary)

| 단계 | 누적 필요 Common | 누적 가챠 비용 (코인) | 타이핑 시간 (100타/분 기준) |
|------|-----------------|---------------------|--------------------------|
| Common → Uncommon | 9 | 9,000 | ~1.5시간 |
| Common → Rare | 81 | 81,000 | ~13.5시간 |
| Common → Epic | 729 | 729,000 | ~5일 (하루 8시간) |
| Common → Legendary | 6,561 | 6,561,000 | ~45일 (하루 8시간) |

> **참고:** 가챠에서 직접 상위 등급이 나올 수 있으므로 실제 소요 시간은 크게 단축됨.
> Legendary 직접 획득 확률 1% 기준, 평균 100회 가챠(100,000코인) ≈ 약 17시간 타이핑.

---

## 현재 아이템 카탈로그 (기존 12종)

### Skin (4종)
| ID | Name | Rive ID | Rarity |
|----|------|---------|--------|
| skin_00 | Default Skin | 0 | Common |
| skin_01 | Skin 01 | 1 | Uncommon |
| skin_02 | Calico Cat | 2 | Uncommon |
| skin_03 | Ara Cat | 3 | Legendary |

### Hat (4종)
| ID | Name | Rive ID | Rarity |
|----|------|---------|--------|
| hat_00 | No Hat | 0 | Common |
| hat_01 | Pink Ribbon | 1 | Common |
| hat_02 | Black Ribbon | 2 | Common |
| hat_03 | Flower Crown | 3 | Uncommon |

### Face (2종)
| ID | Name | Rive ID | Rarity |
|----|------|---------|--------|
| face_00 | No Face | 0 | Common |
| face_01 | Hip Style Sunglasses | 1 | Rare |

### Face Skin (2종)
| ID | Name | Rive ID | Rarity |
|----|------|---------|--------|
| face_skin_00 | No Face Skin | 0 | Common |
| face_skin_01 | Whiskers | 1 | Common |

### 합성 시스템을 위한 카탈로그 확장 필요

현재 12종으로는 합성 체인이 불완전합니다. 각 슬롯별 최소 권장 아이템 수:

| 슬롯 | 현재 | 권장 (최소) | 부족분 |
|------|------|------------|--------|
| Skin | 4 | 5 (각 등급 1개) | Epic 1개 |
| Hat | 4 | 5 (각 등급 1개) | Rare, Epic 1개씩 |
| Face | 2 | 5 (각 등급 1개) | Uncommon, Epic, Legendary 1개씩 |
| Face Skin | 2 | 5 (각 등급 1개) | Uncommon, Rare, Epic, Legendary 1개씩 |
| **합계** | **12** | **20** | **+8종 필요** |

---

## 경제 밸런스 시뮬레이션

### 일반 유저 (하루 4시간 데스크탑 사용, 평균 80타/분)

| 항목 | 일일 코인 |
|------|----------|
| 타이핑 코인 | ~19,200 (80타 × 240분) |
| 출석 보상 | ~500 |
| **일일 합계** | **~19,700** |
| **일일 가챠 횟수** | **~19회** |

### 헤비 유저 (하루 10시간, 평균 150타/분)

| 항목 | 일일 코인 |
|------|----------|
| 타이핑 코인 | ~90,000 (150타 × 600분) |
| 출석 보상 | ~500 |
| **일일 합계** | **~90,500** |
| **일일 가챠 횟수** | **~90회** |

---

## 시장 분석 (Market Analysis)

### 경쟁 앱

| 앱 | 플랫폼 | 코인 시스템 | 가챠 | 합성 |
|----|--------|------------|------|------|
| Bongo Cat (Steam) | Desktop | 타이핑 포인트 | 모자 수집 | 없음 |
| Shimeji | Desktop/Mobile | 없음 | 없음 | 없음 |
| Gacha Pets | Web/Alexa | 배틀 보상 | 펫 가챠 | 없음 |
| 각종 방치형 RPG | Mobile | 방치 + 퀘스트 | 캐릭터/장비 가챠 | 강화/합성 |

### AgentBongocat 차별점

1. **데스크탑 네이티브 + 타이핑 연동**: 실제 작업 활동이 곧 게임 플레이
2. **가챠 + 합성 결합**: 기존 데스크탑 펫에는 없는 수집/성장 루프
3. **오퍼월 확장 가능성**: 데스크탑 앱에서의 오퍼월은 블루오션
4. **Rive 애니메이션**: 고품질 실시간 캐릭터 커스터마이징

### 업계 트렌드 (2026)

- 방치형 장르가 **AI 기반 동적 경제 조절**로 진화 중 (인플레이션 자동 방지)
- **배틀패스/구독 모델**이 방치형에서도 주류 수익 모델로 부상
- **피티(Pity) 시스템**은 가챠 게임의 표준이 됨 — 유저 신뢰도 핵심

---

## 기술 구현 참고

### Rive 바인딩 맵 (기존)
```
item_skin_id    → skin 슬롯
item_hat_id     → hat 슬롯
item_face_id    → face 슬롯
item_face_skin_id → face_skin 슬롯
```

### 신규 필요 데이터 구조
```typescript
// 코인 상태
interface CoinState {
  balance: number        // 현재 보유 코인
  totalEarned: number    // 총 획득 코인 (통계)
  totalSpent: number     // 총 사용 코인 (통계)
}

// 가챠 기록 (피티 카운터)
interface GachaState {
  totalPulls: number     // 총 가챠 횟수
  pitySinceRare: number  // 마지막 Rare 이후 횟수
  pitySinceEpic: number  // 마지막 Epic 이후 횟수
  pitySinceLegendary: number // 마지막 Legendary 이후 횟수
}

// 출석 기록
interface AttendanceState {
  lastCheckIn: string    // 마지막 출석 날짜 (ISO)
  consecutiveDays: number // 연속 출석일
  totalDays: number      // 총 출석일
}

// 인벤토리 확장 (중복 아이템 허용)
interface OwnedItem {
  itemId: string
  acquiredAt: number
  count: number          // 보유 수량 (합성 위해 필요)
}
```

---

## 리스크 및 고려사항

| 리스크 | 영향 | 대응 |
|--------|------|------|
| 오토클리커 어뷰즈 | 코인 인플레이션 | 유저 결정: 제한 없음 (허용) |
| 오퍼월 SDK 데스크탑 미지원 | 수익화 제한 | 웹뷰 기반 커스텀 오퍼월 구현 |
| 아이템 종류 부족 (12종) | 합성 체인 불완전 | 최소 20종으로 확장 필요 |
| 경제 인플레이션 | 후반부 코인 무의미 | 코인 싱크 추가 (강화, 재가챠 등) |

---

## Clarity Breakdown

| Dimension | Score | Status |
|-----------|-------|--------|
| Goal Clarity | 0.95 | Clear |
| Constraint Clarity | 0.80 | Clear |
| Success Criteria | 0.75 | Clear |
| Context Understanding | 0.85 | Clear |
| **Ambiguity Score** | **0.17** | **Ready** |

## Confidence Level: High

---

## Sources

- [Idle Clicker Games: Best Practices — Mind Studios](https://games.themindstudios.com/post/idle-clicker-game-design-and-monetization/)
- [Idle Game Design Principles — Eric Guan](https://ericguan.substack.com/p/idle-game-design-principles)
- [Game Economy Handbook — Alex Wiserax](https://medium.com/@wiserax2037/i-designed-economies-for-150m-games-heres-my-ultimate-handbook-de6212e95759)
- [Gacha System Monetization — ASO World](https://asoworld.com/blog/how-does-gacha-system-monetize-mobile-games-effectively/)
- [Gacha Monetization Mechanisms — ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/S1875952125001247)
- [Tapjoy Offerwall — Unity](https://www.is.com/tapjoy/)
- [Bongo Cat on Steam](https://store.steampowered.com/app/3419430/Bongo_Cat/)
- [Best Desktop Pets for Mac 2026](https://mac-pet.com/en/blog/best-desktop-pets-mac/)
