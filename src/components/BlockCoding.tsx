import { useState, useRef, useEffect, useCallback } from 'react'

interface Block {
  id: string
  type: 'move' | 'turn' | 'repeat' | 'pen' | 'color'
  label: string
  value: number
  color?: string
}

const PALETTE: Omit<Block, 'id'>[] = [
  { type: 'move', label: '앞으로 가기', value: 30 },
  { type: 'turn', label: '오른쪽 돌기', value: 90 },
  { type: 'turn', label: '왼쪽 돌기', value: -90 },
  { type: 'repeat', label: '4번 반복', value: 4 },
  { type: 'pen', label: '펜 내리기', value: 1 },
  { type: 'pen', label: '펜 올리기', value: 0 },
  { type: 'color', label: '빨간색', value: 0, color: '#FF6B6B' },
  { type: 'color', label: '파란색', value: 0, color: '#4DABF7' },
  { type: 'color', label: '초록색', value: 0, color: '#51CF66' },
]

const cssClass: Record<string, string> = {
  move: 'move',
  turn: 'turn',
  repeat: 'repeat',
  pen: 'pen',
  color: 'color-block',
}

const bgColor: Record<string, string> = {
  move: '#6C63FF',
  turn: '#FF6B9D',
  repeat: '#FF8C42',
  pen: '#6BCB77',
  color: '#00D2FF',
}

export default function BlockCoding() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  const uid = () => Math.random().toString(36).slice(2, 9)

  const drawInitial = useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    c.width = c.offsetWidth
    c.height = c.offsetHeight
    ctx.fillStyle = '#FFF9E6'
    ctx.fillRect(0, 0, c.width, c.height)

    // grid
    ctx.strokeStyle = '#F0E6CC'
    ctx.lineWidth = 1
    for (let x = 0; x < c.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke()
    }
    for (let y = 0; y < c.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke()
    }

    // turtle
    const cx = c.width / 2, cy = c.height / 2
    drawTurtle(ctx, cx, cy, -90)
  }, [])

  useEffect(() => {
    drawInitial()
    const handleResize = () => drawInitial()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [drawInitial])

  function drawTurtle(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.fillStyle = '#6BCB77'
    ctx.beginPath()
    ctx.moveTo(15, 0)
    ctx.lineTo(-10, -10)
    ctx.lineTo(-5, 0)
    ctx.lineTo(-10, 10)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#4A9E5B'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }

  function handleDragStart(e: React.DragEvent, palette: Omit<Block, 'id'>) {
    e.dataTransfer.setData('text/plain', JSON.stringify(palette))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const data = e.dataTransfer.getData('text/plain')
    if (!data) return
    const palette = JSON.parse(data) as Omit<Block, 'id'>
    setBlocks(prev => [...prev, { ...palette, id: uid() }])
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(true)
  }

  function removeBlock(id: string) {
    setBlocks(prev => prev.filter(b => b.id !== id))
  }

  function resetAll() {
    cancelAnimationFrame(animRef.current)
    setBlocks([])
    setIsRunning(false)
    drawInitial()
  }

  async function runBlocks() {
    if (isRunning || blocks.length === 0) return
    setIsRunning(true)
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return

    // reset canvas
    c.width = c.offsetWidth
    c.height = c.offsetHeight
    ctx.fillStyle = '#FFF9E6'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.strokeStyle = '#F0E6CC'
    ctx.lineWidth = 1
    for (let x = 0; x < c.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke()
    }
    for (let y = 0; y < c.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke()
    }

    let tx = c.width / 2
    let ty = c.height / 2
    let tAngle = -90
    let penDown = true
    let penColor = '#6C63FF'

    ctx.strokeStyle = penColor
    ctx.lineWidth = 3
    ctx.lineCap = 'round'

    // Expand repeat blocks
    const expanded: Block[] = []
    let i = 0
    while (i < blocks.length) {
      if (blocks[i].type === 'repeat') {
        const repeatCount = blocks[i].value
        const repeatBlocks: Block[] = []
        i++
        while (i < blocks.length && blocks[i].type !== 'repeat') {
          repeatBlocks.push(blocks[i])
          i++
        }
        for (let r = 0; r < repeatCount; r++) {
          expanded.push(...repeatBlocks)
        }
      } else {
        expanded.push(blocks[i])
        i++
      }
    }

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    for (const block of expanded) {
      switch (block.type) {
        case 'move': {
          const rad = (tAngle * Math.PI) / 180
          const nx = tx + Math.cos(rad) * block.value
          const ny = ty + Math.sin(rad) * block.value
          if (penDown) {
            ctx.strokeStyle = penColor
            ctx.beginPath()
            ctx.moveTo(tx, ty)
            ctx.lineTo(nx, ny)
            ctx.stroke()
          }
          tx = nx
          ty = ny
          break
        }
        case 'turn':
          tAngle += block.value
          break
        case 'pen':
          penDown = block.value === 1
          break
        case 'color':
          if (block.color) penColor = block.color
          break
      }

      // redraw turtle
      ctx.save()
      drawTurtle(ctx, tx, ty, tAngle)
      ctx.restore()

      await delay(200)
    }

    drawTurtle(ctx, tx, ty, tAngle)
    setIsRunning(false)
  }

  return (
    <div className="block-coding">
      <h2>🧩 블록 코딩 놀이터</h2>
      <div className="block-coding-layout">
        <div className="block-palette">
          <h3>블록 상자</h3>
          {PALETTE.map((p, i) => (
            <div
              key={i}
              className={`palette-block ${cssClass[p.type]}`}
              draggable
              onDragStart={(e) => handleDragStart(e, p)}
            >
              {p.label}
            </div>
          ))}
        </div>

        <div className="code-area">
          <h3>내 코드</h3>
          <div
            className={`code-blocks ${dragOver ? 'drag-over' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragOver(false)}
          >
            {blocks.length === 0 ? (
              <div className="code-blocks-empty">여기에 블록을 놓아주세요!</div>
            ) : (
              blocks.map(b => (
                <div
                  key={b.id}
                  className="placed-block"
                  style={{ background: bgColor[b.type] }}
                >
                  <span>{b.label}</span>
                  <button className="remove-btn" onClick={() => removeBlock(b.id)}>
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
          <div className="code-buttons">
            <button className="btn-run" onClick={runBlocks} disabled={isRunning}>
              {isRunning ? '실행 중...' : '▶ 실행하기'}
            </button>
            <button className="btn-reset" onClick={resetAll}>
              🔄 초기화
            </button>
          </div>
        </div>

        <div className="canvas-area">
          <h3>실행 화면</h3>
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  )
}
