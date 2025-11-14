import React, { useState, useEffect } from 'react'
import { saveBestScore, incrementGamesPlayed, incrementWins } from '../utils/storage'

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
]

function checkWinner(board) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] }
    }
  }
  if (board.every(cell => cell !== null)) {
    return { winner: 'draw', line: [] }
  }
  return null
}

function minimaxHard(board, player) {
  const result = checkWinner(board)
  if (result?.winner === 'X') return { score: -1 }
  if (result?.winner === 'O') return { score: 1 }
  if (result?.winner === 'draw') return { score: 0 }

  const moves = []
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const newBoard = [...board]
      newBoard[i] = player
      const next = minimaxHard(newBoard, player === 'O' ? 'X' : 'O')
      moves.push({ i, score: next.score })
    }
  }

  if (player === 'O') {
    return moves.reduce((a, b) => a.score > b.score ? a : b)
  }
  return moves.reduce((a, b) => a.score < b.score ? a : b)
}

function minimaxMedium(board) {
  if (Math.random() < 0.3) {
    const empty = board.map((cell, i) => cell === null ? i : null).filter(i => i !== null)
    return { i: empty[Math.floor(Math.random() * empty.length)] }
  }

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const testBoard = [...board]
      testBoard[i] = 'O'
      if (checkWinner(testBoard)?.winner === 'O') {
        return { i }
      }
    }
  }

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const testBoard = [...board]
      testBoard[i] = 'X'
      if (checkWinner(testBoard)?.winner === 'X') {
        return { i }
      }
    }
  }

  if (!board[4]) return { i: 4 }

  const corners = [0, 2, 6, 8].filter(i => !board[i])
  if (corners.length > 0) {
    return { i: corners[Math.floor(Math.random() * corners.length)] }
  }

  const empty = board.map((cell, i) => cell === null ? i : null).filter(i => i !== null)
  return { i: empty[Math.floor(Math.random() * empty.length)] }
}

function minimaxEasy(board) {
  if (Math.random() < 0.8) {
    const empty = board.map((cell, i) => cell === null ? i : null).filter(i => i !== null)
    return { i: empty[Math.floor(Math.random() * empty.length)] }
  }

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const testBoard = [...board]
      testBoard[i] = 'X'
      if (checkWinner(testBoard)?.winner === 'X') {
        return { i }
      }
    }
  }

  const empty = board.map((cell, i) => cell === null ? i : null).filter(i => i !== null)
  return { i: empty[Math.floor(Math.random() * empty.length)] }
}

