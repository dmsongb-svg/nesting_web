import { useState } from 'react'

interface Question {
  icon: string
  question: string
  options: string[]
  answer: number
  explanation: string
}

const QUESTIONS: Question[] = [
  {
    icon: '🤖',
    question: 'AI는 무엇의 줄임말일까요?',
    options: ['Awesome Intelligence', 'Artificial Intelligence', 'Auto Internet', 'Apple iPhone'],
    answer: 1,
    explanation: 'AI는 Artificial Intelligence, 즉 "인공지능"이야! 사람이 만든 똑똑한 프로그램이지.',
  },
  {
    icon: '💻',
    question: '컴퓨터가 이해할 수 있는 것은 무엇일까요?',
    options: ['한국어', '영어', '숫자 0과 1', '그림'],
    answer: 2,
    explanation: '컴퓨터는 0과 1로 이루어진 이진수(binary)를 이해해! 모든 정보를 0과 1로 바꿔서 처리하지.',
  },
  {
    icon: '🔄',
    question: '코딩에서 "반복문"이란 무엇일까요?',
    options: ['같은 말을 따라하는 것', '같은 일을 여러 번 하라는 명령', '컴퓨터를 껐다 켜는 것', '게임을 다시 시작하는 것'],
    answer: 1,
    explanation: '반복문은 같은 일을 여러 번 반복하라는 명령이야! "10번 점프해!" 같은 거지.',
  },
  {
    icon: '🐛',
    question: '프로그래밍에서 "버그(Bug)"란 무엇일까요?',
    options: ['컴퓨터에 사는 곤충', '프로그램의 실수나 오류', '새로운 기능', '컴퓨터 바이러스'],
    answer: 1,
    explanation: '버그는 프로그램에 있는 실수를 말해! 옛날에 진짜 나방이 컴퓨터에 들어가서 오류가 생긴 적이 있대!',
  },
  {
    icon: '🧠',
    question: 'AI는 어떻게 배울까요?',
    options: ['책을 읽어서', '많은 데이터(예시)를 보면서', '스스로 생각해서', '사람이 일일이 가르쳐줘서'],
    answer: 1,
    explanation: 'AI는 아주 많은 데이터(예시)를 보면서 패턴을 찾아 배워! 고양이 사진 1000장을 보면 새 고양이도 알아볼 수 있지.',
  },
  {
    icon: '🎮',
    question: '다음 중 코딩으로 만들 수 없는 것은?',
    options: ['게임', '로봇', '음악', '모두 만들 수 있다!'],
    answer: 3,
    explanation: '코딩으로는 게임, 로봇, 음악, 영화, 앱 등 정말 많은 것을 만들 수 있어! 상상하는 거의 모든 걸 만들 수 있지!',
  },
  {
    icon: '📱',
    question: '다음 중 AI가 사용되는 곳이 아닌 것은?',
    options: ['음성 비서 (시리, 빅스비)', '유튜브 추천', '연필로 글씨 쓰기', '자율주행 자동차'],
    answer: 2,
    explanation: '연필로 글씨 쓰는 건 AI가 아니야! 하지만 손글씨를 인식하는 건 AI가 할 수 있어.',
  },
  {
    icon: '🔢',
    question: '프로그래밍에서 "변수"란 무엇일까요?',
    options: ['변하는 숫자', '값을 저장하는 상자', '어려운 수학 문제', '컴퓨터의 일부분'],
    answer: 1,
    explanation: '변수는 값을 저장하는 상자 같은 거야! "점수 = 100" 이렇게 상자에 이름을 붙이고 값을 넣을 수 있어.',
  },
]

export default function QuizGame() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const q = QUESTIONS[current]

  function handleSelect(idx: number) {
    if (selected !== null) return
    setSelected(idx)
    if (idx === q.answer) {
      setScore(s => s + 1)
    }
  }

  function nextQuestion() {
    if (current + 1 >= QUESTIONS.length) {
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  function restart() {
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    const ratio = score / QUESTIONS.length
    const icon = ratio >= 0.8 ? '🏆' : ratio >= 0.5 ? '👍' : '💪'
    const msg = ratio >= 0.8 ? '대단해! 코딩 천재!' : ratio >= 0.5 ? '잘했어! 조금만 더 공부하자!' : '괜찮아! 다시 도전해보자!'

    return (
      <div className="quiz-page">
        <h2>🎯 코딩 & AI 퀴즈</h2>
        <div className="quiz-score">
          <div className="score-icon">{icon}</div>
          <h3>{score}점 / {QUESTIONS.length}점</h3>
          <p>{msg}</p>
          <button className="retry-btn" onClick={restart}>다시 도전하기</button>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz-page">
      <h2>🎯 코딩 & AI 퀴즈</h2>
      <p>문제 {current + 1} / {QUESTIONS.length}</p>

      <div className="quiz-progress">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`quiz-dot ${i < current ? 'done' : i === current ? 'current' : ''}`}
          />
        ))}
      </div>

      <div className="quiz-card">
        <div className="q-icon">{q.icon}</div>
        <h3>{q.question}</h3>
        <div className="quiz-options">
          {q.options.map((opt, i) => {
            let cls = 'quiz-option'
            if (selected !== null) {
              if (i === q.answer) cls += ' correct'
              else if (i === selected) cls += ' wrong'
              else cls += ' disabled'
            }
            return (
              <button key={i} className={cls} onClick={() => handleSelect(i)}>
                {opt}
              </button>
            )
          })}
        </div>
        {selected !== null && (
          <>
            <div className={`quiz-feedback ${selected === q.answer ? 'correct' : 'wrong'}`}>
              {q.explanation}
            </div>
            <button className="quiz-next" onClick={nextQuestion}>
              {current + 1 >= QUESTIONS.length ? '결과 보기' : '다음 문제 →'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
