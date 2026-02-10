interface HomeProps {
  onNavigate: (page: 'blocks' | 'ai' | 'quiz' | 'draw') => void
}

export default function Home({ onNavigate }: HomeProps) {
  return (
    <div className="home">
      <div className="home-hero">
        <div className="mascot" role="img" aria-label="robot mascot">
          🤖
        </div>
        <h1>코딩 친구에 오신 걸 환영해요!</h1>
        <p>
          안녕! 나는 코딩 친구 <strong>코보</strong>야!<br />
          함께 코딩과 AI의 세계를 탐험하자!
        </p>
      </div>

      <div className="feature-grid">
        <div className="feature-card" onClick={() => onNavigate('blocks')}>
          <div className="icon">🧩</div>
          <h3>블록 코딩</h3>
          <p>블록을 쌓아서 캐릭터를 움직여 보자! 드래그해서 코드를 만들어봐!</p>
        </div>

        <div className="feature-card" onClick={() => onNavigate('ai')}>
          <div className="icon">🧠</div>
          <h3>AI 탐험</h3>
          <p>AI가 뭔지 알아보자! 패턴 찾기, 분류하기 등 재미있는 활동이 있어!</p>
        </div>

        <div className="feature-card" onClick={() => onNavigate('quiz')}>
          <div className="icon">🎯</div>
          <h3>코딩 퀴즈</h3>
          <p>코딩과 AI에 대한 퀴즈를 풀어보자! 얼마나 알고 있는지 확인해봐!</p>
        </div>

        <div className="feature-card" onClick={() => onNavigate('draw')}>
          <div className="icon">🎨</div>
          <h3>그림 그리기 코딩</h3>
          <p>코드로 멋진 그림을 그려보자! 거북이에게 명령을 내려봐!</p>
        </div>
      </div>
    </div>
  )
}
