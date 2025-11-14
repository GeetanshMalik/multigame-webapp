import React, { useEffect, useRef, useState } from "react";
import {
  saveBestScore,
  incrementGamesPlayed,
  incrementWins,
} from "../utils/storage";

const SNAKES = {
  98: 78,
  95: 75,
  93: 73,
  87: 24,
  64: 60,
  62: 19,
  56: 53,
  49: 11,
  47: 26,
  16: 6,
};

const LADDERS = {
  1: 38,
  4: 14,
  9: 31,
  21: 42,
  28: 84,
  36: 44,
  51: 67,
  71: 91,
  80: 100,
};

const SIX_RULE_KEY = "sAndL_extraSix";

export default function SnakesAndLadders({ settings, theme, onExit }) {
  const [positions, setPositions] = useState([0, 0]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState("");
  const [gameMode, setGameMode] = useState(null);
  const [showVictory, setShowVictory] = useState(false);
  const [winner, setWinner] = useState(null);

  const [extraSixRule, setExtraSixRule] = useState(() => {
    try {
      const raw = localStorage.getItem(SIX_RULE_KEY);
      return raw === null ? true : raw === "true";
    } catch {
      return true;
    }
  });

  const TILE_SPEED = 120;

  const rollIntervalRef = useRef(null);
  const mountedRef = useRef(true);
  const computerTurnTimeoutRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      if (computerTurnTimeoutRef.current) clearTimeout(computerTurnTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SIX_RULE_KEY, String(extraSixRule));
    } catch {}
  }, [extraSixRule]);

  useEffect(() => {
    if (gameMode) {
      setMessage(`Player ${currentPlayer + 1}'s turn - Roll the dice!`);
    }
  }, [gameMode]);

  // Auto-trigger computer's turn
  useEffect(() => {
    if (gameMode === 'single' && currentPlayer === 1 && !isRolling && !isAnimating && !showVictory) {
      if (computerTurnTimeoutRef.current) {
        clearTimeout(computerTurnTimeoutRef.current);
      }
      
      computerTurnTimeoutRef.current = setTimeout(() => {
        if (!isRolling && !isAnimating && !showVictory && currentPlayer === 1) {
          rollDice(1);
        }
      }, 1200);
    }

    return () => {
      if (computerTurnTimeoutRef.current) {
        clearTimeout(computerTurnTimeoutRef.current);
      }
    };
  }, [currentPlayer, gameMode, isRolling, isAnimating, showVictory]);

  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  const playDiceSound = () => {
    const audio = new Audio();
    audio.src =
      "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRgAAAAA/////wAAAP///wAAAAD///////8AAP8A/wD/AP8A/wD/AP8A/wAA/wAAAP8AAP8A/////wAAAAD///8AAAAA////AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AAD/AAAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP///////wAAAP///wAAAP//AAD/AAAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AAD/AAAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA/wAA";
    audio.volume = 0.35;
    audio.play().catch(() => {});
  };

  const rollDice = async (player = currentPlayer) => {
    if (isRolling || isAnimating || showVictory) return;
    if (gameMode === null) return;

    // In single player mode, only allow user to manually roll for themselves
    if (gameMode === "single" && player === 0 && currentPlayer !== 0) return;
    if (gameMode === "single" && player === 1 && currentPlayer !== 1) return;

    setIsRolling(true);
    setMessage(`Player ${player + 1} is rolling...`);
    playDiceSound();

    rollIntervalRef.current = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }, 70);

    await wait(650);

    if (rollIntervalRef.current) {
      clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }

    const final = Math.floor(Math.random() * 6) + 1;
    setDiceValue(final);
    setIsRolling(false);

    await wait(150);
    await movePlayer(player, final);
  };

  const animateStepMovement = async (player, from, to) => {
    const dir = to > from ? 1 : -1;
    let pos = from;

    while (pos !== to) {
      pos += dir;
      setPositions((prev) => {
        const n = [...prev];
        n[player] = pos;
        return n;
      });

      await wait(TILE_SPEED);
      if (!mountedRef.current) break;
    }

    return pos;
  };

  const movePlayer = async (player, steps) => {
    if (isAnimating || showVictory) return;

    setIsAnimating(true);
    const start = positions[player];
    let target = start + steps;

    if (target > 100) {
      setMessage(
        `Player ${player + 1} needs exactly ${100 - start} to win!`
      );
      setIsAnimating(false);
      await wait(1000);
      switchPlayer();
      return;
    }

    setMessage(`Player ${player + 1} rolled ${steps}.`);
    await animateStepMovement(player, start, target);

    await wait(200);

    if (LADDERS[target]) {
      const end = LADDERS[target];
      setMessage(
        `🪜 Player ${player + 1} climbed a ladder! (${target} → ${end})`
      );
      await wait(250);
      await animateStepMovement(player, target, end);
      target = end;
    } else if (SNAKES[target]) {
      const end = SNAKES[target];
      setMessage(
        `🐍 Player ${player + 1} got bitten by a snake! (${target} → ${end})`
      );
      await wait(250);
      await animateStepMovement(player, target, end);
      target = end;
    }

    if (target === 100) {
      handleWin(player);
      return;
    }

    if (extraSixRule && steps === 6) {
      setMessage(
        `🎉 Player ${player + 1} rolled 6 and gets another turn!`
      );
      setIsAnimating(false);
      // Don't switch player, they get another turn
      return;
    }

    setIsAnimating(false);
    await wait(300);
    switchPlayer();
  };

  const switchPlayer = () => {
    const next = currentPlayer === 0 ? 1 : 0;
    setCurrentPlayer(next);
    setMessage(`Player ${next + 1}'s turn - Roll the dice!`);
  };

  const handleWin = (playerIdx) => {
    setWinner(playerIdx + 1);
    setShowVictory(true);
    setIsRolling(false);
    setIsAnimating(false);

    incrementGamesPlayed("snakesAndLadders");
    if (playerIdx === 0) incrementWins("snakesAndLadders");
    saveBestScore("snakesAndLadders", 1);

    setMessage(`Player ${playerIdx + 1} wins!`);
  };

  const resetGame = () => {
    if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
    if (computerTurnTimeoutRef.current) clearTimeout(computerTurnTimeoutRef.current);
    rollIntervalRef.current = null;
    computerTurnTimeoutRef.current = null;

    setPositions([0, 0]);
    setCurrentPlayer(0);
    setDiceValue(null);
    setMessage("Player 1's turn - Roll the dice!");
    setShowVictory(false);
    setWinner(null);
    setGameMode(null);
    setIsAnimating(false);
    setIsRolling(false);
  };

  const renderBoard = () => {
    const cells = [];

    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        const displayRow = 9 - row;
        const displayCol = displayRow % 2 === 1 ? 9 - col : col;
        const pos = displayRow * 10 + displayCol + 1;

        const isSnake = SNAKES[pos];
        const isLadder = LADDERS[pos];
        const p1 = positions[0] === pos;
        const p2 = positions[1] === pos;

        const even = (row + col) % 2 === 0;

        cells.push(
          <div
            key={pos}
            className={`
              relative aspect-square border flex flex-col items-center justify-center
              text-xs font-bold
              ${
                isSnake
                  ? "bg-red-200 dark:bg-red-900/40 border-red-400 dark:border-red-700"
                  : isLadder
                  ? "bg-green-200 dark:bg-green-900/40 border-green-400 dark:border-green-700"
                  : pos === 100
                  ? "bg-yellow-300 dark:bg-yellow-900/40 border-yellow-500"
                  : even
                  ? theme === "dark"
                    ? "bg-slate-700 border-slate-600"
                    : "bg-pink-100 border-pink-300"
                  : theme === "dark"
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white border-slate-300"
              }
              border-2
            `}
          >
            <div
              className={`text-[10px] ${
                theme === "dark" ? "text-slate-300" : "text-slate-700"
              }`}
            >
              {pos}
            </div>

            {pos === 100 && <div className="text-xl">👑</div>}

            {isSnake && (
              <div className="text-[10px] text-red-700 dark:text-red-400 font-bold">
                🐍→{SNAKES[pos]}
              </div>
            )}
            {isLadder && (
              <div className="text-[10px] text-green-700 dark:text-green-400 font-bold">
                🪜→{LADDERS[pos]}
              </div>
            )}

            {(p1 || p2) && (
              <div className="absolute bottom-0.5 flex gap-0.5">
                {p1 && (
                  <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-white text-white flex items-center justify-center shadow-lg text-[10px] font-bold animate-bounce">
                    1
                  </div>
                )}
                {p2 && (
                  <div className="w-5 h-5 rounded-full bg-red-500 border-2 border-white text-white flex items-center justify-center shadow-lg text-[10px] font-bold animate-bounce">
                    2
                  </div>
                )}
              </div>
            )}
          </div>
        );
      }
    }

    return cells;
  };

  if (!gameMode) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2
            className={`text-2xl font-bold flex items-center gap-2 ${
              theme === "dark" ? "text-white" : "text-slate-800"
            }`}
          >
            <span>🎲</span> Snakes & Ladders
          </h2>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm mr-4">
              <input
                type="checkbox"
                checked={extraSixRule}
                onChange={() => setExtraSixRule((v) => !v)}
              />
              <span
                className={
                  theme === "dark" ? "text-slate-300" : "text-slate-700"
                }
              >
                6 = extra turn
              </span>
            </label>

            <button onClick={onExit} className="btn-outline">
              ✕ Exit
            </button>
          </div>
        </div>

        <div className="card text-center">
          <div className="text-6xl mb-6">🎲</div>
          <h3
            className={`text-2xl font-bold mb-4 ${
              theme === "dark" ? "text-white" : "text-slate-800"
            }`}
          >
            Choose Game Mode
          </h3>

          <div className="grid sm:grid-cols-2 gap-4 max-w-md mx-auto">
            <button
              onClick={() => {
                setGameMode("single");
                setPositions([0, 0]);
                setCurrentPlayer(0);
                setShowVictory(false);
                setWinner(null);
                setMessage("Player 1's turn - Roll the dice!");
              }}
              className="card p-6 hover:shadow-xl"
            >
              <div className="text-4xl mb-3">👤</div>
              <h4
                className={`font-bold ${
                  theme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                Single Player
              </h4>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-slate-400" : "text-slate-600"
                }`}
              >
                Play against computer
              </p>
            </button>

            <button
              onClick={() => {
                setGameMode("two");
                setPositions([0, 0]);
                setCurrentPlayer(0);
                setShowVictory(false);
                setWinner(null);
                setMessage("Player 1's turn - Roll the dice!");
              }}
              className="card p-6 hover:shadow-xl"
            >
              <div className="text-4xl mb-3">👥</div>
              <h4
                className={`font-bold ${
                  theme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                Two Players
              </h4>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-slate-400" : "text-slate-600"
                }`}
              >
                Play with a friend
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6">
        <div>
          <h2
            className={`text-2xl font-bold flex items-center gap-2 ${
              theme === "dark" ? "text-white" : "text-slate-800"
            }`}
          >
            <span>🎲</span> Snakes & Ladders
          </h2>
          <p
            className={`text-sm ${
              theme === "dark" ? "text-slate-400" : "text-slate-600"
            }`}
          >
            {gameMode === "single" ? "vs Computer" : "Two Players"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={extraSixRule}
              onChange={() => setExtraSixRule((v) => !v)}
            />
            <span
              className={
                theme === "dark" ? "text-slate-300" : "text-slate-700"
              }
            >
              6 = extra turn
            </span>
          </label>

          <button onClick={resetGame} className="btn-secondary">
            🔄 New Game
          </button>
          <button onClick={onExit} className="btn-outline">
            ✕ Exit
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr,320px] gap-6">
        <div className="card p-2 sm:p-4">
          <div className="grid grid-cols-10 gap-0.5 max-w-[650px] mx-auto">
            {renderBoard()}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <div
              className={`p-4 rounded-xl mb-4 text-center ${
                theme === "dark" ? "bg-slate-800" : "bg-slate-100"
              }`}
            >
              <p
                className={`text-sm font-semibold ${
                  theme === "dark" ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {message}
              </p>
            </div>

            <div className="flex flex-col items-center mb-4">
              <div
                className={`w-20 h-20 rounded-xl flex items-center justify-center text-4xl font-bold border-4 mb-4 ${
                  isRolling ? "animate-spin" : ""
                } ${
                  theme === "dark"
                    ? "bg-slate-700 border-slate-600"
                    : "bg-white border-slate-300 shadow-lg"
                }`}
              >
                {diceValue || "?"}
              </div>

              <button
                onClick={() => {
                  playDiceSound();
                  rollDice(currentPlayer);
                }}
                disabled={
                  isRolling ||
                  isAnimating ||
                  showVictory ||
                  (gameMode === "single" && currentPlayer === 1)
                }
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRolling ? "🎲 Rolling..." : "🎲 Roll Dice"}
              </button>
            </div>

            <div className="space-y-2">
              <div
                className={`p-3 rounded-lg ${
                  currentPlayer === 0
                    ? "bg-blue-100 dark:bg-blue-900/30 ring-2 ring-blue-500"
                    : theme === "dark"
                    ? "bg-slate-800"
                    : "bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-slate-800"
                    }`}
                  >
                    🔵 Player 1
                  </span>
                  <span className="text-lg font-bold text-blue-500">
                    {positions[0]}
                  </span>
                </div>
              </div>

              <div
                className={`p-3 rounded-lg ${
                  currentPlayer === 1
                    ? "bg-red-100 dark:bg-red-900/30 ring-2 ring-red-500"
                    : theme === "dark"
                    ? "bg-slate-800"
                    : "bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-slate-800"
                    }`}
                  >
                    🔴 {gameMode === "single" ? "Computer" : "Player 2"}
                  </span>
                  <span className="text-lg font-bold text-red-500">
                    {positions[1]}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`card ${
              theme === "dark"
                ? "bg-gradient-to-br from-slate-800 to-slate-900"
                : "bg-gradient-to-br from-blue-50 to-purple-50"
            }`}
          >
            <h3
              className={`text-sm font-bold mb-3 ${
                theme === "dark" ? "text-white" : "text-slate-800"
              }`}
            >
              How to Play
            </h3>
            <div
              className={`text-sm space-y-2 ${
                theme === "dark" ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <p>🎯 First to reach 100 wins!</p>
              <p>🐍 Snakes send you down</p>
              <p>🪜 Ladders bring you up</p>
              <p>🎲 Roll dice to move</p>
              <p>👑 Reach square 100 to win</p>
              <p>⚙️ Optional rule: 6 gives extra turn</p>
            </div>
          </div>
        </div>
      </div>

      {showVictory && (
        <div className="victory-modal">
          <div className="victory-content">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">
                {winner === 1 ? "🏆" : "🎉"}
              </div>

              <h3
                className={`text-2xl font-bold mb-2 ${
                  theme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                Player {winner} Wins!
              </h3>

              <p
                className={`text-lg mb-6 ${
                  theme === "dark" ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Congratulations! You reached square 100!
              </p>

              <div className="flex gap-3 justify-center">
                <button onClick={resetGame} className="btn-primary">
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
  );
}