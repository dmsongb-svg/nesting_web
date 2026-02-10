import { useState } from 'react'

interface DemoState {
  type: 'pattern' | 'classify' | null
}

const COLORS = ['#6C63FF', '#FF6B9D', '#6BCB77', '#00D2FF', '#FF8C42', '#FFD93D']

export default function AIExplorer() {
  const [demo, setDemo] = useState<DemoState>({ type: null })

  return (
    <div className="ai-explorer">
      <h2>🧠 AI 탐험</h2>
      <p>AI가 어떻게 생각하는지 직접 체험해 보자!</p>

      <div className="ai-cards">
        {/* Card 1: Pattern Recognition */}
        <div className="ai-card">
          <div className="ai-card-header" style={{ background: 'linear-gradient(135deg, #6C63FF, #A78BFA)' }}>
            <div className="card-icon">🔍</div>
            <h3>패턴 찾기</h3>
          </div>
          <div className="ai-card-body">
            <p>
              AI는 <strong>패턴</strong>을 찾는 걸 아주 잘해! 숫자나 그림에서
              규칙을 찾아내는 거야. 마치 퍼즐을 푸는 것처럼!
            </p>
            <div className="example-box">
              예: 1, 2, 3, ?, 5 → 빈칸에 뭐가 올까? 바로 4!
            </div>
            <button className="try-btn" onClick={() => setDemo({ type: 'pattern' })}>
              직접 해보기!
            </button>
          </div>
        </div>

        {/* Card 2: Classification */}
        <div className="ai-card">
          <div className="ai-card-header" style={{ background: 'linear-gradient(135deg, #FF6B9D, #F093FB)' }}>
            <div className="card-icon">📦</div>
            <h3>분류하기</h3>
          </div>
          <div className="ai-card-body">
            <p>
              AI는 비슷한 것끼리 <strong>분류</strong>할 수 있어!
              과일과 동물을 구분하는 것처럼, AI도 물건을 종류별로 나눌 수 있지.
            </p>
            <div className="example-box">
              예: 사과, 강아지, 바나나 → 과일? 동물?
            </div>
            <button className="try-btn" onClick={() => setDemo({ type: 'classify' })}>
              직접 해보기!
            </button>
          </div>
        </div>

        {/* Card 3: Learning (info only) */}
        <div className="ai-card">
          <div className="ai-card-header" style={{ background: 'linear-gradient(135deg, #6BCB77, #38D9A9)' }}>
            <div className="card-icon">📚</div>
            <h3>AI는 어떻게 배울까?</h3>
          </div>
          <div className="ai-card-body">
            <p>
              AI는 아주 많은 <strong>예시</strong>를 보면서 배워!
              고양이 사진 1000장을 보여주면, 새로운 고양이 사진도 알아볼 수 있게 돼.
            </p>
            <div className="example-box">
              마치 우리가 많은 연습을 하면 잘하게 되는 것처럼, AI도 많은 데이터로 연습하는 거야!
            </div>
          </div>
        </div>

        {/* Card 4: AI in daily life */}
        <div className="ai-card">
          <div className="ai-card-header" style={{ background: 'linear-gradient(135deg, #FF8C42, #FFB347)' }}>
            <div className="card-icon">🏠</div>
            <h3>생활 속의 AI</h3>
          </div>
          <div className="ai-card-body">
            <p>
              AI는 이미 우리 생활 곳곳에 있어! 어디에서 만날 수 있는지 알아볼까?
            </p>
            <div className="example-box">
              • 유튜브가 좋아할 영상을 추천해 주는 것<br />
              • 시리나 빅스비에게 말하면 대답하는 것<br />
              • 사진에서 얼굴을 찾아주는 것<br />
              • 자동차가 스스로 운전하는 것
            </div>
          </div>
        </div>
      </div>

      {/* Pattern Game Modal */}
      {demo.type === 'pattern' && (
        <PatternGame onClose={() => setDemo({ type: null })} colors={COLORS} />
      )}

      {/* Classification Game Modal */}
      {demo.type === 'classify' && (
        <ClassifyGame onClose={() => setDemo({ type: null })} />
      )}
    </div>
  )
}

