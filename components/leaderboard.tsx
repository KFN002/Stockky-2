'use client'

import { useState, useEffect } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Trophy, Medal, Crown, Star, TrendingUp } from 'lucide-react'

interface LeaderboardEntry {
  id: string
  name: string
  score: number
  isPlayer?: boolean
  streak?: number
}

// Generate fun AI trader names
const aiTraderNames = [
  'WallStreetWizard',
  'DiamondHands42',
  'BullishBob',
  'BearishBetty',
  'MoonShotMike',
  'CryptoQueen',
  'DividendDan',
  'OptionsOracle',
  'TrendyTrader',
  'MarginMaster',
  'PaperProfits',
  'StockStalker',
  'GoldBugGary',
  'ShortSeller99',
  'LongHoldLucy',
]

export function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  
  const totalValue = useGameStore((state) => state.totalValue)
  const highScore = useGameStore((state) => state.highScore)
  const daysPassed = useGameStore((state) => state.daysPassed)
  
  // Generate and update leaderboard
  useEffect(() => {
    // Generate AI scores that fluctuate
    const generateAIScores = () => {
      return aiTraderNames.map((name, i) => ({
        id: `ai-${i}`,
        name,
        // AI scores range based on game progression
        score: Math.floor(100000 + (Math.random() * 150000) + (daysPassed * 1000 * Math.random())),
        streak: Math.floor(Math.random() * 10),
      }))
    }
    
    const aiEntries = generateAIScores()
    
    // Add player entry
    const playerEntry: LeaderboardEntry = {
      id: 'player',
      name: 'You',
      score: Math.max(totalValue, highScore),
      isPlayer: true,
      streak: 0,
    }
    
    // Combine and sort
    const allEntries = [...aiEntries, playerEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 15)
    
    setEntries(allEntries)
  }, [totalValue, highScore, daysPassed])
  
  const playerRank = entries.findIndex(e => e.isPlayer) + 1
  const displayEntries = isExpanded ? entries : entries.slice(0, 5)
  
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-4 h-4 text-yellow-400" />
    if (rank === 2) return <Medal className="w-4 h-4 text-gray-300" />
    if (rank === 3) return <Medal className="w-4 h-4 text-amber-600" />
    return <span className="w-4 text-center text-xs text-muted-foreground">{rank}</span>
  }
  
  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Leaderboard</h3>
        </div>
        {playerRank > 0 && (
          <div className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium',
            playerRank <= 3 ? 'bg-accent/20 text-accent' : 'bg-secondary text-muted-foreground'
          )}>
            {playerRank <= 3 && <Star className="w-3 h-3" />}
            Rank #{playerRank}
          </div>
        )}
      </div>
      
      <div className="space-y-1.5">
        {displayEntries.map((entry, index) => {
          const rank = entries.indexOf(entry) + 1
          return (
            <div
              key={entry.id}
              className={cn(
                'flex items-center gap-2 p-2 rounded-lg transition-all',
                entry.isPlayer 
                  ? 'bg-primary/10 border border-primary/30' 
                  : 'bg-secondary/30 hover:bg-secondary/50'
              )}
            >
              <div className="w-5 flex justify-center">
                {getRankIcon(rank)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className={cn(
                    'text-xs font-medium truncate',
                    entry.isPlayer ? 'text-primary' : 'text-foreground'
                  )}>
                    {entry.name}
                  </span>
                  {entry.isPlayer && (
                    <TrendingUp className="w-3 h-3 text-primary shrink-0" />
                  )}
                </div>
              </div>
              
              <span className={cn(
                'text-xs font-mono',
                entry.isPlayer ? 'text-primary font-bold' : 'text-muted-foreground'
              )}>
                ${(entry.score / 1000).toFixed(0)}K
              </span>
            </div>
          )
        })}
      </div>
      
      {entries.length > 5 && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-2 pt-2 border-t border-border text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {isExpanded ? 'Show Less' : `Show All (${entries.length})`}
        </button>
      )}
    </Card>
  )
}
