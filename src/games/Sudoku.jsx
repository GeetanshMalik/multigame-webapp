// File: src/games/Sudoku.jsx
import React, { useEffect, useState } from 'react'
import { saveBestScore, incrementGamesPlayed, incrementWins } from '../utils/storage'

// === PUZZLE_BANK (use the exact bank you provided) ===
const PUZZLE_BANK = {
  easy: [
    [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],[8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],[0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9],
    [0,0,0,2,6,0,7,0,1],[6,8,0,0,7,0,0,9,0],[1,9,0,0,0,4,5,0,0],[8,2,0,1,0,0,0,4,0],[0,0,4,6,0,2,9,0,0],[0,5,0,0,0,3,0,2,8],[0,0,9,3,0,0,0,7,4],[0,4,0,0,5,0,0,3,6],[7,0,3,0,1,8,0,0,0],
    [1,0,0,4,8,9,0,0,6],[7,3,0,0,0,0,0,4,0],[0,0,0,0,0,1,2,9,5],[0,0,7,1,2,0,6,0,0],[5,0,0,7,0,3,0,0,8],[0,0,6,0,9,5,7,0,0],[9,1,4,6,0,0,0,0,0],[0,2,0,0,0,0,0,3,7],[8,0,0,5,1,2,0,0,4],
    [0,0,5,3,0,0,0,0,0],[8,0,0,0,0,0,0,2,0],[0,7,0,0,1,0,5,0,0],[4,0,0,0,0,5,3,0,0],[0,1,0,0,7,0,0,0,6],[0,0,3,2,0,0,0,8,0],[0,6,0,5,0,0,0,0,9],[0,0,4,0,0,0,0,3,0],[0,0,0,0,0,9,7,0,0],
    [5,0,0,0,0,0,0,0,9],[0,0,2,5,0,0,7,3,0],[0,4,9,0,0,0,0,0,0],[0,0,0,0,7,0,0,2,8],[8,0,0,0,0,0,0,0,1],[0,9,0,0,3,0,0,0,0],[0,0,0,0,0,0,4,1,0],[0,2,8,0,0,6,5,0,0],[1,0,0,0,0,0,0,0,3],
    [0,3,0,0,0,1,0,5,0],[0,0,8,0,0,5,0,0,4],[4,0,0,0,7,0,0,0,2],[0,0,3,5,0,8,0,0,0],[9,0,0,0,0,0,0,0,1],[0,0,0,3,0,9,4,0,0],[2,0,0,0,3,0,0,0,5],[1,0,0,8,0,0,9,0,0],[0,5,0,1,0,0,0,8,0],
    [1,0,0,0,0,7,0,9,0],[0,3,0,0,2,0,0,0,8],[0,0,9,6,0,0,5,0,0],[0,0,5,3,0,0,9,0,0],[0,1,0,0,8,0,0,0,2],[6,0,0,0,0,4,0,0,0],[3,0,0,0,0,0,0,1,0],[0,4,0,0,0,0,0,0,7],[0,0,7,0,0,0,3,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,3,0,8,5],[0,0,1,0,2,0,0,0,0],[0,0,0,5,0,7,0,0,0],[0,0,4,0,0,0,1,0,0],[0,9,0,0,0,0,0,0,0],[5,0,0,0,0,0,0,7,3],[0,0,2,0,1,0,0,0,0],[0,0,0,0,4,0,0,0,9],
    [6,0,0,1,0,0,0,0,8],[0,0,2,0,0,7,0,1,0],[0,7,0,0,9,0,0,0,0],[0,0,0,0,0,6,2,0,0],[2,0,0,0,0,0,0,0,1],[0,0,1,2,0,0,0,0,0],[0,0,0,0,5,0,0,4,0],[0,5,0,6,0,0,3,0,0],[7,0,0,0,0,1,0,0,9],
    [0,0,6,1,0,0,0,0,8],[0,0,0,0,9,0,5,0,0],[7,0,0,0,0,6,0,0,0],[0,6,0,0,0,2,0,4,0],[0,0,0,6,0,1,0,0,0],[0,3,0,4,0,0,0,7,0],[0,0,0,7,0,0,0,0,5],[0,0,3,0,5,0,0,0,0],[4,0,0,0,0,8,6,0,0]
  ],
  medium: [
    [0,0,0,6,0,0,4,0,0],[7,0,0,0,0,3,6,0,0],[0,0,0,0,9,1,0,8,0],[0,0,0,0,0,0,0,0,0],[0,5,0,1,8,0,0,0,3],[0,0,0,3,0,6,0,4,5],[0,4,0,2,0,0,0,6,0],[9,0,3,0,0,0,0,0,0],[0,2,0,0,0,0,1,0,0],
    [0,0,5,0,0,0,0,0,0],[0,8,0,4,0,0,0,0,6],[4,0,0,0,0,1,0,2,0],[0,7,0,0,5,0,9,0,0],[0,0,0,0,0,0,0,0,0],[0,0,6,0,1,0,0,5,0],[0,9,0,7,0,0,0,0,1],[5,0,0,0,0,9,0,3,0],[0,0,0,0,0,0,7,0,0],
    [0,3,0,0,5,0,0,0,0],[5,0,0,6,0,0,0,4,0],[0,0,6,0,0,3,0,0,9],[0,0,0,0,0,0,0,9,0],[0,0,1,0,0,0,5,0,0],[0,8,0,0,0,0,0,0,0],[7,0,0,9,0,0,3,0,0],[0,5,0,0,0,7,0,0,2],[0,0,0,0,8,0,0,7,0],
    [6,0,0,0,0,7,0,0,9],[0,0,2,0,0,0,0,4,0],[0,9,0,0,3,0,7,0,0],[0,0,6,0,0,0,0,0,3],[0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,4,0,0],[0,0,1,0,2,0,0,7,0],[0,3,0,0,0,0,8,0,0],[2,0,0,1,0,0,0,0,5],
    [0,0,0,0,0,0,9,0,7],[0,0,0,4,2,0,1,8,0],[0,0,0,7,0,0,0,0,0],[0,0,0,0,8,5,0,0,0],[0,4,0,0,0,0,0,6,0],[0,0,0,6,1,0,0,0,0],[0,0,0,0,0,7,0,0,0],[0,8,5,0,9,6,0,0,0],[6,0,7,0,0,0,0,0,0],
    [0,0,0,9,0,0,0,0,2],[0,5,2,1,0,0,0,0,0],[0,0,0,0,0,6,7,0,0],[5,0,0,8,0,0,0,0,0],[0,3,0,0,0,0,0,4,0],[0,0,0,0,0,5,0,0,6],[0,0,6,2,0,0,0,0,0],[0,0,0,0,0,7,5,2,0],[1,0,0,0,0,3,0,0,0],
    [0,0,0,0,0,0,0,1,0],[0,6,0,0,0,7,3,0,8],[4,0,0,9,0,0,0,0,0],[0,0,7,0,0,0,0,9,0],[0,0,0,0,3,0,0,0,0],[0,4,0,0,0,0,2,0,0],[0,0,0,0,0,8,0,0,7],[9,0,6,7,0,0,0,3,0],[0,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,1,9,0,0,3,0,0,0],[5,0,0,0,8,0,1,0,0],[0,0,0,0,0,0,0,2,8],[0,3,0,0,0,0,0,7,0],[9,0,0,0,0,0,0,0,0],[0,0,2,0,9,0,0,0,5],[0,0,0,1,0,0,6,4,0],[0,0,0,0,0,0,0,0,0],
    [0,0,9,0,0,0,5,0,0],[0,0,1,2,3,0,0,0,6],[0,0,0,0,0,5,0,1,0],[5,0,0,0,0,0,2,0,0],[0,0,0,9,0,3,0,0,0],[0,0,4,0,0,0,0,0,7],[0,3,0,8,0,0,0,0,0],[7,0,0,0,5,6,9,0,0],[0,0,8,0,0,0,3,0,0],
    [0,3,0,0,5,0,0,0,0],[0,0,0,0,0,8,0,3,0],[8,0,0,4,0,0,0,0,2],[0,0,8,0,0,0,0,0,0],[4,0,0,8,0,2,0,0,6],[0,0,0,0,0,0,5,0,0],[2,0,0,0,0,9,0,0,1],[0,5,0,1,0,0,0,0,0],[0,0,0,0,3,0,0,8,0]
  ],
  hard: [
    [0,0,0,0,0,0,0,1,2],[0,0,0,0,3,5,0,0,0],[0,0,0,6,0,0,0,7,0],[7,0,0,0,0,0,3,0,0],[0,0,0,4,0,0,8,0,0],[1,0,0,0,0,0,0,0,0],[0,0,0,1,2,0,0,0,0],[0,8,0,0,0,0,0,4,0],[0,5,0,0,0,0,6,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,2,3],[0,0,0,4,5,0,0,0,0],[0,0,6,0,0,0,0,0,4],[0,7,0,0,0,0,0,5,0],[8,0,0,0,0,0,6,0,0],[0,0,0,0,1,2,0,0,0],[9,4,5,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [8,0,0,0,0,0,0,0,0],[0,0,3,6,0,0,0,0,0],[0,7,0,0,9,0,2,0,0],[0,5,0,0,0,7,0,0,0],[0,0,0,0,4,5,7,0,0],[0,0,0,1,0,0,0,3,0],[0,0,1,0,0,0,0,6,8],[0,0,8,5,0,0,0,1,0],[0,9,0,0,0,0,4,0,0],
    [0,0,0,0,0,0,6,8,0],[0,0,0,0,7,3,0,0,9],[3,0,9,0,0,0,0,4,5],[4,9,0,0,0,0,0,0,0],[8,0,3,0,5,0,9,0,2],[0,0,0,0,0,0,0,3,6],[9,6,0,0,0,0,3,0,8],[7,0,0,6,8,0,0,0,0],[0,2,8,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,9],[0,0,0,0,0,6,2,0,0],[0,6,0,0,0,0,0,0,1],[0,0,5,0,3,0,9,0,0],[8,0,0,0,0,0,0,4,0],[0,0,9,5,0,0,0,0,0],[4,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,9,0,0],[5,0,0,0,8,0,0,0,3],[0,0,6,0,0,0,0,0,0],[0,4,0,0,6,0,0,0,0],[6,0,0,0,0,0,0,0,8],[0,0,0,0,1,0,0,5,0],[0,0,0,0,0,0,2,0,0],[9,0,0,0,5,0,0,0,4],[0,0,8,0,0,0,0,0,0],
    [0,0,0,0,0,6,0,0,0],[0,5,9,0,0,0,0,0,8],[2,0,0,0,0,8,0,0,0],[0,4,5,0,0,0,0,0,0],[0,0,3,0,0,0,8,0,0],[0,0,0,0,0,0,1,7,0],[0,0,0,5,0,0,0,0,6],[6,0,0,0,0,0,5,2,0],[0,0,0,4,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,0,0],[9,0,0,0,2,0,0,0,0],[0,0,0,6,0,9,0,0,0],[0,0,0,0,5,0,0,0,7],[0,3,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,9,0,0,0,0,0,0,0],[0,0,0,0,0,0,6,5,0],[1,0,0,4,0,0,0,0,0],[0,0,7,0,0,0,0,9,0],[0,0,0,0,0,8,0,0,0],[0,4,0,0,0,0,2,0,0],[0,0,0,0,0,3,0,0,7],[0,1,9,0,0,0,0,0,0],[0,0,0,0,0,0,0,3,0],
    [3,0,0,0,0,0,0,0,0],[0,0,0,1,9,5,0,0,0],[0,0,8,0,0,0,0,6,0],[8,0,0,0,6,0,0,0,0],[4,0,0,8,0,0,0,0,1],[0,0,0,0,2,0,0,0,0],[0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]
  ]
}

// Normalize a section that contains many 9-length rows into puzzles
function normalizeBankSection(section) {
  if (!Array.isArray(section)) return []
  // If it's an array of 81-length flats, convert to 9x9 puzzles
  if (section.length > 0 && Array.isArray(section[0]) && section[0].length === 81) {
    return section.map(flat => {
      const g = []
      for (let i = 0; i < 9; i++) g.push(flat.slice(i * 9, (i + 1) * 9))
      return g
    })
  }
  // If it's a long array of 9-length rows (your format)
  const allRows9 = section.every(r => Array.isArray(r) && r.length === 9)
  if (allRows9 && section.length % 9 === 0) {
    const puzzles = []
    for (let i = 0; i < section.length; i += 9) puzzles.push(section.slice(i, i + 9).map(r => r.slice()))
    return puzzles
  }
  // If single flat 81 numbers
  if (section.length === 81 && section.every(n => typeof n === 'number')) {
    const g = []
    for (let i = 0; i < 9; i++) g.push(section.slice(i * 9, (i + 1) * 9))
    return [g]
  }
  return []
}

export default function Sudoku({ settings, theme, onExit }) {
  const difficulty = (settings && settings.difficulty && settings.difficulty.sudoku) ? settings.difficulty.sudoku : 'medium'

  const emptyGrid = () => Array.from({ length: 9 }, () => Array(9).fill(0))

  const [grid, setGrid] = useState(emptyGrid())
  const [initialGrid, setInitialGrid] = useState(emptyGrid())
  const [selectedCell, setSelectedCell] = useState(null)
  const [timer, setTimer] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [showVictory, setShowVictory] = useState(false)
  const [hints, setHints] = useState(3)
  const [conflicts, setConflicts] = useState([])

  // cache normalized bank
  const normalizedBank = {
    easy: normalizeBankSection(PUZZLE_BANK.easy),
    medium: normalizeBankSection(PUZZLE_BANK.medium),
    hard: normalizeBankSection(PUZZLE_BANK.hard)
  }

  useEffect(() => { initializeGrid() /* eslint-disable-next-line */ }, [difficulty])

  useEffect(() => {
    let id = null
    if (isRunning) id = setInterval(() => setTimer(t => t + 1), 1000)
    return () => { if (id) clearInterval(id) }
  }, [isRunning])

  function pickRandomPuzzle(diff) {
    const pool = normalizedBank[diff] || []
    if (!pool || pool.length === 0) return null
    const idx = Math.floor(Math.random() * pool.length)
    return pool[idx].map(r => r.slice())
  }

  function initializeGrid() {
    const chosen = pickRandomPuzzle(difficulty)
    const initial = chosen || emptyGrid()
    setGrid(initial.map(r => r.slice()))
    setInitialGrid(initial.map(r => r.slice()))
    setSelectedCell(null)
    setConflicts([])
    setTimer(0)
    setIsRunning(true)
    setShowVictory(false)
    setHints(3)
  }

  function copyGrid(g) { return g.map(r => r.slice()) }

  function findConflicts(currentGrid) {
    const conf = []
    // rows
    for (let r = 0; r < 9; r++) {
      const seen = {}
      for (let c = 0; c < 9; c++) {
        const v = currentGrid[r][c]
        if (!v) continue
        if (seen[v] !== undefined) { conf.push(`${r}-${c}`, `${r}-${seen[v]}`) } else seen[v] = c
      }
    }
    // cols
    for (let c = 0; c < 9; c++) {
      const seen = {}
      for (let r = 0; r < 9; r++) {
        const v = currentGrid[r][c]
        if (!v) continue
        if (seen[v] !== undefined) { conf.push(`${r}-${c}`, `${seen[v]}-${c}`) } else seen[v] = r
      }
    }
    // boxes
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        const seen = {}
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const rr = br * 3 + r
            const cc = bc * 3 + c
            const v = currentGrid[rr][cc]
            if (!v) continue
            if (seen[v] !== undefined) { conf.push(`${rr}-${cc}`, seen[v]) } else seen[v] = `${rr}-${cc}`
          }
        }
      }
    }
    return Array.from(new Set(conf))
  }

  function isPuzzleComplete(currentGrid) { return currentGrid.every(row => row.every(cell => cell !== 0)) }

  function handleCellClick(row, col) {
    if (initialGrid[row] && initialGrid[row][col] !== 0) return
    setSelectedCell({ row, col })
  }

  function handleNumberInput(num) {
    if (!selectedCell) return
    const { row, col } = selectedCell
    if (initialGrid[row] && initialGrid[row][col] !== 0) return
    const newGrid = copyGrid(grid)
    newGrid[row][col] = num
    setGrid(newGrid)
    const conf = findConflicts(newGrid)
    setConflicts(conf)
    if (isPuzzleComplete(newGrid) && conf.length === 0) handleVictory()
  }

  function handleClear() {
    if (!selectedCell) return
    const { row, col } = selectedCell
    if (initialGrid[row] && initialGrid[row][col] !== 0) return
    const newGrid = copyGrid(grid)
    newGrid[row][col] = 0
    setGrid(newGrid)
    setConflicts(findConflicts(newGrid))
  }

  function handleHint() {
    if (hints <= 0) return
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          for (let n = 1; n <= 9; n++) {
            const test = copyGrid(grid)
            test[r][c] = n
            if (findConflicts(test).length === 0) {
              setGrid(test); setHints(h => h - 1); setConflicts([]); setSelectedCell({ row: r, col: c }); return
            }
          }
        }
      }
    }
  }

  function handleVictory() {
    setIsRunning(false); setShowVictory(true)
    try { incrementGamesPlayed('sudoku') } catch (e) {}
    try { incrementWins('sudoku') } catch (e) {}
    const score = Math.max(1000 - timer, 100)
    try { saveBestScore('sudoku', score) } catch (e) {}
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60); const secs = seconds % 60
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0')
  }

  const hasConflict = (row, col) => conflicts.includes(`${row}-${col}`)
  const isInitial = (row, col) => initialGrid[row] && initialGrid[row][col] !== 0
  const isCellSelected = (row, col) => selectedCell && selectedCell.row === row && selectedCell.col === col

  // first mount ensure grid
  useEffect(() => { if (!grid || grid.length !== 9) initializeGrid() }, []) // eslint-disable-line

  // --- Render ---
  return (
    React.createElement('div', { className: 'max-w-4xl mx-auto' },
      React.createElement('div', { className: 'flex flex-col sm:flex-row items-center justify-between gap-4 mb-6' },
        React.createElement('div', null,
          React.createElement('h2', { className: 'text-2xl font-bold flex items-center gap-2 ' + (theme === 'dark' ? 'text-white' : 'text-slate-800') }, '\uD83E\uDD9E Sudoku'),
          React.createElement('p', { className: 'text-sm ' + (theme === 'dark' ? 'text-slate-400' : 'text-slate-600') }, 'Difficulty: ' + difficulty)
        ),
        React.createElement('div', { className: 'flex items-center gap-3' },
          React.createElement('div', { className: 'px-4 py-2 rounded-xl font-bold ' + (theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-md') },
            React.createElement('span', { className: theme === 'dark' ? 'text-slate-400' : 'text-slate-600' }, 'Time:'),
            React.createElement('span', { className: 'ml-2 text-primary-500 text-xl' }, formatTime(timer))
          ),
          React.createElement('button', { onClick: initializeGrid, className: 'btn-outline' }, '\uD83D\uDD04 New Game'),
          React.createElement('button', { onClick: onExit, className: 'btn-outline' }, '\u2715 Exit')
        )
      ),

      React.createElement('div', { className: 'grid lg:grid-cols-[1fr,300px] gap-6' },
        React.createElement('div', { className: 'card p-4' },
          React.createElement('div', { className: 'inline-block' },
            grid.map((row, rowIndex) =>
              React.createElement('div', { key: rowIndex, className: 'flex' },
                row.map((cell, colIndex) => {
                  const disabled = isInitial(rowIndex, colIndex)
                  const cellClass = 'w-12 h-12 border flex items-center justify-center text-lg font-bold transition-all '
                    + (isCellSelected(rowIndex, colIndex) ? 'bg-primary-200 dark:bg-primary-900 ring-2 ring-primary-500 ' : '')
                    + (disabled ? (theme === 'dark' ? 'bg-slate-800 text-white cursor-not-allowed ' : 'bg-slate-200 text-slate-800 cursor-not-allowed ') : (theme === 'dark' ? 'bg-slate-900 text-white hover:bg-slate-800 ' : 'bg-white text-slate-800 hover:bg-slate-50 '))
                    + (hasConflict(rowIndex, colIndex) ? 'text-red-500 bg-red-50 dark:bg-red-900/20 ' : '')
                    + (colIndex % 3 === 2 && colIndex !== 8 ? 'border-r-2 border-slate-400 ' : 'border-slate-300 ')
                    + (rowIndex % 3 === 2 && rowIndex !== 8 ? 'border-b-2 border-slate-400' : 'border-slate-300')
                  return React.createElement('button', {
                    key: colIndex,
                    onClick: () => handleCellClick(rowIndex, colIndex),
                    disabled: disabled,
                    className: cellClass
                  }, cell !== 0 ? String(cell) : '')
                })
              )
            )
          )
        ),

        React.createElement('div', { className: 'space-y-4' },
          React.createElement('div', { className: 'card' },
            React.createElement('h3', { className: 'text-sm font-bold mb-3 ' + (theme === 'dark' ? 'text-white' : 'text-slate-800') }, 'Numbers'),
            React.createElement('div', { className: 'grid grid-cols-3 gap-2' },
              [1,2,3,4,5,6,7,8,9].map(num => React.createElement('button', {
                key: num,
                onClick: () => handleNumberInput(num),
                className: 'h-12 rounded-lg font-bold text-lg transition-all ' + (theme === 'dark' ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'),
                disabled: !selectedCell
              }, String(num)))
            ),
            React.createElement('div', { className: 'grid grid-cols-2 gap-2 mt-3' },
              React.createElement('button', { onClick: handleClear, disabled: !selectedCell, className: 'btn-outline h-12' }, '\uD83D\uDDD1️ Clear'),
              React.createElement('button', { onClick: handleHint, disabled: hints <= 0, className: 'btn-secondary h-12 flex items-center justify-center gap-2' },
                React.createElement('span', { style: { fontSize: 18, lineHeight: 1 } }, '💡'),
                React.createElement('span', { className: 'font-semibold' }, 'Hint'),
                React.createElement('span', {
                  className: 'ml-2 inline-flex items-center justify-center w-7 h-7 text-sm font-medium rounded-full ' + (hints > 0 ? 'bg-white text-primary-600' : 'bg-slate-200 text-slate-500')
                }, String(hints))
              )
            )
          ),

          React.createElement('div', { className: 'card ' + (theme === 'dark' ? 'bg-gradient-to-br from-slate-800 to-slate-900' : 'bg-gradient-to-br from-blue-50 to-purple-50') },
            React.createElement('h3', { className: 'text-sm font-bold mb-3 ' + (theme === 'dark' ? 'text-white' : 'text-slate-800') }, 'Instructions'),
            React.createElement('div', { className: 'text-sm space-y-2 ' + (theme === 'dark' ? 'text-slate-300' : 'text-slate-700') },
              React.createElement('p', null, '🎯 Fill grid with numbers 1-9'),
              React.createElement('p', null, '📏 Each row must have 1-9'),
              React.createElement('p', null, '📐 Each column must have 1-9'),
              React.createElement('p', null, '🔲 Each 3x3 box must have 1-9'),
              React.createElement('p', null, '💡 Use hints if stuck')
            )
          ),

          conflicts.length > 0 ? React.createElement('div', { className: 'card bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700' },
            React.createElement('p', { className: 'text-red-600 dark:text-red-400 font-semibold text-sm' }, '⚠️ ' + String(conflicts.length) + ' conflict(s) found!')
          ) : null
        )
      ),

      showVictory ? React.createElement('div', { className: 'victory-modal' },
        React.createElement('div', { className: 'victory-content' },
          React.createElement('div', { className: 'text-center' },
            React.createElement('div', { className: 'text-6xl mb-4 animate-bounce' }, '🎉'),
            React.createElement('h3', { className: 'text-2xl font-bold mb-2 ' + (theme === 'dark' ? 'text-white' : 'text-slate-800') }, 'Puzzle Solved!'),
            React.createElement('p', { className: 'text-lg mb-6 ' + (theme === 'dark' ? 'text-slate-300' : 'text-slate-700') }, 'Time: ',
              React.createElement('span', { className: 'font-bold text-primary-500' }, formatTime(timer))
            ),
            React.createElement('div', { className: 'flex gap-3 justify-center' },
              React.createElement('button', { onClick: initializeGrid, className: 'btn-primary' }, '\uD83D\uDD04 New Puzzle'),
              React.createElement('button', { onClick: onExit, className: 'btn-secondary' }, '🏠 Home')
            )
          )
        )
      ) : null
    )
  )
}
