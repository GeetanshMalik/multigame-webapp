import React from 'react'
import { getBestScore } from '../utils/storage'

/**
 * GameCard Component
 * Displays individual game card with stats and actions
 */
export default function GameCard({ game, theme, onPlay }) {
  const bestScore = getBestScore(game.key)

  return (
    <div className="game-card group">
      {/* Top colored bar - gradient based on game */}
      <div 
        className="absolute top-0 left-0 w-full h-1.5 rounded-t-2xl"
        style={{
          background: game.gradient || 'linear-gradient(90deg, #06b6d4, #8b5cf6)'
        }}
      />

      {/* Card Content */}
      <div className="relative pt-2">
        {/* Icon and Title */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="text-4xl transform group-hover:scale-110 transition-transform duration-300">
              {game.icon}
            </div>
            <div>
              <h3 className={`text-xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-slate-800'
              }`}>
                {game.title}
              </h3>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                {game.category}
              </p>
            </div>
          </div>

          {/* Best Score Badge */}
          <div className={`badge ${
            bestScore > 0 ? 'badge-success' : 'badge-info'
          }`}>
            🏆 {bestScore}
          </div>
        </div>

        {/* Description */}
        <p className={`text-sm mb-4 ${
          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
        }`}>
          {game.description}
        </p>

        {/* Difficulty and Stats */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <span className="badge bg-purple-100 text-purple-700">
            {game.difficulty || 'All Levels'}
          </span>
          <span className={`text-xs ${
            theme === 'dark' ? 'text-slate-500' : 'text-slate-500'
          }`}>
            • {game.players}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onPlay(game.key)}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <span>▶️</span> Play Now
          </button>
          
          {game.hasDemo && (
            <button
              onClick={() => onPlay(game.key, true)}
              className="btn-outline flex items-center gap-1"
            >
              <span>👁️</span> Demo
            </button>
          )}
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-purple-500/0 group-hover:from-primary-500/5 group-hover:to-purple-500/5 rounded-2xl transition-all duration-300 pointer-events-none" />
    </div>
  )
}