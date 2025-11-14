import React, { useState, useEffect, useRef, useCallback } from 'react'
import { saveBestScore, incrementGamesPlayed, incrementWins } from '../utils/storage'

const GRID_SIZE = 20
const CELL_SIZE = 20

// Initial snake position (center of grid)
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
]

/**
 * Snake Game Component
 * Classic snake game with difficulty levels
 */
export default function Snake({ settings, theme, onExit }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState({ x: 15, y: 15 })
  const [direction, setDirection] = useState({ x: 1, y: 0 })
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [showVictory, setShowVictory] = useState(false)
  const [isNewRecord, setIsNewRecord] = useState(false)

  const gameLoopRef = useRef(null)
  const directionRef = useRef(direction)

  // Get speed based on difficulty
  const getSpeed = () => {
    const difficulty = settings?.difficulty?.snake || 'normal'
    switch (difficulty) {
      case 'easy': return 200
      case 'hard': return 80
      default: return 120
    }
  }

  // Generate random food position
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    }
    // Make sure food doesn't spawn on snake
    const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)
    if (onSnake) return generateFood()
    return newFood
  }, [snake])

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver) return

      switch (e.key) {
        case 'ArrowUp':
          if (directionRef.current.y === 0) {
            setDirection({ x: 0, y: -1 })
            directionRef.current = { x: 0, y: -1 }
          }
          e.preventDefault()
          break
        case 'ArrowDown':
          if (directionRef.current.y === 0) {
            setDirection({ x: 0, y: 1 })
            directionRef.current = { x: 0, y: 1 }
          }
          e.preventDefault()
          break
        case 'ArrowLeft':
          if (directionRef.current.x === 0) {
            setDirection({ x: -1, y: 0 })
            directionRef.current = { x: -1, y: 0 }
          }
          e.preventDefault()
          break
        case 'ArrowRight':
          if (directionRef.current.x === 0) {
            setDirection({ x: 1, y: 0 })
            directionRef.current = { x: 1, y: 0 }
          }
          e.preventDefault()
          break
        case ' ':
          setIsPaused(p => !p)
          e.preventDefault()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameOver])

  // Handle touch swipe controls
  useEffect(() => {
    let touchStartX = 0
    let touchStartY = 0

    const handleTouchStart = (e) => {
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    }

    const handleTouchEnd = (e) => {
      if (gameOver) return

      const touchEndX = e.changedTouches[0].clientX
      const touchEndY = e.changedTouches[0].clientY
      const dx = touchEndX - touchStartX
      const dy = touchEndY - touchStartY

      if (Math.abs(dx) > Math.abs(dy)) {
        // Horizontal swipe
        if (dx > 30 && directionRef.current.x === 0) {
          setDirection({ x: 1, y: 0 })
          directionRef.current = { x: 1, y: 0 }
        } else if (dx < -30 && directionRef.current.x === 0) {
          setDirection({ x: -1, y: 0 })
          directionRef.current = { x: -1, y: 0 }
        }
      } else {
        // Vertical swipe
        if (dy > 30 && directionRef.current.y === 0) {
          setDirection({ x: 0, y: 1 })
          directionRef.current = { x: 0, y: 1 }
        } else if (dy < -30 && directionRef.current.y === 0) {
          setDirection({ x: 0, y: -1 })
          directionRef.current = { x: 0, y: -1 }
        }
      }
    }

    window.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchend', handleTouchEnd)
    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [gameOver])

  // Game loop
  useEffect(() => {
    if (gameOver || isPaused) return

    gameLoopRef.current = setInterval(() => {
      setSnake(prevSnake => {
        const newHead = {
          x: (prevSnake[0].x + directionRef.current.x + GRID_SIZE) % GRID_SIZE,
          y: (prevSnake[0].y + directionRef.current.y + GRID_SIZE) % GRID_SIZE
        }

        // Check collision with self
        const hitSelf = prevSnake.some(segment => 
          segment.x === newHead.x && segment.y === newHead.y
        )

        if (hitSelf) {
          setGameOver(true)
          incrementGamesPlayed('snake')
          const isRecord = saveBestScore('snake', score)
          if (isRecord) setIsNewRecord(true)
          
          // Win if score is above certain threshold based on difficulty
          const difficulty = settings?.difficulty?.snake || 'normal'
          const winThreshold = difficulty === 'easy' ? 5 : difficulty === 'hard' ? 15 : 10
          if (score >= winThreshold) {
            incrementWins('snake')
          }
          
          setShowVictory(true)
          return prevSnake
        }

        // Check if food is eaten
        const ateFood = newHead.x === food.x && newHead.y === food.y

        if (ateFood) {
          setScore(s => s + 1)
          setFood(generateFood())
          return [newHead, ...prevSnake]
        }

        // Move snake
        const newSnake = [newHead, ...prevSnake]
        newSnake.pop()
        return newSnake
      })
    }, getSpeed())

    return () => clearInterval(gameLoopRef.current)
  }, [gameOver, isPaused, food, score, generateFood])

  const handleRestart = () => {
    setSnake(INITIAL_SNAKE)
    setFood({ x: 15, y: 15 })
    setDirection({ x: 1, y: 0 })
    directionRef.current = { x: 1, y: 0 }
    setGameOver(false)
    setScore(0)
    setIsPaused(false)
    setShowVictory(false)
    setIsNewRecord(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Game Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            <span>🐍</span> Snake Game
          </h2>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Difficulty: {settings?.difficulty?.snake || 'normal'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-xl font-bold ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-md'
          }`}>
            <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>
              Score:
            </span>
            <span className="ml-2 text-primary-500 text-xl">{score}</span>
          </div>

          <button onClick={handleRestart} className="btn-secondary">
            🔄 Restart
          </button>

          <button onClick={onExit} className="btn-outline">
            ✕ Exit
          </button>
        </div>
      </div>

      {/* Game Board */}
      <div className="card p-0 overflow-hidden">
        <div 
          className="relative"
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
            margin: '0 auto'
          }}
        >
          {/* Grid Background */}
          <svg
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className={theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}
          >
            {/* Grid lines */}
            {Array.from({ length: GRID_SIZE }).map((_, i) => (
              <g key={i}>
                <line
                  x1={i * CELL_SIZE}
                  y1={0}
                  x2={i * CELL_SIZE}
                  y2={GRID_SIZE * CELL_SIZE}
                  stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                  strokeWidth="0.5"
                />
                <line
                  x1={0}
                  y1={i * CELL_SIZE}
                  x2={GRID_SIZE * CELL_SIZE}
                  y2={i * CELL_SIZE}
                  stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                  strokeWidth="0.5"
                />
              </g>
            ))}

            {/* Food (Apple) */}
            <g transform={`translate(${food.x * CELL_SIZE + CELL_SIZE / 2}, ${food.y * CELL_SIZE + CELL_SIZE / 2})`}>
              <circle r={CELL_SIZE * 0.4} fill="#ef4444" />
              <circle r={CELL_SIZE * 0.35} fill="#f87171" />
              <rect
                x={-CELL_SIZE * 0.05}
                y={-CELL_SIZE * 0.45}
                width={CELL_SIZE * 0.1}
                height={CELL_SIZE * 0.15}
                fill="#16a34a"
                rx={CELL_SIZE * 0.02}
              />
            </g>

            {/* Snake */}
            {snake.map((segment, index) => (
              <g key={index}>
                <rect
                  x={segment.x * CELL_SIZE + 1}
                  y={segment.y * CELL_SIZE + 1}
                  width={CELL_SIZE - 2}
                  height={CELL_SIZE - 2}
                  fill={index === 0 ? 'url(#snakeHeadGradient)' : '#06b6d4'}
                  rx={CELL_SIZE * 0.2}
                />
                {index === 0 && (
                  <>
                    {/* Eyes */}
                    <circle
                      cx={segment.x * CELL_SIZE + CELL_SIZE * 0.35}
                      cy={segment.y * CELL_SIZE + CELL_SIZE * 0.35}
                      r={CELL_SIZE * 0.1}
                      fill="white"
                    />
                    <circle
                      cx={segment.x * CELL_SIZE + CELL_SIZE * 0.65}
                      cy={segment.y * CELL_SIZE + CELL_SIZE * 0.35}
                      r={CELL_SIZE * 0.1}
                      fill="white"
                    />
                  </>
                )}
              </g>
            ))}

            <defs>
              <linearGradient id="snakeHeadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Pause Overlay */}
          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-white text-4xl font-bold animate-pulse">
                ⏸️ PAUSED
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls Info */}
      <div className={`mt-4 card bg-gradient-to-r ${
        theme === 'dark' 
          ? 'from-slate-800 to-slate-900' 
          : 'from-blue-50 to-purple-50'
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h4 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Controls
            </h4>
            <div className={`text-sm space-y-1 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              <p>⌨️ Arrow Keys: Move snake</p>
              <p>📱 Swipe: Mobile controls</p>
              <p>Space: Pause/Resume</p>
            </div>
          </div>

          <div>
            <h4 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Tips
            </h4>
            <div className={`text-sm space-y-1 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              <p>🍎 Eat apples to grow</p>
              <p>🚫 Don't hit yourself</p>
              <p>🔄 Snake wraps around edges</p>
            </div>
          </div>
        </div>
      </div>

      {/* Victory Modal */}
      {showVictory && (
        <div className="victory-modal">
          <div className="victory-content">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">
                {isNewRecord ? '🏆' : '💀'}
              </div>
              
              <h3 className={`text-2xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                {isNewRecord ? 'New Record!' : 'Game Over!'}
              </h3>
              
              <p className={`text-lg mb-6 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}>
                Final Score: <span className="font-bold text-primary-500">{score}</span>
              </p>

              {isNewRecord && (
                <p className={`mb-6 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  🎉 Congratulations! You've set a new high score!
                </p>
              )}

              <div className="flex gap-3 justify-center">
                <button onClick={handleRestart} className="btn-primary">
                  🔄 Play Again
                </button>
                <button onClick={onExit} className="btn-secondary">
                  🏠 Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}