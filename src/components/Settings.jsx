import React from 'react'
import { clearAll } from '../utils/storage'

/**
 * Settings Component
 * Manage app settings, themes, and difficulty levels
 */
export default function Settings({ settings, setSettings, theme, setTheme, onExit }) {
  const games = [
    { key: 'snake', name: '🐍 Snake', levels: ['easy', 'normal', 'hard'] },
    { key: 'sudoku', name: '🧩 Sudoku', levels: ['easy', 'medium', 'hard'] },
    { key: 'arena', name: '⚽ Balls Arena', levels: ['normal'] },
    { key: 'snakesAndLadders', name: '🎲 Snakes & Ladders', levels: ['normal'] },
    { key: 'ticTacToe', name: '❌ Tic Tac Toe', levels: ['easy', 'normal', 'hard'] }
  ]

  const handleDifficultyChange = (gameKey, difficulty) => {
    setSettings(prev => ({
      ...prev,
      difficulty: {
        ...prev.difficulty,
        [gameKey]: difficulty
      }
    }))
  }

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to reset all game data? This will delete all scores and progress.')) {
      clearAll()
      window.location.reload()
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Settings ⚙️
          </h2>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Customize your gaming experience
          </p>
        </div>
        <button onClick={onExit} className="btn-secondary">
          ✕ Close
        </button>
      </div>

      {/* Appearance Settings */}
      <div className="card">
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}>
          <span>🎨</span> Appearance
        </h3>

        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className={`flex items-center justify-between p-4 rounded-xl ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-slate-700 to-slate-800' 
              : 'bg-gradient-to-r from-slate-100 to-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{theme === 'dark' ? '🌙' : '☀️'}</span>
              <div>
                <h4 className={`font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  Theme Mode
                </h4>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  Currently: {theme === 'dark' ? 'Dark' : 'Light'} mode
                </p>
              </div>
            </div>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`relative w-16 h-8 rounded-full transition-colors ${
                theme === 'dark' ? 'bg-primary-500' : 'bg-slate-400'
              }`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                theme === 'dark' ? 'translate-x-9' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Animation Toggle */}
          <div className={`flex items-center justify-between p-4 rounded-xl ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-slate-700 to-slate-800' 
              : 'bg-gradient-to-r from-slate-100 to-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="text-3xl">✨</span>
              <div>
                <h4 className={`font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  Animations
                </h4>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  Enable smooth transitions and effects
                </p>
              </div>
            </div>

            <button
              onClick={() => handleToggle('animations')}
              className={`relative w-16 h-8 rounded-full transition-colors ${
                settings.animations ? 'bg-primary-500' : 'bg-slate-400'
              }`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                settings.animations ? 'translate-x-9' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Sound Toggle */}
          <div className={`flex items-center justify-between p-4 rounded-xl ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-slate-700 to-slate-800' 
              : 'bg-gradient-to-r from-slate-100 to-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{settings.sound ? '🔊' : '🔇'}</span>
              <div>
                <h4 className={`font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  Sound Effects
                </h4>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  Play sounds during gameplay
                </p>
              </div>
            </div>

            <button
              onClick={() => handleToggle('sound')}
              className={`relative w-16 h-8 rounded-full transition-colors ${
                settings.sound ? 'bg-primary-500' : 'bg-slate-400'
              }`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                settings.sound ? 'translate-x-9' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Difficulty Settings */}
      <div className="card">
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}>
          <span>🎯</span> Game Difficulty
        </h3>

        <div className="space-y-4">
          {games.map(game => (
            <div
              key={game.key}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-slate-700 to-slate-800' 
                  : 'bg-gradient-to-r from-slate-100 to-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{game.name.split(' ')[0]}</span>
                <h4 className={`font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-slate-800'
                }`}>
                  {game.name.substring(2)}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                {game.levels.map(level => (
                  <button
                    key={level}
                    onClick={() => handleDifficultyChange(game.key, level)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      settings.difficulty[game.key] === level
                        ? 'bg-primary-500 text-white shadow-lg'
                        : theme === 'dark'
                        ? 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                        : 'bg-white text-slate-700 hover:bg-slate-50 shadow'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Management */}
      <div className="card border-2 border-red-200 dark:border-red-900">
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 text-red-600 dark:text-red-400`}>
          <span>⚠️</span> Data Management
        </h3>

        <div className="space-y-4">
          <div className={`p-4 rounded-xl bg-red-50 dark:bg-red-900/20`}>
            <h4 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}>
              Reset All Data
            </h4>
            <p className={`text-sm mb-3 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              This will permanently delete all your game scores, statistics, and settings.
              This action cannot be undone.
            </p>
            <button
              onClick={handleResetData}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all active:scale-95"
            >
              🗑️ Reset Everything
            </button>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className={`card bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20`}>
        <h3 className={`text-lg font-bold mb-3 flex items-center gap-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}>
          <span>ℹ️</span> About
        </h3>
        <div className={`space-y-2 text-sm ${
          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
        }`}>
          <p>✨ All settings are saved automatically to your browser's local storage</p>
          <p>🏆 Best scores are tracked separately for each difficulty level</p>
          <p>📱 Fully responsive design works great on mobile and desktop</p>
          <p>🎮 Made with React, Tailwind CSS, and lots of ❤️</p>
        </div>
      </div>
    </div>
  )
}