'use client'

import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  Smile,
  Meh,
  Frown,
  TrendingUp,
  TrendingDown,
  Minus,
  Flame,
  Snowflake,
  Activity,
} from 'lucide-react'

export function MarketMood() {
  const stocks = useGameStore((state) => state.stocks)
  const marketSentiment = useGameStore((state) => state.marketSentiment)
  const isRunning = useGameStore((state) => state.isRunning)
  
  // Calculate market statistics
  const activeStocks = stocks.filter(s => !s.isDelisted)
  const risers = activeStocks.filter(s => s.changePercent > 0).length
  const fallers = activeStocks.filter(s => s.changePercent < 0).length
  const unchanged = activeStocks.filter(s => s.changePercent === 0).length
  
  const avgChange = activeStocks.reduce((sum, s) => sum + s.changePercent, 0) / activeStocks.length
  const volatilityIndex = activeStocks.reduce((sum, s) => sum + Math.abs(s.changePercent), 0) / activeStocks.length
  
  // Determine market mood
  const getMood = () => {
    if (avgChange > 2) return { icon: Flame, label: 'FOMO', color: 'text-green-400', bg: 'bg-green-500/20' }
    if (avgChange > 0.5) return { icon: Smile, label: 'Bullish', color: 'text-green-400', bg: 'bg-green-500/20' }
    if (avgChange > -0.5) return { icon: Meh, label: 'Neutral', color: 'text-yellow-400', bg: 'bg-yellow-500/20' }
    if (avgChange > -2) return { icon: Frown, label: 'Bearish', color: 'text-red-400', bg: 'bg-red-500/20' }
    return { icon: Snowflake, label: 'PANIC', color: 'text-blue-400', bg: 'bg-blue-500/20' }
  }
  
  const mood = getMood()
  const MoodIcon = mood.icon
  
  // Fear & Greed style meter
  const fearGreedScore = Math.min(100, Math.max(0, 50 + (avgChange * 10)))
  
  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Extreme Greed'
    if (score >= 60) return 'Greed'
    if (score >= 40) return 'Neutral'
    if (score >= 20) return 'Fear'
    return 'Extreme Fear'
  }
  
  return (
    <Card className="p-3">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-semibold text-foreground">Market Mood</h3>
        {!isRunning && (
          <span className="ml-auto text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
            PAUSED
          </span>
        )}
      </div>
      
      {/* Mood Indicator */}
      <div className={cn('flex items-center gap-3 p-3 rounded-lg mb-3', mood.bg)}>
        <MoodIcon className={cn('w-8 h-8', mood.color)} />
        <div>
          <p className={cn('text-lg font-bold', mood.color)}>{mood.label}</p>
          <p className="text-xs text-muted-foreground">
            {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}% avg
          </p>
        </div>
      </div>
      
      {/* Fear & Greed Meter */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-red-400">Fear</span>
          <span className="text-muted-foreground">{getScoreLabel(fearGreedScore)}</span>
          <span className="text-green-400">Greed</span>
        </div>
        <div className="relative h-3 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 overflow-hidden">
          <div 
            className="absolute top-0 bottom-0 w-1 bg-foreground rounded-full shadow-lg transition-all duration-500"
            style={{ left: `${fearGreedScore}%`, transform: 'translateX(-50%)' }}
          />
        </div>
        <div className="text-center mt-1">
          <span className="text-lg font-bold text-foreground">{Math.round(fearGreedScore)}</span>
        </div>
      </div>
      
      {/* Market Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-green-500/10 p-2 rounded-lg">
          <TrendingUp className="w-4 h-4 text-green-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-green-400">{risers}</p>
          <p className="text-[10px] text-muted-foreground">Rising</p>
        </div>
        <div className="bg-yellow-500/10 p-2 rounded-lg">
          <Minus className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-yellow-400">{unchanged}</p>
          <p className="text-[10px] text-muted-foreground">Flat</p>
        </div>
        <div className="bg-red-500/10 p-2 rounded-lg">
          <TrendingDown className="w-4 h-4 text-red-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-red-400">{fallers}</p>
          <p className="text-[10px] text-muted-foreground">Falling</p>
        </div>
      </div>
      
      {/* Volatility Index */}
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Volatility Index</span>
          <span className={cn(
            'font-medium',
            volatilityIndex > 3 ? 'text-red-400' : volatilityIndex > 1 ? 'text-yellow-400' : 'text-green-400'
          )}>
            {volatilityIndex > 3 ? 'EXTREME' : volatilityIndex > 1 ? 'HIGH' : 'LOW'}
            <span className="ml-1 text-muted-foreground">({volatilityIndex.toFixed(2)}%)</span>
          </span>
        </div>
      </div>
    </Card>
  )
}
