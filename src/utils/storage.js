/**
 * Storage Utility Functions
 * Handles localStorage operations with error handling
 */

/**
 * Save data to localStorage
 * @param {string} key - Storage key
 * @param {any} value - Value to store (will be JSON stringified)
 */
export function saveState(key, value) {
  try {
    const serialized = JSON.stringify(value)
    localStorage.setItem(key, serialized)
    return true
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error)
    return false
  }
}

/**
 * Load data from localStorage
 * @param {string} key - Storage key
 * @returns {any} Parsed value or null if not found/error
 */
export function loadState(key) {
  try {
    const serialized = localStorage.getItem(key)
    if (serialized === null) {
      return null
    }
    return JSON.parse(serialized)
  } catch (error) {
    console.error(`Error loading from localStorage (${key}):`, error)
    return null
  }
}

/**
 * Remove data from localStorage
 * @param {string} key - Storage key
 */
export function removeState(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error)
    return false
  }
}

/**
 * Clear all localStorage data
 */
export function clearAll() {
  try {
    localStorage.clear()
    return true
  } catch (error) {
    console.error('Error clearing localStorage:', error)
    return false
  }
}

/**
 * Get best score for a game
 * @param {string} game - Game name
 * @returns {number} Best score
 */
export function getBestScore(game) {
  const score = loadState(`best_${game}`)
  return typeof score === 'number' ? score : 0
}

/**
 * Save best score for a game
 * @param {string} game - Game name
 * @param {number} score - Score to save
 */
export function saveBestScore(game, score) {
  if (typeof score !== 'number') return false
  
  const currentBest = getBestScore(game)
  if (score > currentBest) {
    saveState(`best_${game}`, score)
    return true // New record!
  }
  return false
}

/**
 * Get all game statistics
 * @returns {Object} Object with all game stats
 */
export function getAllStats() {
  const games = ['snake', 'sudoku', 'arena', 'snakesAndLadders', 'ticTacToe']
  const stats = {}
  
  games.forEach(game => {
    stats[game] = {
      bestScore: getBestScore(game),
      gamesPlayed: loadState(`games_played_${game}`) || 0,
      wins: loadState(`wins_${game}`) || 0
    }
  })
  
  return stats
}

/**
 * Increment games played counter
 * @param {string} game - Game name
 */
export function incrementGamesPlayed(game) {
  const current = loadState(`games_played_${game}`) || 0
  saveState(`games_played_${game}`, current + 1)
}

/**
 * Increment wins counter
 * @param {string} game - Game name
 */
export function incrementWins(game) {
  const current = loadState(`wins_${game}`) || 0
  saveState(`wins_${game}`, current + 1)
}