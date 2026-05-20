'use client'

import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import {
  Zap,
  Shield,
  Eye,
  Clock,
  TrendingUp,
  Snowflake,
  Rocket,
  Target,
} from 'lucide-react'

const powerUpConfigs = [
  {
    id: 'time_freeze',
    name: 'Time Freeze',
    description: 'Pause market for 30 seconds while you think',
    icon: Snowflake,
    cost: 5000,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
  },
  {
    id: 'insider_info',
    name: 'Insider Intel',
    description: 'Reveal next market movement direction',
    icon: Eye,
    cost: 10000,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
  },
  {
    id: 'double_gains',
    name: 'Double Gains',
    description: 'Next profitable trade yields 2x gains',
    icon: Rocket,
    cost: 15000,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
  },
  {
    id: 'loss_shield',
    name: 'Loss Shield',
    description: 'Block the next loss on any position',
    icon: Shield,
    cost: 8000,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
  },
  {
    id: 'market_pulse',
    name: 'Market Pulse',
    description: 'See all stocks that will rise next tick',
    icon: Target,
    cost: 12000,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20',
  },
  {
    id: 'speed_boost',
    name: 'Speed Boost',
    description: 'Earn 3x dividends for 1 minute',
    icon: Zap,
    cost: 7000,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
  },
]

export function PowerUps() {
  const cash = useGameStore((state) => state.cash)
  const activePowerUps = useGameStore((state) => state.activePowerUps)
  const usePowerUp = useGameStore((state) => state.usePowerUp)
  const gameMode = useGameStore((state) => state.gameMode)
  
  // Power-ups disabled in survival mode
  if (gameMode === 'survival') {
    return (
      <Card className="p-3 opacity-50">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground">Power-Ups</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-2">
          Disabled in Survival Mode
        </p>
      </Card>
    )
  }

  const handleUsePowerUp = (powerUpId: string, cost: number) => {
    if (cash < cost) {
      toast.error('Not enough cash!')
      return
    }
    
    const success = usePowerUp(powerUpId, cost)
    if (success) {
      const powerUp = powerUpConfigs.find(p => p.id === powerUpId)
      toast.success(`${powerUp?.name} activated!`, {
        description: powerUp?.description,
      })
    }
  }

  return (
    <Card className="p-3">
      <div className="flex items-center gap-2 mb-3">
        <Zap className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-semibold text-foreground">Power-Ups</h3>
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        {powerUpConfigs.map((powerUp) => {
          const Icon = powerUp.icon
          const isActive = activePowerUps.includes(powerUp.id)
          const canAfford = cash >= powerUp.cost
          
          return (
            <button
              key={powerUp.id}
              onClick={() => handleUsePowerUp(powerUp.id, powerUp.cost)}
              disabled={!canAfford || isActive}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-lg transition-all',
                'border border-transparent hover:border-border',
                isActive && 'animate-pulse-glow border-primary',
                !canAfford && !isActive && 'opacity-50',
                powerUp.bgColor
              )}
              title={`${powerUp.name}: ${powerUp.description}`}
            >
              <Icon className={cn('w-5 h-5', powerUp.color)} />
              <span className="text-[9px] font-medium text-foreground truncate w-full text-center">
                {powerUp.name.split(' ')[0]}
              </span>
              <span className="text-[8px] text-muted-foreground">
                ${(powerUp.cost / 1000).toFixed(0)}K
              </span>
            </button>
          )
        })}
      </div>
      
      {activePowerUps.length > 0 && (
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-[10px] text-muted-foreground">
            Active: {activePowerUps.map(id => 
              powerUpConfigs.find(p => p.id === id)?.name.split(' ')[0]
            ).join(', ')}
          </p>
        </div>
      )}
    </Card>
  )
}
