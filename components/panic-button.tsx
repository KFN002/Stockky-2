'use client'

import { useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { AlertTriangle, Skull, DollarSign } from 'lucide-react'

export function PanicButton() {
  const [isConfirming, setIsConfirming] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  
  const positions = useGameStore((state) => state.positions)
  const stocks = useGameStore((state) => state.stocks)
  const sellStock = useGameStore((state) => state.sellStock)
  const coverShort = useGameStore((state) => state.coverShort)
  
  const longPositions = positions.filter(p => !p.isShort && p.shares > 0)
  const shortPositions = positions.filter(p => p.isShort && p.shares > 0)
  
  const totalPositions = longPositions.length + shortPositions.length
  
  // Calculate total position value
  const totalValue = positions.reduce((sum, pos) => {
    const stock = stocks.find(s => s.symbol === pos.symbol)
    if (!stock) return sum
    return sum + (pos.shares * stock.price)
  }, 0)
  
  const handlePanic = () => {
    if (!isConfirming) {
      setIsConfirming(true)
      setTimeout(() => setIsConfirming(false), 3000)
      return
    }
    
    // Sell all positions
    let soldCount = 0
    let totalProceeds = 0
    
    longPositions.forEach(pos => {
      const stock = stocks.find(s => s.symbol === pos.symbol)
      if (stock && sellStock(pos.symbol, pos.shares)) {
        totalProceeds += pos.shares * stock.price
        soldCount++
      }
    })
    
    shortPositions.forEach(pos => {
      if (coverShort(pos.symbol, pos.shares)) soldCount++
    })
    
    setIsConfirming(false)
    setCooldown(true)
    setTimeout(() => setCooldown(false), 5000)
    
    const failedCount = totalPositions - soldCount
    const notify = failedCount === 0 ? toast.success : toast.warning
    notify(failedCount === 0 ? 'PANIC SELL EXECUTED!' : 'Some positions could not be closed', {
      description: `Closed ${soldCount} of ${totalPositions} positions for $${totalProceeds.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      icon: <Skull className="w-4 h-4" />,
    })
  }
  
  if (totalPositions === 0) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled
        className="gap-1.5 h-8 text-xs opacity-50"
      >
        <DollarSign className="w-3.5 h-3.5" />
        No Positions
      </Button>
    )
  }
  
  return (
    <Button
      onClick={handlePanic}
      disabled={cooldown}
      variant="destructive"
      size="sm"
      className={cn(
        'gap-1.5 h-8 text-xs font-bold transition-all',
        isConfirming && 'animate-shake bg-red-600 hover:bg-red-700',
        cooldown && 'opacity-50'
      )}
    >
      <AlertTriangle className={cn('w-3.5 h-3.5', isConfirming && 'animate-pulse')} />
      {cooldown ? 'Cooling...' : isConfirming ? 'CONFIRM PANIC?!' : `PANIC SELL (${totalPositions})`}
    </Button>
  )
}
