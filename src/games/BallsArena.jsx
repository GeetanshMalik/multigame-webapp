import React, { useRef, useEffect, useState } from 'react'
import { saveBestScore, incrementGamesPlayed, incrementWins } from '../utils/storage'

const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 250

function rand(min, max) {
  return Math.random() * (max - min) + min
}

export default function BallsArena({ settings, theme, onExit }) {
  const canvasRef = useRef(null)
  const [isRunning, setIsRunning] = useState(false)
  const [numBalls, setNumBalls] = useState(3)
  const [winner, setWinner] = useState(null)
  const [bet, setBet] = useState(null)
  const [gameStarted, setGameStarted] = useState(false)
  const ballsRef = useRef([])
  const powerupsRef = useRef([])
  const animationRef = useRef(null)
  const frameCountRef = useRef(0)

  const colors = [
    { name: 'Red', color: '#ef4444', light: '#fca5a5' },
    { name: 'Blue', color: '#3b82f6', light: '#93c5fd' },
    { name: 'Green', color: '#22c55e', light: '#86efac' },
    { name: 'Yellow', color: '#eab308', light: '#fde047' }
  ]

  const initializeBalls = () => {
    const newBalls = []
    for (let i = 0; i < numBalls; i++) {
      newBalls.push({
        x: rand(100, CANVAS_WIDTH - 100),
        y: rand(100, CANVAS_HEIGHT - 100),
        vx: rand(-3, 3) || 1.5,
        vy: rand(-3, 3) || 1.5,
        radius: 25,
        color: colors[i].color,
        lightColor: colors[i].light,
        name: colors[i].name,
        life: 10,
        maxLife: 10,
        hasBlade: false
      })
    }
    return newBalls
  }

  const startGame = () => {
    ballsRef.current = initializeBalls()
    powerupsRef.current = []
    frameCountRef.current = 0
    setIsRunning(true)
    setWinner(null)
    setGameStarted(true)
    incrementGamesPlayed('arena')
  }

  const handleBet = (colorName) => {
    setBet(colorName)
  }

  useEffect(() => {
    if (!isRunning || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const gameLoop = () => {
      frameCountRef.current++
      
      ctx.fillStyle = theme === 'dark' ? '#0f172a' : '#f8fafc'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.strokeStyle = theme === 'dark' ? '#1e293b' : '#e2e8f0'
      ctx.lineWidth = 1
      for (let x = 0; x < CANVAS_WIDTH; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, CANVAS_HEIGHT)
        ctx.stroke()
      }
      for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(CANVAS_WIDTH, y)
        ctx.stroke()
      }

      // Update ball physics
      ballsRef.current.forEach(ball => {
        ball.x += ball.vx
        ball.y += ball.vy

        // Keep minimum velocity (faster than before)
        if (Math.abs(ball.vx) < 3) ball.vx = ball.vx > 0 ? 3 : -3
        if (Math.abs(ball.vy) < 3) ball.vy = ball.vy > 0 ? 3 : -3

        // Wall collision
        if (ball.x - ball.radius < 0) {
          ball.x = ball.radius
          ball.vx = Math.abs(ball.vx) * 0.95
        }
        if (ball.x + ball.radius > CANVAS_WIDTH) {
          ball.x = CANVAS_WIDTH - ball.radius
          ball.vx = -Math.abs(ball.vx) * 0.95
        }
        if (ball.y - ball.radius < 0) {
          ball.y = ball.radius
          ball.vy = Math.abs(ball.vy) * 0.95
        }
        if (ball.y + ball.radius > CANVAS_HEIGHT) {
          ball.y = CANVAS_HEIGHT - ball.radius
          ball.vy = -Math.abs(ball.vy) * 0.95
        }

        // Light friction
        ball.vx *= 0.998
        ball.vy *= 0.998
      })

      // Ball collisions
      for (let i = 0; i < ballsRef.current.length; i++) {
        for (let j = i + 1; j < ballsRef.current.length; j++) {
          const a = ballsRef.current[i]
          const b = ballsRef.current[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < a.radius + b.radius) {
            const angle = Math.atan2(dy, dx)
            const sin = Math.sin(angle)
            const cos = Math.cos(angle)

            const vx1 = a.vx * cos + a.vy * sin
            const vy1 = a.vy * cos - a.vx * sin
            const vx2 = b.vx * cos + b.vy * sin
            const vy2 = b.vy * cos - b.vx * sin

            a.vx = (vx2 * cos - vy1 * sin) * 0.95
            a.vy = (vy1 * cos + vx2 * sin) * 0.95
            b.vx = (vx1 * cos - vy2 * sin) * 0.95
            b.vy = (vy2 * cos + vx1 * sin) * 0.95

            const overlap = (a.radius + b.radius - distance) / 2
            const moveX = overlap * cos
            const moveY = overlap * sin
            a.x -= moveX
            a.y -= moveY
            b.x += moveX
            b.y += moveY

            // Damage logic: only if one has blade powerup
            if (a.hasBlade && !b.hasBlade) {
              b.life -= 1
            } else if (b.hasBlade && !a.hasBlade) {
              a.life -= 1
            } else if (!a.hasBlade && !b.hasBlade) {
              // Normal collision - minimal damage
              a.life -= 0.1
              b.life -= 0.1
            }
          }
        }
      }

      // Spawn powerups (slower spawn rate)
      if (frameCountRef.current % 250 === 0 && powerupsRef.current.length < 2) {
        const powerupType = Math.random()
        let type
        if (powerupType < 0.33) type = 'life'
        else if (powerupType < 0.66) type = 'speed'
        else type = 'blade'
        
        powerupsRef.current.push({
          x: rand(30, CANVAS_WIDTH - 30),
          y: rand(30, CANVAS_HEIGHT - 30),
          type: type,
          ttl: 350,
          radius: 15
        })
      }

      // Update powerups
      powerupsRef.current = powerupsRef.current.filter(p => {
        p.ttl--
        return p.ttl > 0
      })

      // Check powerup collection
      ballsRef.current.forEach(ball => {
        powerupsRef.current = powerupsRef.current.filter(p => {
          const dx = p.x - ball.x
          const dy = p.y - ball.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < ball.radius + p.radius) {
            if (p.type === 'life') {
              ball.life = Math.min(ball.maxLife, ball.life + 1)
            } else if (p.type === 'speed') {
              ball.vx *= 1.3
              ball.vy *= 1.3
            } else if (p.type === 'blade') {
              ball.hasBlade = true
              // Blade lasts for 5 seconds
              setTimeout(() => {
                if (ballsRef.current.includes(ball)) {
                  ball.hasBlade = false
                }
              }, 10000)
            }
            return false
          }
          return true
        })
      })

      // Remove dead balls
      ballsRef.current = ballsRef.current.filter(b => b.life > 0)

      // Check for winner
      if (ballsRef.current.length === 1 && numBalls > 1) {
        setWinner(ballsRef.current[0].name)
        setIsRunning(false)
        
        if (bet === ballsRef.current[0].name) {
          incrementWins('arena')
          saveBestScore('arena', 10)
        }
        return
      } else if (ballsRef.current.length === 0) {
        setWinner('Draw')
        setIsRunning(false)
        return
      }

      // Draw powerups
      powerupsRef.current.forEach(p => {
        const pulse = 1 + Math.sin(frameCountRef.current * 0.1) * 0.2
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2)
        
        if (p.type === 'life') {
          ctx.fillStyle = '#22c55e'
        } else if (p.type === 'speed') {
          ctx.fillStyle = '#f59e0b'
        } else if (p.type === 'blade') {
          ctx.fillStyle = '#dc2626'
        }
        
        ctx.fill()
        ctx.strokeStyle = 'white'
        ctx.lineWidth = 2
        ctx.stroke()

        ctx.fillStyle = 'white'
        ctx.font = 'bold 16px Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        
        if (p.type === 'life') {
          ctx.fillText('❤️', p.x, p.y)
        } else if (p.type === 'speed') {
          ctx.fillText('⚡', p.x, p.y)
        } else if (p.type === 'blade') {
          ctx.fillText('🗡️', p.x, p.y)
        }
      })

      // Draw balls
      ballsRef.current.forEach(ball => {
        ctx.beginPath()
        ctx.arc(ball.x + 3, ball.y + 3, ball.radius, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(0,0,0,0.2)'
        ctx.fill()

        const gradient = ctx.createRadialGradient(
          ball.x - ball.radius / 3,
          ball.y - ball.radius / 3,
          0,
          ball.x,
          ball.y,
          ball.radius
        )
        gradient.addColorStop(0, ball.lightColor)
        gradient.addColorStop(1, ball.color)

        ctx.beginPath()
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()
        
        // Blade effect
        if (ball.hasBlade) {
          ctx.strokeStyle = '#dc2626'
          ctx.lineWidth = 4
          ctx.stroke()
          
          // Draw blade icon
          ctx.fillStyle = 'white'
          ctx.font = 'bold 20px Arial'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('🗡️', ball.x, ball.y - ball.radius - 10)
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.3)'
          ctx.lineWidth = 2
          ctx.stroke()
        }

        const barWidth = 35
        const barHeight = 4
        ctx.fillStyle = 'rgba(0,0,0,0.3)'
        ctx.fillRect(ball.x - barWidth / 2, ball.y - ball.radius - 18, barWidth, barHeight)

        const lifeWidth = (ball.life / ball.maxLife) * barWidth
        ctx.fillStyle = ball.life > 5 ? '#22c55e' : ball.life > 3 ? '#eab308' : '#ef4444'
        ctx.fillRect(ball.x - barWidth / 2, ball.y - ball.radius - 18, lifeWidth, barHeight)

        ctx.fillStyle = theme === 'dark' ? 'white' : 'black'
        ctx.font = 'bold 14px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(Math.ceil(ball.life), ball.x, ball.y + 5)
      })

      if (isRunning) {
        animationRef.current = requestAnimationFrame(gameLoop)
      }
    }

    animationRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isRunning, theme, bet, numBalls])

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            <span>⚽</span> Balls Arena
          </h2>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Bet on a winner and watch the battle!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={onExit} className="btn-outline">
            ✕ Exit
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr,300px] gap-6">
        <div className="card p-4">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="w-full rounded-xl border-4 border-slate-200 dark:border-slate-700"
          />
        </div>

        <div className="space-y-4">
          {!gameStarted && (
            <div className="card">
              <h3 className={`text-lg font-bold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                Setup Game
              </h3>

              <div className="mb-4">
                <label className={`block text-sm font-semibold mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  Number of Balls
                </label>
                <select
                  value={numBalls}
                  onChange={(e) => setNumBalls(Number(e.target.value))}
                  className={`w-full px-4 py-2 rounded-lg border-2 ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-slate-800 border-slate-200'
                  }`}
                >
                  <option value={2}>2 Balls</option>
                  <option value={3}>3 Balls</option>
                  <option value={4}>4 Balls</option>
                </select>
              </div>

              <div className="mb-4">
                <label className={`block text-sm font-semibold mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  Place Your Bet
                </label>
                <div className="space-y-2">
                  {colors.slice(0, numBalls).map((c, i) => (
                    <button
                      key={i}
                      onClick={() => handleBet(c.name)}
                      className={`w-full px-4 py-3 rounded-lg font-bold transition-all ${
                        bet === c.name
                          ? 'ring-4 ring-offset-2 ring-primary-500 scale-105'
                          : 'hover:scale-102'
                      }`}
                      style={{
                        backgroundColor: c.color,
                        color: 'white'
                      }}
                    >
                      {bet === c.name && '✓ '}
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={startGame}
                disabled={!bet}
                className="btn-primary w-full"
              >
                🎮 Start Battle!
              </button>
            </div>
          )}

          {gameStarted && (
            <div className="card">
              <h3 className={`text-sm font-bold mb-3 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                Your Bet
              </h3>
              <div
                className="px-4 py-3 rounded-lg font-bold text-white text-center"
                style={{
                  backgroundColor: colors.find(c => c.name === bet)?.color || '#gray'
                }}
              >
                {bet}
              </div>

              {isRunning && (
                <button
                  onClick={() => setIsRunning(false)}
                  className="btn-secondary w-full mt-3"
                >
                  ⏸️ Pause
                </button>
              )}

              {!isRunning && !winner && (
                <button
                  onClick={() => setIsRunning(true)}
                  className="btn-primary w-full mt-3"
                >
                  ▶️ Resume
                </button>
              )}
            </div>
          )}

          <div className={`card ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-slate-800 to-slate-900'
              : 'bg-gradient-to-br from-blue-50 to-purple-50'
          }`}>
            <h3 className={`text-sm font-bold mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              How to Play
            </h3>
            <div className={`text-sm space-y-2 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <p>⚽ Balls collide and lose life</p>
              <p>❤️ Green powerup = +1 life</p>
              <p>⚡ Orange powerup = speed boost</p>
              <p>🗡️ Red powerup = Blade (damages others!)</p>
              <p>🏆 Last ball wins!</p>
              <p>🎯 Bet correctly to score</p>
            </div>
          </div>
        </div>
      </div>

      {winner && (
        <div className="victory-modal">
          <div className="victory-content">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">
                {bet === winner ? '🏆' : '😢'}
              </div>

              <h3 className={`text-2xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                {winner === 'Draw' ? 'Draw!' : `${winner} Wins!`}
              </h3>

              <p className={`text-lg mb-6 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}>
                {bet === winner
                  ? '🎉 You won your bet! Great prediction!'
                  : `You bet on ${bet}. Better luck next time!`}
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    setGameStarted(false)
                    setBet(null)
                    setWinner(null)
                    ballsRef.current = []
                  }}
                  className="btn-primary"
                >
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