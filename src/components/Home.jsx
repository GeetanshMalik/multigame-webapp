import React from 'react'
import GameCard from './GameCard'
import { getAllStats } from '../utils/storage'

/**
 * Home Component
 * Main landing page with game selection
 */
export default function Home({ openGame, theme }) {
  const stats = getAllStats()

  // Game configurations
  const games = [
    {
      key: 'snake',
      icon: '🐍',
      title: 'Snake',
      category: 'Arcade',
      description: 'Classic snake game with smooth controls. Eat food, grow longer, and avoid hitting yourself!',
      difficulty: 'Easy to Hard',
      players: 'Single Player',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      hasDemo: false
    },
    {
      key: 'sudoku',
      icon: '🧩',
      title: 'Sudoku',
      category: 'Puzzle',
      description: 'Challenge your brain with number logic puzzles. Fill the grid with numbers 1-9!',
      difficulty: 'Easy to Hard',
      players: 'Single Player',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      hasDemo: false
    },
    {
      key: 'arena',
      icon: '⚽',
      title: 'Balls Arena',
      category: 'Action',
      description: 'Fast-paced ball battle! Collect powerups, bet on winners, and watch the chaos unfold!',
      difficulty: 'Normal',
      players: '2-4 Balls',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      hasDemo: true
    },
    {
      key: 'snakesAndLadders',
      icon: '🎲',
      title: 'Snakes & Ladders',
      category: 'Board Game',
      description: 'Classic board game with animated snakes and ladders. Race to 100 with a friend!',
      difficulty: 'All Ages',
      players: '1-2 Players',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      hasDemo: false
    },
    {
      key: 'ticTacToe',
      icon: '❌',
      title: 'Tic Tac Toe',
      category: 'Strategy',
      description: 'Classic X and O game. Play against smart AI or challenge a friend locally!',
      difficulty: 'Easy to Hard AI',
      players: '1-2 Players',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      hasDemo: false
    }
  ]

  // Calculate total stats
  const totalGames = Object.values(stats).reduce((sum, s) => sum + s.gamesPlayed, 0)
  const totalWins = Object.values(stats).reduce((sum, s) => sum + s.wins, 0)

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className={`card relative overflow-hidden ${
        theme === 'dark' ? 'bg-gradient-to-r from-primary-900/50 to-purple-900/50' : 'bg-gradient-to-r from-primary-50 to-purple-50'
      }`}>
        <div className="relative z-10">
          <h2 className={`text-2xl sm:text-3xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Welcome to Multigame Arena! 🎉
          </h2>
          <p className={`text-base sm:text-lg ${
            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
          }`}>
            Choose from 5 awesome games and start playing instantly
          </p>

          {/* Stats */}
          <div className="flex items-center gap-6 mt-6 flex-wrap">
            <div className={`flex items-center gap-2 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <span className="text-2xl">🎮</span>
              <div>
                <div className="text-2xl font-bold">{totalGames}</div>
                <div className="text-xs opacity-75">Games Played</div>
              </div>
            </div>

            <div className={`flex items-center gap-2 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <span className="text-2xl">🏆</span>
              <div>
                <div className="text-2xl font-bold">{totalWins}</div>
                <div className="text-xs opacity-75">Total Wins</div>
              </div>
            </div>

            <button
              onClick={() => openGame('leaderboard')}
              className="btn-outline ml-auto"
            >
              View Leaderboard 📊
            </button>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute -right-10 -bottom-10 text-9xl opacity-10 transform rotate-12">
          🎮
        </div>
      </div>

      {/* Games Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-xl font-bold ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Choose Your Game
          </h3>
          <span className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            {games.length} games available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map(game => (
            <GameCard
              key={game.key}
              game={game}
              theme={theme}
              onPlay={openGame}
            />
          ))}
        </div>
      </div>

      {/* Quick Tips Section */}
      <div className={`card ${
        theme === 'dark' ? 'bg-gradient-to-br from-slate-800 to-slate-900' : 'bg-gradient-to-br from-blue-50 to-purple-50'
      }`}>
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}>
          <span>💡</span> Quick Tips
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`p-4 rounded-xl ${
            theme === 'dark' ? 'bg-slate-700/50' : 'bg-white/80'
          }`}>
            <div className="text-2xl mb-2">⌨️</div>
            <h4 className={`font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Keyboard Controls
            </h4>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Use arrow keys for Snake and swipe on mobile
            </p>
          </div>

          <div className={`p-4 rounded-xl ${
            theme === 'dark' ? 'bg-slate-700/50' : 'bg-white/80'
          }`}>
            <div className="text-2xl mb-2">💾</div>
            <h4 className={`font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Auto Save
            </h4>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Your best scores are saved automatically
            </p>
          </div>

          <div className={`p-4 rounded-xl ${
            theme === 'dark' ? 'bg-slate-700/50' : 'bg-white/80'
          }`}>
            <div className="text-2xl mb-2">🎨</div>
            <h4 className={`font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Themes
            </h4>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Switch between light and dark mode in Settings
            </p>
          </div>

          <div className={`p-4 rounded-xl ${
            theme === 'dark' ? 'bg-slate-700/50' : 'bg-white/80'
          }`}>
            <div className="text-2xl mb-2">🎯</div>
            <h4 className={`font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Difficulty
            </h4>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Adjust game difficulty for each game individually
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}