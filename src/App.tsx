import { useState } from 'react'
import './App.css'
import Home from './pages/Home'
import BlockCoding from './components/BlockCoding'
import AIExplorer from './components/AIExplorer'
import QuizGame from './components/QuizGame'
import DrawingCode from './components/DrawingCode'

type Page = 'home' | 'blocks' | 'ai' | 'quiz' | 'draw'

function App() {
  const [page, setPage] = useState<Page>('home')

  const nav = (target: Page) => setPage(target)

  return (
    <>
      <nav className="app-nav">
        <button className={page === 'home' ? 'active' : ''} onClick={() => nav('home')}>
          HOME
        </button>
        <button className={page === 'blocks' ? 'active' : ''} onClick={() => nav('blocks')}>
          BLOCK CODING
        </button>
        <button className={page === 'ai' ? 'active' : ''} onClick={() => nav('ai')}>
          AI EXPLORE
        </button>
        <button className={page === 'quiz' ? 'active' : ''} onClick={() => nav('quiz')}>
          QUIZ
        </button>
        <button className={page === 'draw' ? 'active' : ''} onClick={() => nav('draw')}>
          DRAW
        </button>
      </nav>

      {page === 'home' && <Home onNavigate={nav} />}
      {page === 'blocks' && <BlockCoding />}
      {page === 'ai' && <AIExplorer />}
      {page === 'quiz' && <QuizGame />}
      {page === 'draw' && <DrawingCode />}
    </>
  )
}

export default App
