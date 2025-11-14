import React from 'react'
import { getAllStats } from '../utils/storage'

/**
 * Leaderboard Component
 * Display all game statistics and achievements
 */
export default function Leaderboard({ theme, onExit }) {
  const stats = getAllStats()

  const gameInfo = {
    snake: { name: 'Snake', icon: '🐍', color: 'from-purple-500 to-purple-600' },
    sudoku: { name: 'Sudoku', icon: '🧩', color: 'from-pink-500 to-rose-600' },
    arena: { name: 'Balls Arena', icon: '⚽', color: 'from-blue-500 to-cyan-600' },
    snakesAndLadders: { name: 'Snakes & Ladders', icon: '🎲', color: 'from-green-500 to-emerald-600' },
    ticTacToe: { name: 'Tic Tac Toe', icon: '❌', color: 'from-red-500 to-orange-600' }
  }

  // Sort games by best score
  const sortedGames = Object.entries(stats).sort((a, b) => {
    return b[1].bestScore - a[1].bestScore
  })

  // Calculate achievements
  const totalGamesPlayed = Object.values(stats).reduce((sum, s) => sum + s.gamesPlayed, 0)
  const totalWins = Object.values(stats).reduce((sum, s) => sum + s.wins, 0)
  const totalScore = Object.values(stats).reduce((sum, s) => sum + s.bestScore, 0)
  const winRate = totalGamesPlayed > 0 ? ((totalWins / totalGamesPlayed) * 100).toFixed(1) : 0

  // Achievements
  const achievements = [
    {
      icon: '🎮',
      title: 'Games Played',
      value: totalGamesPlayed,
      color: 'from-blue-500 to-blue-600',
      reached: totalGamesPlayed >= 10
    },
    {
      icon: '🏆',
      title: 'Total Wins',
      value: totalWins,
      color: 'from-yellow-500 to-yellow-600',
      reached: totalWins >= 5
    },
    {
      icon: '⭐',
      title: 'Total Score',
      value: totalScore,
      color: 'from-purple-500 to-purple-600',
      reached: totalScore >= 100
    },
    {
      icon: '🎯',
      title: 'Win Rate',
      value: `${winRate}%`,
      color: 'from-green-500 to-green-600',
      reached: winRate >= 50
    }
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Leaderboard 🏆
          </h2>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Your gaming statistics and achievements
          </p>
        </div>
        <button onClick={onExit} className="btn-secondary">
          ✕ Close
        </button>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {achievements.map((achievement, index) => (
          <div
            key={index}
            className={`card relative overflow-hidden ${
              achievement.reached ? 'ring-2 ring-yellow-400' : ''
            }`}
          >
            {achievement.reached && (
              <div className="absolute top-2 right-2">
                <span className="text-xl animate-pulse">✨</span>
              </div>
            )}
            
            <div className={`text-3xl mb-2 ${
              achievement.reached ? 'animate-bounce-slow' : ''
            }`}>
              {achievement.icon}
            </div>
            
            <div className={`text-2xl font-bold mb-1 bg-gradient-to-r ${achievement.color} bg-clip-text text-transparent`}>
              {achievement.value}
            </div>
            
            <div className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              {achievement.title}
            </div>
          </div>
        ))}
      </div>

      {/* Game Statistics */}
      <div className="card">
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}>
          <span>📊</span> Game Statistics
        </h3>

        <div className="space-y-3">
          {sortedGames.map(([gameKey, gameStat], index) => {
            const info = gameInfo[gameKey]
            const winRate = gameStat.gamesPlayed > 0 
              ? ((gameStat.wins / gameStat.gamesPlayed) * 100).toFixed(0)
              : 0

            return (
              <div
                key={gameKey}
                className={`p-4 rounded-xl transition-all hover:scale-102 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900' 
                    : 'bg-gradient-to-r from-slate-50 to-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Rank and Game Info */}
                  <div className="flex items-center gap-4 flex-1">
                    {/* Rank Badge */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white bg-gradient-to-r ${info.color}`}>
                      {index + 1}
                    </div>

                    {/* Game Icon and Name */}
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-3xl">{info.icon}</span>
                      <div>
                        <h4 className={`font-semibold ${
                          theme === 'dark' ? 'text-white' : 'text-slate-800'
                        }`}>
                          {info.name}
                        </h4>
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                          {gameStat.gamesPlayed} games • {gameStat.wins} wins
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6">
                    {/* Best Score */}
                    <div className="text-center">
                      <div className={`text-2xl font-bold bg-gradient-to-r ${info.color} bg-clip-text text-transparent`}>
                        {gameStat.bestScore}
                      </div>
                      <div className={`text-xs ${
                        theme === 'dark' ? 'text-slate-500' : 'text-slate-600'
                      }`}>
                        Best Score
                      </div>
                    </div>

                    {/* Win Rate */}
                    <div className="text-center">
                      <div className={`text-xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-slate-800'
                      }`}>
                        {winRate}%
                      </div>
                      <div className={`text-xs ${
                        theme === 'dark' ? 'text-slate-500' : 'text-slate-600'
                      }`}>
                        Win Rate
                      </div>
                    </div>

                    {/* Trophy Icon for Top Player */}
                    {index === 0 && gameStat.bestScore > 0 && (
                      <div className="text-3xl animate-pulse">
                        🏆
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className={`h-2 rounded-full overflow-hidden ${
                    theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
                  }`}>
                    <div
                      className={`h-full bg-gradient-to-r ${info.color} transition-all duration-500`}
                      style={{ width: `${Math.min(winRate, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Motivational Message */}
      {totalGamesPlayed === 0 ? (
        <div className={`card text-center bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20`}>
          <div className="text-6xl mb-4">🎮</div>
          <h3 className={`text-xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Start Your Journey!
          </h3>
          <p className={`${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Play some games to see your statistics and achievements here
          </p>
        </div>
      ) : totalScore >= 100 ? (
        <div className={`card text-center bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20`}>
          <div className="text-6xl mb-4">🌟</div>
          <h3 className={`text-xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Amazing Progress!
          </h3>
          <p className={`${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            You're doing great! Keep playing to unlock more achievements
          </p>
        </div>
      ) : null}
    </div>
  )
}