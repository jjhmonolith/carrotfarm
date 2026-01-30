# Phase 3.5 + Phase 4 남은 작업

> 작성일: 2026-01-30

---

## 1. 사운드 파일 추가

### 위치
```
public/sounds/
```

### 필요한 파일

| 파일명 | 설명 | 권장 길이 | 용도 |
|--------|------|-----------|------|
| `plant.mp3` | 작물 심기 효과음 | ~0.3초 | 심기 액션 시 |
| `water.mp3` | 물주기 효과음 | ~0.5초 | 물주기 액션 시 |
| `harvest.mp3` | 수확 효과음 | ~0.2초 | 수확 액션 시 |
| `success.mp3` | 미션 성공 효과음 | ~1초 | 미션 완료 시 |
| `error.mp3` | 에러 효과음 | ~0.3초 | 코드 에러 시 |
| `click.mp3` | 클릭 효과음 (선택) | ~0.1초 | UI 클릭 시 |

### 무료 사운드 리소스
- [Freesound](https://freesound.org/) - 다양한 무료 효과음
- [Pixabay](https://pixabay.com/sound-effects/) - 무료 사운드 이펙트
- [Mixkit](https://mixkit.co/free-sound-effects/) - 무료 게임 사운드

### 라이선스 주의
- CC0 또는 상업적 사용 가능한 라이선스 확인 필요

---

## 2. NPC 이미지 생성

### 위치
```
public/images/grandpa/
```

### 필요한 이미지

| 파일명 | 표정 | 사용 상황 |
|--------|------|----------|
| `normal.png` | 기본 | 일반 대화 |
| `happy.png` | 기쁨 | 미션 성공, 칭찬 |
| `thinking.png` | 생각 | 힌트 제공, Q&A |
| `worried.png` | 걱정 | 에러 발생, 실패 |

### 이미지 스펙
- **크기**: 128x128px
- **형식**: PNG (투명 배경)
- **스타일**: 픽셀아트, 지브리 영감

### AI 생성 프롬프트

**공통 스타일:**
```
Korean elderly farmer character named "Hobakseed Grandpa",
warm and friendly, wearing straw hat, round glasses, worn overalls.
Pixel art style, 128x128px, transparent background.
Simple, cute, approachable, Studio Ghibli inspired.
```

**표정별 프롬프트:**

1. **normal.png**
```
Gentle smile, relaxed posture, holding a hoe lightly.
Expression: content, welcoming, patient.
Warm earthy color palette.
```

2. **happy.png**
```
Wide smile, eyes closed in joy, one hand raised in celebration.
Expression: proud, excited, encouraging.
Bright golden lighting, sparkle effects optional.
```

3. **thinking.png**
```
Hand on chin, looking up slightly, contemplative expression.
Expression: curious, helpful, pondering.
Subtle blue tint, thought bubble optional.
```

4. **worried.png**
```
Slight frown, scratching head, concerned look.
Expression: empathetic, supportive (not sad).
Warm but muted colors, soft expression.
```

### 추천 AI 도구
- Midjourney
- DALL-E 3
- Stable Diffusion

### 이미지 적용
이미지 생성 후 `src/components/NPC/GrandpaAvatar.tsx` 수정 필요:
```typescript
// 이모지 대신 이미지 사용하도록 변경
const imageSrc = `/images/grandpa/${expression}.png`;
```

---

## 3. OpenAI API 키 설정

### 파일
```
.env.local
```

### 설정
```env
VITE_OPENAI_API_KEY=sk-your-api-key-here
```

### API 키 발급
1. [OpenAI Platform](https://platform.openai.com/) 접속
2. API Keys 메뉴에서 새 키 생성
3. `.env.local` 파일에 키 추가

### 주의사항
- `.env.local`은 `.gitignore`에 포함되어 있음
- 프로덕션 배포 시 Vercel 환경 변수로 설정 필요

---

## 4. 접근성 기능 추가 (선택)

### 구현 항목

| 기능 | 설명 | 우선순위 |
|------|------|----------|
| 모션 감소 모드 | `prefers-reduced-motion` 지원 | 중간 |
| 애니메이션 속도 조절 | slow/normal/fast 옵션 | 낮음 |
| 고대비 모드 | 색맹 친화적 색상 | 낮음 |

### 구현 방법
`src/hooks/useAccessibility.ts` 생성:
```typescript
export function useAccessibility() {
  const [reducedMotion, setReducedMotion] = useState(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // CSS 변수로 애니메이션 속도 제어
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--animation-duration',
      reducedMotion ? '0ms' : '300ms'
    );
  }, [reducedMotion]);

  return { reducedMotion, setReducedMotion };
}
```

---

## 5. 빌드 및 배포

### 빌드 확인
```bash
npm run build
```

### Vercel 배포
1. Vercel 프로젝트 연결
2. 환경 변수 설정:
   - `VITE_OPENAI_API_KEY`: OpenAI API 키
3. 배포 실행

---

## 작업 체크리스트

- [x] 사운드 파일 5개 추가 (`public/sounds/`) ✅ 2026-01-30
- [x] NPC 이미지 4개 생성 (`public/images/grandpa/`) ✅ 2026-01-30
- [x] GrandpaAvatar 컴포넌트 이미지 적용 ✅ 2026-01-30
- [x] OpenAI API 키 설정 (`.env.local`) ✅ 2026-01-30
- [x] 접근성 기능 구현 ✅ 2026-01-30 (useAccessibility 훅)
- [x] 최종 빌드 테스트 ✅ 2026-01-30 (96개 테스트 통과)
- [x] Vercel 배포 ✅ 2026-01-30

---

## 🎉 모든 작업 완료!

**배포 URL**: https://carrotfarm-67s74bmp8-jjhlegos-projects.vercel.app

---

## 현재 완료된 작업

### Phase 3.5 (시스템 통합) ✅
- App.tsx에 useMission, useGrandpa, useQA 통합
- useFarm에 harvestCount/plantCount 추가
- get_cell() Python API 구현
- 환경 변수 설정 구조

### Phase 4 (UI Polish) ✅
- CSS 애니메이션 7개 추가
- Cell 컴포넌트 호버/성장 애니메이션
- useAudio 훅 구현
- 사운드 토글 버튼

### 테스트 상태
- TypeScript: ✅ 통과
- 유닛 테스트: ✅ 96개 통과
- 빌드: ✅ 성공
