/**
 * Python 학습 예제 코드 데이터
 */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface CodeExample {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  code: string;
  learningPoints: string[];
}

export const CODE_EXAMPLES: CodeExample[] = [
  // === 기초 (Beginner) ===
  {
    id: 'hello-farm',
    title: '농장 인사하기',
    description: '첫 번째 코드! print()로 메시지를 출력해보세요.',
    difficulty: 'beginner',
    code: `# 농장에 인사하기
# print() 함수는 메시지를 출력합니다

print("안녕, 농장!")
print("오늘도 열심히 농사를 지어보자!")
`,
    learningPoints: ['print() 함수 사용법', '문자열과 따옴표'],
  },
  {
    id: 'first-carrot',
    title: '첫 번째 당근 심기',
    description: '당근을 심고, 물을 주고, 수확하는 기본 과정을 배웁니다.',
    difficulty: 'beginner',
    code: `# 첫 번째 당근 심기
# 1. plant(x, y, "작물이름") - 작물 심기
# 2. water(x, y) - 물 주기
# 3. tick(n) - n틱 시간 경과
# 4. harvest(x, y) - 수확하기

# (0, 0) 위치에 당근 심기
plant(0, 0, "carrot")
print("당근을 심었어요!")

# 물 주고 시간 경과 (3번 반복)
water(0, 0)
tick(1)
water(0, 0)
tick(1)
water(0, 0)
tick(1)

# 수확!
harvest(0, 0)
print("당근을 수확했어요!")
`,
    learningPoints: ['plant() 함수', 'water() 함수', 'tick() 함수', 'harvest() 함수'],
  },
  {
    id: 'multiple-crops',
    title: '여러 작물 심기',
    description: '당근, 감자, 옥수수를 나란히 심어보세요.',
    difficulty: 'beginner',
    code: `# 여러 종류의 작물 심기
# 작물 종류: carrot(당근), potato(감자), corn(옥수수)

# 첫 번째 줄에 작물 심기
plant(0, 0, "carrot")   # 당근
plant(1, 0, "potato")   # 감자
plant(2, 0, "corn")     # 옥수수

print("세 종류의 작물을 심었어요!")
print("당근은 3단계, 감자는 4단계, 옥수수는 5단계로 자라요")
`,
    learningPoints: ['다양한 작물 종류', '좌표 시스템 이해'],
  },

  // === 중급 (Intermediate) ===
  {
    id: 'for-loop-planting',
    title: 'for 반복문으로 심기',
    description: 'for 반복문을 사용해서 한 줄에 작물을 심어보세요.',
    difficulty: 'intermediate',
    code: `# for 반복문으로 한 줄에 당근 심기
# range(5)는 0, 1, 2, 3, 4를 차례로 제공합니다

for x in range(5):
    plant(x, 0, "carrot")
    print(f"({x}, 0)에 당근을 심었어요!")

print("첫 번째 줄에 당근 5개를 심었습니다!")
`,
    learningPoints: ['for 반복문', 'range() 함수', 'f-string 포맷팅'],
  },
  {
    id: 'nested-loop-farm',
    title: '이중 반복문으로 농장 채우기',
    description: '이중 for 반복문으로 전체 농장에 작물을 심어보세요.',
    difficulty: 'intermediate',
    code: `# 이중 반복문으로 전체 농장 채우기
# 바깥 반복: y좌표 (행)
# 안쪽 반복: x좌표 (열)

for y in range(5):
    for x in range(5):
        plant(x, y, "carrot")

print("5x5 농장 전체에 당근을 심었어요!")
print(f"총 {5 * 5}개의 당근!")
`,
    learningPoints: ['이중 for 반복문', '2차원 좌표 시스템'],
  },
  {
    id: 'auto-grow',
    title: '자동 성장 시스템',
    description: '반복문으로 물주기와 시간 경과를 자동화합니다.',
    difficulty: 'intermediate',
    code: `# 당근 자동 성장 시스템
# 당근은 3단계로 자라며, 매 단계마다 물 1개가 필요해요

# 먼저 당근 심기
plant(0, 0, "carrot")
print("당근을 심었어요!")

# 3번 반복: 물주기 -> 시간경과
for stage in range(3):
    water(0, 0)
    tick(1)
    print(f"성장 단계: {stage + 1}/3")

# 수확
harvest(0, 0)
print("당근 수확 완료!")
`,
    learningPoints: ['반복문과 함수 결합', '성장 단계 이해', '자동화 개념'],
  },
  {
    id: 'function-definition',
    title: '함수 만들기',
    description: '나만의 함수를 정의해서 코드를 재사용해보세요.',
    difficulty: 'intermediate',
    code: `# 나만의 함수 만들기
# def 키워드로 함수를 정의합니다

def grow_carrot(x, y):
    """당근을 심고 키우고 수확하는 함수"""
    plant(x, y, "carrot")
    for _ in range(3):
        water(x, y)
        tick(1)
    harvest(x, y)
    print(f"({x}, {y})에서 당근 수확!")

# 함수 사용하기
grow_carrot(0, 0)
grow_carrot(1, 0)
grow_carrot(2, 0)

print("당근 3개를 키우고 수확했어요!")
`,
    learningPoints: ['함수 정의 (def)', '매개변수 사용', '코드 재사용'],
  },
  {
    id: 'conditional-crop',
    title: '조건문으로 작물 선택',
    description: 'if 조건문을 사용해서 위치에 따라 다른 작물을 심어보세요.',
    difficulty: 'intermediate',
    code: `# 조건문으로 작물 선택하기
# 위치에 따라 다른 작물을 심어요

for x in range(5):
    if x < 2:
        crop = "carrot"
    elif x < 4:
        crop = "potato"
    else:
        crop = "corn"

    plant(x, 0, crop)
    print(f"({x}, 0)에 {crop} 심기")

print("다양한 작물이 심어졌어요!")
`,
    learningPoints: ['if-elif-else 조건문', '변수 활용', '조건에 따른 분기'],
  },

  // === 고급 (Advanced) ===
  {
    id: 'full-automation',
    title: '전체 자동화 농장',
    description: '농장 전체를 자동으로 심고, 키우고, 수확하는 시스템을 만들어보세요.',
    difficulty: 'advanced',
    code: `# 전체 자동화 농장 시스템
# 농장 전체에 당근을 심고 키우고 수확합니다

def plant_all():
    """농장 전체에 당근 심기"""
    for y in range(5):
        for x in range(5):
            plant(x, y, "carrot")
    print("전체 농장에 당근을 심었어요!")

def water_all():
    """농장 전체에 물 주기"""
    for y in range(5):
        for x in range(5):
            water(x, y)

def harvest_all():
    """농장 전체 수확"""
    for y in range(5):
        for x in range(5):
            harvest(x, y)
    print("전체 농장 수확 완료!")

# 실행
plant_all()

# 당근 성장 (3단계)
for stage in range(3):
    water_all()
    tick(1)
    print(f"전체 성장 단계: {stage + 1}/3")

harvest_all()
print(f"총 {5 * 5}개의 당근을 수확했습니다!")
`,
    learningPoints: ['함수 분리', '모듈화 설계', '대규모 자동화'],
  },
];

/**
 * 난이도별 예제 필터링
 */
export function getExamplesByDifficulty(difficulty: Difficulty): CodeExample[] {
  return CODE_EXAMPLES.filter((ex) => ex.difficulty === difficulty);
}

/**
 * ID로 예제 찾기
 */
export function getExampleById(id: string): CodeExample | undefined {
  return CODE_EXAMPLES.find((ex) => ex.id === id);
}

/**
 * 기본 예제 (첫 번째)
 */
export const DEFAULT_EXAMPLE = CODE_EXAMPLES[0];

/**
 * 난이도 한국어 라벨
 */
export function getDifficultyLabel(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'beginner':
      return '기초';
    case 'intermediate':
      return '중급';
    case 'advanced':
      return '고급';
  }
}

/**
 * 난이도별 색상 클래스
 */
export function getDifficultyColor(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'beginner':
      return 'text-green-600';
    case 'intermediate':
      return 'text-yellow-600';
    case 'advanced':
      return 'text-red-600';
  }
}
