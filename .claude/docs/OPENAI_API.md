# OpenAI API 가이드 (2025-2026)

## 최신 모델

| 모델 | 용도 | 특징 |
|------|------|------|
| `gpt-5.2` | 플래그십 | 코딩/에이전트 최적화, 최신 (knowledge cutoff: Aug 2025) |
| `gpt-5-mini` | 빠른 작업 | 비용 효율적, 간단한 분석에 적합 |
| `gpt-5-pro` | 고급 추론 | 복잡한 다단계 추론, background mode 지원 |
| `gpt-5.2-codex` | 코딩 전문 | Codex CLI 지원, 에이전트 코딩 앱 구축용 |

### 모델 성능 (GPT-5 기준)
- AIME 2025: 94.6% (수학)
- SWE-bench Verified: 74.9% (코딩)
- Aider Polyglot: 88% (코딩)
- MMMU: 84.2% (멀티모달)
- 할루시네이션: GPT-4o 대비 ~45% 감소 (web search), ~80% 감소 (thinking)

---

## Responses API (신규 통합 API)

Chat Completions API를 대체할 새로운 통합 API입니다.
- **2026년 Assistants API sunset 예정** (Responses API로 기능 통합 후)
- 다중 입력 유형 지원: text, images, audio, tools
- 다중 출력 형식: text, JSON, images, audio, video

### 엔드포인트
```
POST https://api.openai.com/v1/responses
```

### 요청 파라미터
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `model` | string | 필수 | 모델 ID (예: "gpt-5-mini") |
| `input` | string | 필수 | 입력 텍스트/프롬프트 |
| `max_output_tokens` | integer | 선택 | 최대 출력 토큰 수 |
| `temperature` | number | 선택 | 샘플링 온도 (0-2, 기본: 1.0) |
| `top_p` | number | 선택 | 핵 샘플링 파라미터 (기본: 1.0) |
| `instructions` | string | 선택 | 시스템 지시문 |
| `tools` | array | 선택 | 사용 가능한 도구 배열 |
| `tool_choice` | string | 선택 | 도구 선택 전략 (기본: "auto") |
| `store` | boolean | 선택 | 응답 저장 여부 |

---

## Node.js/TypeScript 사용 예시

### 설치
```bash
npm install openai
```

### 기본 사용
```typescript
import OpenAI from "openai";

const openai = new OpenAI();

const response = await openai.responses.create({
  model: "gpt-5-mini",
  input: "분석할 내용을 입력하세요",
  max_output_tokens: 200,
  temperature: 0.7,
});

// 응답 텍스트 추출
const text = response.output[0]?.content[0]?.text || "";
console.log(text);
```

### 브라우저 사용 시
```typescript
import OpenAI from "openai";

// 브라우저에서는 dangerouslyAllowBrowser 필요
// 프로덕션에서는 백엔드 프록시 권장
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

const response = await openai.responses.create({
  model: "gpt-5-mini",
  input: "Hello!",
});
```

### cURL 예시
```bash
curl https://api.openai.com/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -d '{
    "model": "gpt-5-mini",
    "input": "Tell me a story."
  }'
```

---

## 응답 구조

```json
{
  "id": "resp_67ccd2bed1ec8190b14f964abc054267",
  "object": "response",
  "created_at": 1741476542,
  "status": "completed",
  "completed_at": 1741476543,
  "model": "gpt-5-mini",
  "output": [
    {
      "type": "message",
      "id": "msg_67ccd2bf17f0819081ff3bb2cf6508e6",
      "status": "completed",
      "role": "assistant",
      "content": [
        {
          "type": "output_text",
          "text": "응답 텍스트가 여기에 들어갑니다.",
          "annotations": []
        }
      ]
    }
  ],
  "usage": {
    "input_tokens": 36,
    "output_tokens": 87,
    "total_tokens": 123
  },
  "temperature": 1.0,
  "top_p": 1.0,
  "error": null,
  "metadata": {}
}
```

### 응답 텍스트 추출 (TypeScript)
```typescript
interface ResponsesAPIResponse {
  output: Array<{
    content: Array<{
      type: string;
      text: string;
    }>;
  }>;
  usage: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
}

function extractText(response: ResponsesAPIResponse): string {
  return response.output[0]?.content[0]?.text || "";
}
```

---

## GPT-5 Pro (고급 추론)

복잡한 다단계 추론 작업에 사용합니다.

### Background Mode
오래 걸리는 요청을 백그라운드에서 처리:

```typescript
const response = await openai.responses.create({
  model: "gpt-5-pro",
  messages: [
    { role: "user", content: "복잡한 다단계 추론 작업..." }
  ],
  reasoning_effort: "high",
  background_mode: true,
});

// 상태 확인
console.log(response.status); // "processing" or "completed"
```

---

## Chat Completions API (기존)

Responses API가 권장되지만, 기존 Chat Completions도 계속 지원됩니다.

```typescript
const response = await openai.chat.completions.create({
  model: "gpt-5-mini",
  messages: [
    { role: "user", content: "What is the weather today?" }
  ],
  temperature: 0.7,
  max_tokens: 1000,
});

const text = response.choices[0]?.message?.content || "";
```

---

## 가격 (참고)

최신 가격은 [OpenAI Pricing](https://openai.com/pricing) 참조.

| 모델 | Input (1M tokens) | Output (1M tokens) |
|------|-------------------|-------------------|
| gpt-5-mini | 저렴 | 저렴 |
| gpt-5.2 | 중간 | 중간 |
| gpt-5-pro | 높음 | 높음 |

---

## 참조 링크

- [GPT-5 mini Model](https://platform.openai.com/docs/models/gpt-5-mini)
- [GPT-5 Model](https://platform.openai.com/docs/models/gpt-5)
- [GPT-5.2 Model](https://platform.openai.com/docs/models/gpt-5.2)
- [Models Overview](https://platform.openai.com/docs/models/)
- [Responses API Reference](https://platform.openai.com/docs/api-reference/responses/list)
- [OpenAI for Developers 2025](https://developers.openai.com/blog/openai-for-developers-2025/)
