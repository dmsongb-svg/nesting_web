import { useState, useRef, useEffect, useCallback } from 'react'

const PRESETS: { label: string; code: string }[] = [
  {
    label: '네모',
    code: `반복 4 {
  앞으로 80
  오른쪽 90
}`,
  },
  {
    label: '세모',
    code: `반복 3 {
  앞으로 100
  오른쪽 120
}`,
  },
  {
    label: '별',
    code: `반복 5 {
  앞으로 100
  오른쪽 144
}`,
  },
  {
    label: '원',
    code: `반복 36 {
  앞으로 10
  오른쪽 10
}`,
  },
  {
    label: '꽃',
    code: `반복 6 {
  반복 36 {
    앞으로 5
    오른쪽 10
  }
  오른쪽 60
}`,
  },
  {
    label: '나선',
    code: `색 빨강
반복 50 {
  앞으로 길이
  오른쪽 91
  길이 +3
}`,
  },
]

export default function DrawingCode() {
  const [code, setCode] = useState(PRESETS[0].code)
  const [isRunning, setIsRunning] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stopRef = useRef(false)

  const resetCanvas = useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    c.width = c.offsetWidth
    c.height = c.offsetHeight
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#FFFDF0'
    ctx.fillRect(0, 0, c.width, c.height)

    // draw grid
    ctx.strokeStyle = '#F0E6CC'
    ctx.lineWidth = 0.5
    for (let x = 0; x < c.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke()
    }
    for (let y = 0; y < c.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke()
    }
  }, [])

  useEffect(() => {
    resetCanvas()
    window.addEventListener('resize', resetCanvas)
    return () => window.removeEventListener('resize', resetCanvas)
  }, [resetCanvas])

  function parseColor(name: string): string {
    const map: Record<string, string> = {
      '빨강': '#FF6B6B', '빨간색': '#FF6B6B', '빨간': '#FF6B6B',
      '파랑': '#4DABF7', '파란색': '#4DABF7', '파란': '#4DABF7',
      '초록': '#51CF66', '초록색': '#51CF66',
      '노랑': '#FFD93D', '노란색': '#FFD93D', '노란': '#FFD93D',
      '보라': '#A78BFA', '보라색': '#A78BFA',
      '주황': '#FF8C42', '주황색': '#FF8C42',
      '분홍': '#FF6B9D', '분홍색': '#FF6B9D',
      '검정': '#2D3436', '검은색': '#2D3436',
    }
    return map[name] || '#6C63FF'
  }

  async function runCode() {
    if (isRunning) return
    setIsRunning(true)
    stopRef.current = false

    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return

    resetCanvas()

    let x = c.width / 2
    let y = c.height / 2
    let angle = -90
    let penColor = '#6C63FF'
    let lineWidth = 3
    let variableLength = 5

    ctx.strokeStyle = penColor
    ctx.lineWidth = lineWidth
    ctx.lineCap = 'round'

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    // Simple parser
    const lines = code.split('\n').map(l => l.trim()).filter(l => l.length > 0)

    interface Command {
      type: 'forward' | 'right' | 'left' | 'color' | 'width' | 'length_add'
      value: number | string
    }

    function parseCommands(lines: string[]): Command[] {
      const commands: Command[] = []
      let i = 0

      while (i < lines.length) {
        const line = lines[i]

        if (line.startsWith('반복')) {
          const match = line.match(/반복\s+(\d+)\s*\{?/)
          if (match) {
            const count = parseInt(match[1])
            const innerLines: string[] = []
            i++
            let depth = 0
            while (i < lines.length) {
              if (lines[i] === '}' && depth === 0) { i++; break }
              if (lines[i].includes('{')) depth++
              if (lines[i] === '}') { depth--; i++; continue }
              innerLines.push(lines[i])
              i++
            }
            const inner = parseCommands(innerLines)
            for (let r = 0; r < count; r++) {
              commands.push(...inner)
            }
          } else {
            i++
          }
        } else if (line.startsWith('앞으로')) {
          const match = line.match(/앞으로\s+(.+)/)
          if (match) {
            const val = match[1].trim()
            if (val === '길이') {
              commands.push({ type: 'forward', value: 'var' })
            } else {
              commands.push({ type: 'forward', value: parseInt(val) || 30 })
            }
          }
          i++
        } else if (line.startsWith('오른쪽')) {
          const match = line.match(/오른쪽\s+(\d+)/)
          if (match) commands.push({ type: 'right', value: parseInt(match[1]) })
          i++
        } else if (line.startsWith('왼쪽')) {
          const match = line.match(/왼쪽\s+(\d+)/)
          if (match) commands.push({ type: 'left', value: parseInt(match[1]) })
          i++
        } else if (line.startsWith('색')) {
          const match = line.match(/색\s+(.+)/)
          if (match) commands.push({ type: 'color', value: match[1].trim() })
          i++
        } else if (line.startsWith('굵기')) {
          const match = line.match(/굵기\s+(\d+)/)
          if (match) commands.push({ type: 'width', value: parseInt(match[1]) })
          i++
        } else if (line.startsWith('길이')) {
          const match = line.match(/길이\s+\+(\d+)/)
          if (match) commands.push({ type: 'length_add', value: parseInt(match[1]) })
          i++
        } else {
          i++
        }
      }
      return commands
    }

    const commands = parseCommands(lines)

    for (const cmd of commands) {
      if (stopRef.current) break

      switch (cmd.type) {
        case 'forward': {
          const dist = cmd.value === 'var' ? variableLength : (cmd.value as number)
          const rad = (angle * Math.PI) / 180
          const nx = x + Math.cos(rad) * dist
          const ny = y + Math.sin(rad) * dist
          ctx.strokeStyle = penColor
          ctx.lineWidth = lineWidth
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(nx, ny)
          ctx.stroke()
          x = nx
          y = ny
          break
        }
        case 'right':
          angle += cmd.value as number
          break
        case 'left':
          angle -= cmd.value as number
          break
        case 'color':
          penColor = parseColor(cmd.value as string)
          break
        case 'width':
          lineWidth = cmd.value as number
          break
        case 'length_add':
          variableLength += cmd.value as number
          break
      }

      await delay(30)
    }

    // draw turtle at final position
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.fillStyle = '#6BCB77'
    ctx.beginPath()
    ctx.moveTo(12, 0)
    ctx.lineTo(-8, -8)
    ctx.lineTo(-4, 0)
    ctx.lineTo(-8, 8)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    setIsRunning(false)
  }

  function handleStop() {
    stopRef.current = true
    setIsRunning(false)
  }

  return (
    <div className="drawing-page">
      <h2>🎨 그림 그리기 코딩</h2>
      <div className="drawing-layout">
        <div className="drawing-editor">
          <h3>코드 작성</h3>
          <div className="drawing-presets">
            {PRESETS.map((p, i) => (
              <button key={i} onClick={() => setCode(p.code)}>{p.label}</button>
            ))}
          </div>
          <textarea
            className="drawing-textarea"
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="여기에 명령을 입력하세요..."
          />
          <div className="drawing-buttons">
            <button className="btn-run" onClick={runCode} disabled={isRunning}>
              {isRunning ? '그리는 중...' : '▶ 그리기'}
            </button>
            <button className="btn-reset" onClick={isRunning ? handleStop : resetCanvas}>
              {isRunning ? '⏹ 멈추기' : '🔄 지우기'}
            </button>
          </div>
          <div className="drawing-help">
            <strong>사용할 수 있는 명령어:</strong><br />
            <code>앞으로 50</code> — 50만큼 앞으로 가기<br />
            <code>오른쪽 90</code> — 오른쪽으로 90도 돌기<br />
            <code>왼쪽 90</code> — 왼쪽으로 90도 돌기<br />
            <code>색 빨강</code> — 펜 색 바꾸기<br />
            <code>굵기 5</code> — 펜 굵기 바꾸기<br />
            <code>반복 4 {'{'} ... {'}'}</code> — 반복하기
          </div>
        </div>
        <div className="drawing-canvas-wrap">
          <h3>그림판</h3>
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  )
}
