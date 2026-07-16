'use client'

import { useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { 
  Trophy, Lock, Gem, TrendingUp, DollarSign, Sparkles, Shield, Calendar, 
  BadgeDollarSign, Globe, ChevronDown, ChevronUp, Zap, Target, Diamond,
  Coins, SplitSquareHorizontal, HandCoins
} from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  '1': TrendingUp,
  '2': DollarSign,
  '3': TrendingUp,
  '4': BadgeDollarSign,
  '5': Shield,
  '6': Sparkles,
  '7': DollarSign,
  '8': TrendingUp,
  '9': Calendar,
  '10': Trophy,
  '11': Gem,
  '12': DollarSign,
  '13': Sparkles,
  '14': Globe,
  '15': Zap,
  '16': Target,
  '17': Diamond,
  '18': HandCoins,
  '19': SplitSquareHorizontal,
  '20': Coins,
}

export function Achievements() {
  const [isExpanded, setIsExpanded] = useState(false)
  const achievements = useGameStore((state) => state.achievements)
  const unlockedAchievements = useGameStore((state) => state.unlockedAchievements)
  
  const unlockedCount = unlockedAchievements.length
  const totalCount = achievements.length
  const progressPercent = (unlockedCount / totalCount) * 100
  
  // Show first 7 when collapsed, all when expanded
  const visibleAchievements = isExpanded ? achievements : achievements.slice(0, 7)
  
  return (
    <Card className="p-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls="achievement-grid"
        className="w-full flex items-center justify-between mb-2"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">Achievements</h3>
          <span className="text-xs text-muted-foreground">
            {unlockedCount}/{totalCount}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Progress bar */}
          <div className="hidden sm:block w-24 h-1.5 bg-secondary rounded-full overflow-hidden" role="progressbar" aria-label="Achievement progress" aria-valuemin={0} aria-valuemax={totalCount} aria-valuenow={unlockedCount}>
            <div 
              className="h-full bg-accent transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="grid h-6 w-6 place-items-center" aria-hidden="true">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </div>
      </button>
      
      <div className={cn(
        'grid gap-1.5 transition-all duration-300',
        isExpanded ? 'grid-cols-5 sm:grid-cols-10 md:grid-cols-20' : 'grid-cols-7 sm:grid-cols-14'
      )} id="achievement-grid">
        {visibleAchievements.map((achievement) => {
          const isUnlocked = unlockedAchievements.includes(achievement.id)
          const Icon = iconMap[achievement.icon] || Trophy
          
          return (
            <div
              key={achievement.id}
              className={cn(
                'relative group aspect-square rounded-md flex items-center justify-center transition-all cursor-help',
                isUnlocked
                  ? 'bg-accent/20 border border-accent/30 hover:bg-accent/30'
                  : 'bg-secondary/50 border border-border hover:bg-secondary'
              )}
              title={`${achievement.title}: ${achievement.description}`}
            >
              {isUnlocked ? (
                <Icon className="w-3.5 h-3.5 text-accent" />
              ) : (
                <Lock className="w-2.5 h-2.5 text-muted-foreground" />
              )}
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover border border-border rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 shadow-lg">
                <p className={cn(
                  'font-medium',
                  isUnlocked ? 'text-accent' : 'text-foreground'
                )}>
                  {isUnlocked ? achievement.title : '???'}
                </p>
                <p className="text-muted-foreground text-[10px]">
                  {isUnlocked ? achievement.description : 'Keep playing to unlock'}
                </p>
              </div>
            </div>
          )
        })}
        
        {/* Show more indicator when collapsed */}
        {!isExpanded && achievements.length > 7 && (
          <div 
            className="aspect-square rounded-md flex items-center justify-center bg-secondary/30 border border-dashed border-border text-muted-foreground text-[10px] font-medium"
          >
            +{achievements.length - 7}
          </div>
        )}
      </div>
      
      {/* Recently Unlocked Toast */}
      {unlockedCount > 0 && (
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-[10px] text-muted-foreground">
            Latest: <span className="text-accent font-medium">
              {achievements.find(a => a.id === unlockedAchievements[unlockedAchievements.length - 1])?.title || 'None'}
            </span>
          </p>
        </div>
      )}
    </Card>
  )
}