export default function TicTacToe({ settings, theme, onExit }) {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [gameMode, setGameMode] = useState(null)
  const [currentPlayer, setCurrentPlayer] = useState('X')
  const [gameResult, setGameResult] = useState(null)
  const [winningLine, setWinningLine] = useState([])
  const [showVictory, setShowVictory] = useState(false)
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 })
  const [isAiThinking, setIsAiThinking] = useState(false)

  const difficulty = settings?.difficulty?.ticTacToe || 'hard'

  useEffect(() => {
    const result = checkWinner(board)
    if (result && !gameResult) {
      setGameResult(result.winner)
      setWinningLine(result.line)
      setTimeout(() => {
        setShowVictory(true)
        incrementGamesPlayed('ticTacToe')
        
        if (result.winner === 'X') {
          incrementWins('ticTacToe')
          saveBestScore('ticTacToe', scores.X + 1)
        }

        setScores(prev => ({
          ...prev,
          [result.winner === 'draw' ? 'draws' : result.winner]: 
            prev[result.winner === 'draw' ? 'draws' : result.winner] + 1
        }))
      }, 1000)
    }
  }, [board])

  useEffect(() => {
    if (gameMode === 'ai' && currentPlayer === 'O' && !gameResult && !showVictory && !isAiThinking) {
      setIsAiThinking(true)
      const timeoutId = setTimeout(() => {
        if (gameResult || showVictory) {
          setIsAiThinking(false)
          return
        }
        
        let move
        if (difficulty === 'hard') {
          move = minimaxHard(board, 'O')
        } else if (difficulty === 'normal') {
          move = minimaxMedium(board)
        } else {
          move = minimaxEasy(board)
        }

        if (typeof move?.i === 'number' && !board[move.i] && !gameResult && !showVictory) {
          const newBoard = [...board]
          newBoard[move.i] = 'O'
          setBoard(newBoard)
          setCurrentPlayer('X')
        }
        setIsAiThinking(false)
      }, 800)
      
      return () => {
        clearTimeout(timeoutId)
        setIsAiThinking(false)
      }
    }
  }, [currentPlayer, gameMode, gameResult, showVictory])

  const handleMove = (index) => {
    if (board[index] || gameResult || showVictory || isAiThinking) return

    const newBoard = [...board]
    newBoard[index] = currentPlayer
    setBoard(newBoard)
    setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X')
  }

  const resetBoard = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setGameResult(null)
    setWinningLine([])
    setShowVictory(false)
    setIsAiThinking(false)
  }

  const resetAll = () => {
    resetBoard()
    setScores({ X: 0, O: 0, draws: 0 })
    setGameMode(null)
  }

  if (!gameMode) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            <span>❌</span> Tic Tac Toe
          </h2>
          <button onClick={onExit} className="btn-outline">
            ✕ Exit
          </button>
        </div>

        <div className="card text-center">
          <div className="text-6xl mb-6">❌⭕</div>
          <h3 className={`text-2xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Choose Game Mode
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
            <button
              onClick={() => setGameMode('ai')}
              className="card hover:shadow-xl transition-all p-6"
            >
              <div className="text-4xl mb-3">🤖</div>
              <h4 className={`font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                vs Computer
              </h4>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Play against AI ({difficulty})
              </p>
            </button>

            <button
              onClick={() => setGameMode('local')}
              className="card hover:shadow-xl transition-all p-6"
            >
              <div className="text-4xl mb-3">👥</div>
              <h4 className={`font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                2 Players
              </h4>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Play with a friend locally
              </p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            <span>❌</span> Tic Tac Toe
          </h2>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            {gameMode === 'ai' ? `vs AI (${difficulty})` : '2 Players'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={resetBoard} className="btn-secondary">
            🔄 Reset
          </button>
          <button onClick={resetAll} className="btn-outline">
            🏠 Menu
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr,300px] gap-6">
        <div className="card">
          <div className="max-w-md mx-auto">
            {!gameResult && (
              <div className={`text-center mb-6 p-4 rounded-xl ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'
              }`}>
                <p className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  {gameMode === 'ai' && currentPlayer === 'O' 
                    ? '🤖 Computer thinking...'
                    : currentPlayer === 'X'
                      ? '❎ Your turn (Green)'
                      : '⭕ ' + (gameMode === 'ai' ? 'Computer' : 'Player O') + "'s turn (Red)"
                  }
                </p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              {board.map((cell, index) => {
                const isWinningCell = winningLine.includes(index)
                
                return (
                  <button
                    key={index}
                    onClick={() => gameMode === 'local' || currentPlayer === 'X' ? handleMove(index) : null}
                    disabled={cell !== null || gameResult !== null || (gameMode === 'ai' && currentPlayer === 'O') || isAiThinking}
                    className={`
                      aspect-square rounded-2xl text-6xl font-bold
                      transition-all duration-200
                      ${cell 
                        ? isWinningCell
                          ? 'bg-gradient-to-br from-green-400 to-green-600 scale-105 shadow-xl'
                          : theme === 'dark'
                            ? 'bg-slate-800'
                            : 'bg-white shadow-md'
                        : theme === 'dark'
                          ? 'bg-slate-700 hover:bg-slate-600'
                          : 'bg-slate-100 hover:bg-slate-200 hover:shadow-lg'
                      }
                      ${!cell && !gameResult ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'}
                      active:scale-95
                    `}
                  >
                    {cell === 'X' && <span className="text-green-500">❎</span>}
                    {cell === 'O' && <span className="text-red-500">⭕</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <h3 className={`text-sm font-bold mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Score Board
            </h3>

            <div className="space-y-2">
              <div className={`p-3 rounded-lg ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-green-50'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-2xl text-green-500">❎</span>
                    <span className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-slate-800'
                    }`}>
                      Player X
                    </span>
                  </span>
                  <span className="text-xl font-bold text-green-500">
                    {scores.X}
                  </span>
                </div>
              </div>

              <div className={`p-3 rounded-lg ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-red-50'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-2xl text-red-500">⭕</span>
                    <span className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-slate-800'
                    }`}>
                      {gameMode === 'ai' ? 'Computer' : 'Player O'}
                    </span>
                  </span>
                  <span className="text-xl font-bold text-red-500">
                    {scores.O}
                  </span>
                </div>
              </div>

              <div className={`p-3 rounded-lg ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-800'
                  }`}>
                    Draws
                  </span>
                  <span className={`text-xl font-bold ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    {scores.draws}
                  </span>
                </div>
              </div>
            </div>
          </div>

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
              <p>🎯 Get 3 in a row to win</p>
              <p>❎ You are X (green)</p>
              <p>⭕ {gameMode === 'ai' ? 'AI is O (red)' : 'Friend is O (red)'}</p>
              <p>🎮 Click any empty cell</p>
              {gameMode === 'ai' && (
                <p>🤖 AI difficulty: {difficulty}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showVictory && (
        <div className="victory-modal">
          <div className="victory-content">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">
                {gameResult === 'draw' ? '🤝' : gameResult === 'X' ? '🏆' : '😢'}
              </div>

              <h3 className={`text-2xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                {gameResult === 'draw' 
                  ? "It's a Draw!" 
                  : gameResult === 'X'
                    ? 'You Win!'
                    : gameMode === 'ai'
                      ? 'Computer Wins!'
                      : 'Player O Wins!'
                }
              </h3>

              <p className={`text-lg mb-6 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}>
                {gameResult === 'draw'
                  ? 'Well played! It was a close match.'
                  : gameResult === 'X'
                    ? 'Congratulations! You outsmarted the opponent!'
                    : 'Better luck next time!'}
              </p>

              <div className="flex gap-3 justify-center">
                <button onClick={resetBoard} className="btn-primary">
                  🔄 Play Again
                </button>
                <button onClick={resetAll} className="btn-secondary">
                  🏠 Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}