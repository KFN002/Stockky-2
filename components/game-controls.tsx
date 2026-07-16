'use client'

import { useGameStore, GameMode } from '@/lib/game-store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  TrendingUp,
  Calendar,
  ToggleLeft,
  ToggleRight,
  Gamepad2,
  Skull,
  Target,
  Sparkles,
  Flame,
  Coffee,
  Trophy,
} from 'lucide-react'

const gameModes: { mode: GameMode; label: string; description: string; icon: React.ElementType; color: string }[] = [
  { mode: 'sandbox', label: 'Sandbox', description: '$100K, No limits, Learn the ropes', icon: Sparkles, color: 'text-blue-400' },
  { mode: 'challenge', label: 'Challenge', description: '$50K, Beat $200K to win', icon: Target, color: 'text-yellow-400' },
  { mode: 'survival', label: 'Survival', description: '$25K, Stay above $10K or lose', icon: Skull, color: 'text-red-400' },
  { mode: 'chaos', label: 'Chaos', description: '$75K, 5x events, wild swings', icon: Flame, color: 'text-orange-400' },
  { mode: 'zen', label: 'Zen', description: '$100K, Slow pace, low volatility', icon: Coffee, color: 'text-green-400' },
]

export function GameControls() {
  const isRunning = useGameStore((state) => state.isRunning)
  const gameSpeed = useGameStore((state) => state.gameSpeed)
  const daysPassed = useGameStore((state) => state.daysPassed)
  const toggleRunning = useGameStore((state) => state.toggleRunning)
  const setGameSpeed = useGameStore((state) => state.setGameSpeed)
  const resetGame = useGameStore((state) => state.resetGame)
  const marginEnabled = useGameStore((state) => state.marginEnabled)
  const toggleMargin = useGameStore((state) => state.toggleMargin)
  const marginUsed = useGameStore((state) => state.marginUsed)
  const limitOrders = useGameStore((state) => state.limitOrders)
  const gameMode = useGameStore((state) => state.gameMode)
  const setGameMode = useGameStore((state) => state.setGameMode)
  const highScore = useGameStore((state) => state.highScore)
  const totalValue = useGameStore((state) => state.totalValue)
  const winStreak = useGameStore((state) => state.winStreak)
  const totalTrades = useGameStore((state) => state.totalTrades)
  const profitableTrades = useGameStore((state) => state.profitableTrades)
  const hasShortPositions = useGameStore((state) => state.positions.some((position) => position.isShort))
  const hasMarginExposure = marginUsed > 0 || hasShortPositions

  const speeds = [
    { label: '½x', value: 0.5 },
    { label: '1x', value: 1 },
    { label: '2x', value: 2 },
    { label: '5x', value: 5 },
    { label: '10x', value: 10 },
  ]

  // Check if game over (survival mode) or won (challenge mode)
  const isGameOver = gameMode === 'survival' && totalValue < 10000 && !isRunning
  const isWinner = gameMode === 'challenge' && totalValue >= 200000

  const winRate = totalTrades > 0 ? ((profitableTrades / totalTrades) * 100).toFixed(0) : '0'

  return (
    <div className="flex w-full items-center gap-2 flex-wrap sm:w-auto">
      {/* Game Mode Selector */}
      <div className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-secondary/50 p-0.5">
        {gameModes.map((gm) => {
          const Icon = gm.icon
          return (
            <button
              key={gm.mode}
              onClick={() => setGameMode(gm.mode)}
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all',
                gameMode === gm.mode
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              )}
              title={gm.description}
            >
              <Icon className={cn('w-3 h-3', gameMode === gm.mode && gm.color)} />
              <span>{gm.label}</span>
            </button>
          )
        })}
      </div>

      {/* Winner/Game Over Badge */}
      {(isWinner || isGameOver) && (
        <div className={cn(
          'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold animate-pulse',
          isWinner ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        )}>
          {isWinner ? <Trophy className="w-3 h-3" /> : <Skull className="w-3 h-3" />}
          {isWinner ? 'YOU WIN!' : 'GAME OVER'}
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleRunning}
          className="gap-1 h-7 px-2"
          disabled={isGameOver && !isWinner}
        >
          {isRunning ? (
            <>
              <Pause className="w-3 h-3" />
              <span className="hidden sm:inline text-xs">Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span className="hidden sm:inline text-xs">{isGameOver ? 'Reset' : 'Play'}</span>
            </>
          )}
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={resetGame}
          className="gap-1 h-7 px-2"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline text-xs">Reset</span>
        </Button>
      </div>
      
      {/* Speed Controls */}
      <div className="flex items-center gap-1">
        <Gauge className="w-3 h-3 text-muted-foreground" />
        <div className="flex items-center gap-0.5">
          {speeds.map((speed) => (
            <button
              key={speed.value}
              onClick={() => setGameSpeed(speed.value)}
              className={cn(
                'px-1.5 py-0.5 text-[10px] font-medium rounded transition-colors',
                gameSpeed === speed.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {speed.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Margin Toggle */}
      {gameMode !== 'survival' && gameMode !== 'zen' && (
        <button
          onClick={toggleMargin}
          disabled={marginEnabled && hasMarginExposure}
          title={marginEnabled && hasMarginExposure ? 'Close margin-backed and short positions before disabling margin' : 'Toggle margin trading'}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-colors',
            marginEnabled
              ? 'bg-accent/20 text-accent border border-accent/30'
              : 'bg-secondary text-muted-foreground hover:text-foreground',
            marginEnabled && hasMarginExposure && 'cursor-not-allowed opacity-60'
          )}
        >
          {marginEnabled ? (
            <ToggleRight className="w-3.5 h-3.5" />
          ) : (
            <ToggleLeft className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">Margin</span>
          {marginEnabled && marginUsed > 0 && (
            <span className="text-[9px] bg-accent/30 px-1 rounded">
              ${(marginUsed / 1000).toFixed(1)}K
            </span>
          )}
        </button>
      )}
      
      {/* Stats */}
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground ml-auto">
        {winStreak >= 3 && (
          <div className="flex items-center gap-1 text-accent animate-pulse">
            <Flame className="w-3 h-3" />
            <span>{winStreak} streak</span>
          </div>
        )}
        {totalTrades > 0 && (
          <div className="flex items-center gap-1">
            <span className={cn(
              parseInt(winRate) >= 50 ? 'text-green-400' : 'text-red-400'
            )}>
              {winRate}% win
            </span>
          </div>
        )}
        {highScore > 100000 && (
          <div className="flex items-center gap-1 text-accent">
            <TrendingUp className="w-3 h-3" />
            <span className="hidden md:inline">Best:</span>
            <span>${(highScore / 1000).toFixed(0)}K</span>
          </div>
        )}
        {limitOrders.length > 0 && (
          <div className="flex items-center gap-1">
            <Gamepad2 className="w-3 h-3" />
            <span>{limitOrders.length}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>Day {daysPassed}</span>
        </div>
      </div>
    </div>
  )
}
