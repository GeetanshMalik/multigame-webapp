import React, { useState, useEffect } from 'react'
import Home from './components/Home'
import Settings from './components/Settings'
import Leaderboard from './components/Leaderboard'
import Snake from './games/Snake'
import Sudoku from './games/Sudoku'
import BallsArena from './games/BallsArena'
import SnakesAndLadders from './games/SnakesAndLadders'
import TicTacToe from './games/TicTacToe'
import { loadState, saveState } from './utils/storage'

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 p-6">
          <div className="card max-w-lg w-full">
            <div className="text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Oops! Something went wrong</h2>
              <p className="text-slate-600 mb-4">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="btn-primary"
              >
                Reload App
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Main App Component
export default function App() {
  const [route, setRoute] = useState('home')
  const [theme, setTheme] = useState(() => loadState('theme') || 'light')
  const [settings, setSettings] = useState(() => loadState('settings') || {
    difficulty: {
      snake: 'normal',
      sudoku: 'medium',
      arena: 'normal',
      snakesAndLadders: 'normal',
      ticTacToe: 'hard'
    },
    sound: true,
    animations: true
  })

  // Save settings whenever they change
  useEffect(() => {
    saveState('settings', settings)
  }, [settings])

  // Save and apply theme
  useEffect(() => {
    saveState('theme', theme)
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  const handleExit = () => setRoute('home')

  return (
    <ErrorBoundary>
      <div className={`min-h-screen transition-colors duration-300 ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
          : 'bg-gradient-to-br from-blue-50 via-cyan-50 to-purple-50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <header className="mb-8 animate-slide-down">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="text-4xl sm:text-5xl animate-bounce-slow">🎮</div>
                <div>
                  <h1 className={`text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-500 to-purple-600 bg-clip-text text-transparent`}>
                    Multigame Arena
                  </h1>
                  <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    Play 5 awesome games in one place
                  </p>
                </div>
              </div>
              
              <nav className="flex items-center gap-3">
                {route !== 'home' && (
                  <button
                    onClick={() => setRoute('home')}
                    className="btn-outline flex items-center gap-2"
                  >
                    <span>🏠</span> Home
                  </button>
                )}
                {route !== 'settings' && (
                  <button
                    onClick={() => setRoute('settings')}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <span>⚙️</span> Settings
                  </button>
                )}
              </nav>
            </div>
          </header>

          {/* Main Content */}
          <main className="animate-fade-in">
            {route === 'home' && (
              <Home 
                openGame={setRoute}
                theme={theme}
              />
            )}
            
            {route === 'settings' && (
              <Settings
                settings={settings}
                setSettings={setSettings}
                theme={theme}
                setTheme={setTheme}
                onExit={handleExit}
              />
            )}
            
            {route === 'leaderboard' && (
              <Leaderboard
                theme={theme}
                onExit={handleExit}
              />
            )}
            
            {route === 'snake' && (
              <Snake
                settings={settings}
                theme={theme}
                onExit={handleExit}
              />
            )}
            
            {route === 'sudoku' && (
              <Sudoku
                settings={settings}
                theme={theme}
                onExit={handleExit}
              />
            )}
            
            {route === 'arena' && (
              <BallsArena
                settings={settings}
                theme={theme}
                onExit={handleExit}
              />
            )}
            
            {route === 'snakesAndLadders' && (
              <SnakesAndLadders
                settings={settings}
                theme={theme}
                onExit={handleExit}
              />
            )}
            
            {route === 'ticTacToe' && (
              <TicTacToe
                settings={settings}
                theme={theme}
                onExit={handleExit}
              />
            )}
          </main>

          {/* Footer */}
          {route === 'home' && (
            <footer className={`mt-12 text-center text-sm ${
              theme === 'dark' ? 'text-slate-500' : 'text-slate-600'
            } animate-fade-in`}>
              <p className="flex items-center justify-center gap-2 flex-wrap">
                <span>🏆 High scores saved locally</span>
                <span>•</span>
                <span>Made with ❤️ for gamers</span>
              </p>
            </footer>
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}