/* ---- Pattern Game ---- */
function PatternGame({ onClose, colors }: { onClose: () => void; colors: string[] }) {
  const patterns = [
    { seq: [2, 4, 6, 8], answer: 10, options: [9, 10, 12] },
    { seq: [1, 3, 5, 7], answer: 9, options: [8, 9, 11] },
    { seq: [3, 6, 9, 12], answer: 15, options: [13, 14, 15] },
    { seq: [10, 20, 30, 40], answer: 50, options: [45, 50, 60] },
  ]
  const [level, setLevel] = useState(0)
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)

  const current = patterns[level]

  function guess(val: number) {
    if (result) return
    setResult(val === current.answer ? 'correct' : 'wrong')
  }

  function next() {
    setResult(null)
    setLevel((level + 1) % patterns.length)
  }

  return (
    <div className="ai-demo-overlay" onClick={onClose}>
      <div className="ai-demo-modal" onClick={e => e.stopPropagation()}>
        <h3>🔍 패턴 찾기 게임</h3>
        <div className="pattern-game">
          <p>다음 숫자는 뭘까?</p>
          <div className="pattern-sequence">
            {current.seq.map((n, i) => (
              <div
                key={i}
                className="pattern-item"
                style={{ background: colors[i % colors.length] }}
              >
                {n}
              </div>
            ))}
            <div className="pattern-item question">?</div>
          </div>
          <div className="pattern-options">
            {current.options.map((opt) => (
              <button
                key={opt}
                onClick={() => guess(opt)}
                style={{ background: result ? '#CCC' : '#6C63FF' }}
                disabled={result !== null}
              >
                {opt}
              </button>
            ))}
          </div>
          {result && (
            <>
              <div className={`pattern-result ${result}`}>
                {result === 'correct'
                  ? '정답! AI도 이렇게 패턴을 찾아!'
                  : `아쉬워! 정답은 ${current.answer}이야. 다시 해볼까?`}
              </div>
              <button className="try-btn" onClick={next} style={{ marginTop: 12 }}>
                다음 문제
              </button>
            </>
          )}
        </div>
        <button className="close-btn" onClick={onClose}>닫기</button>
      </div>
    </div>
  )
}

/* ---- Classification Game ---- */
interface ClassifyItem {
  name: string
  category: 'fruit' | 'animal'
}

const ITEMS: ClassifyItem[] = [
  { name: '🍎 사과', category: 'fruit' },
  { name: '🐶 강아지', category: 'animal' },
  { name: '🍌 바나나', category: 'fruit' },
  { name: '🐱 고양이', category: 'animal' },
  { name: '🍇 포도', category: 'fruit' },
  { name: '🐰 토끼', category: 'animal' },
  { name: '🍊 귤', category: 'fruit' },
  { name: '🐻 곰', category: 'animal' },
]

function ClassifyGame({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<ClassifyItem | null>(null)
  const [fruitBucket, setFruitBucket] = useState<string[]>([])
  const [animalBucket, setAnimalBucket] = useState<string[]>([])
  const [remaining, setRemaining] = useState<ClassifyItem[]>([...ITEMS])
  const [classifyResult, setClassifyResult] = useState<string | null>(null)

  function selectItem(item: ClassifyItem) {
    setSelected(item)
    setClassifyResult(null)
  }

  function dropInBucket(bucket: 'fruit' | 'animal') {
    if (!selected) return
    if (selected.category === bucket) {
      if (bucket === 'fruit') {
        setFruitBucket(prev => [...prev, selected.name])
      } else {
        setAnimalBucket(prev => [...prev, selected.name])
      }
      setRemaining(prev => prev.filter(i => i.name !== selected.name))
      setClassifyResult('correct')
    } else {
      setClassifyResult('wrong')
    }
    setSelected(null)
  }

  const allDone = remaining.length === 0

  return (
    <div className="ai-demo-overlay" onClick={onClose}>
      <div className="ai-demo-modal" onClick={e => e.stopPropagation()}>
        <h3>📦 분류하기 게임</h3>
        <div className="classify-game">
          <p>{allDone ? '모두 분류했어! 잘했어!' : '아이템을 선택하고, 올바른 상자에 넣어줘!'}</p>
          {!allDone && (
            <div className="classify-items">
              {remaining.map(item => (
                <button
                  key={item.name}
                  className={`classify-item ${selected?.name === item.name ? 'selected' : ''}`}
                  onClick={() => selectItem(item)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
          <div className="classify-buckets">
            <div className="classify-bucket" onClick={() => dropInBucket('fruit')}>
              <h4>🍎 과일 상자</h4>
              {fruitBucket.map((name, i) => (
                <span key={i} className="sorted-item">{name}</span>
              ))}
            </div>
            <div className="classify-bucket" onClick={() => dropInBucket('animal')}>
              <h4>🐾 동물 상자</h4>
              {animalBucket.map((name, i) => (
                <span key={i} className="sorted-item">{name}</span>
              ))}
            </div>
          </div>
          {classifyResult && (
            <div className={`classify-result ${classifyResult}`}>
              {classifyResult === 'correct' ? '맞았어! AI도 이렇게 분류해!' : '다시 생각해 볼까?'}
            </div>
          )}
        </div>
        <button className="close-btn" onClick={onClose}>닫기</button>
      </div>
    </div>
  )
}
