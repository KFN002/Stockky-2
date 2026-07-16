'use client'

import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Wallet, TrendingUp, TrendingDown, BarChart3, CreditCard, AlertTriangle, Calendar, Gem, Shield } from 'lucide-react'

export function Portfolio() {
  const cash = useGameStore((state) => state.cash)
  const positions = useGameStore((state) => state.positions)
  const stocks = useGameStore((state) => state.stocks)
  const totalValue = useGameStore((state) => state.totalValue)
  const marginEnabled = useGameStore((state) => state.marginEnabled)
  const marginUsed = useGameStore((state) => state.marginUsed)
  const marginCallWarning = useGameStore((state) => state.marginCallWarning)
  const daysPassed = useGameStore((state) => state.daysPassed)
  const marketSentiment = useGameStore((state) => state.marketSentiment)
  const gameMode = useGameStore((state) => state.gameMode)
  
  const startingCash = gameMode === 'challenge' ? 50000 : gameMode === 'survival' ? 25000 : gameMode === 'chaos' ? 75000 : 100000
  const totalReturn = totalValue - startingCash
  const totalReturnPercent = (totalReturn / startingCash) * 100
  const isPositive = totalReturn >= 0
  
  const longPositions = positions.filter(p => !p.isShort)
  const shortPositions = positions.filter(p => p.isShort)
  
  const longPositionsValue = longPositions.reduce((total, pos) => {
    const stock = stocks.find((s) => s.symbol === pos.symbol)
    return total + (stock ? stock.price * pos.shares : 0)
  }, 0)
  
  const shortPositionsValue = shortPositions.reduce((total, pos) => {
    const stock = stocks.find((s) => s.symbol === pos.symbol)
    if (!stock) return total
    const pl = (pos.avgPrice - stock.price) * pos.shares
    return total + pl
  }, 0)
  
  // Calculate margin health
  const marginHealth = marginUsed > 0 ? ((totalValue / marginUsed) * 100) : 100
  const isMarginDanger = marginHealth < 50 && marginUsed > 0
  
  // Count sector diversity
  const sectors = new Set(longPositions.map(p => stocks.find(s => s.symbol === p.symbol)?.sector))
  const sectorCount = sectors.size
  
  // Calculate metal holdings
  const metalPositions = longPositions.filter(p => {
    const stock = stocks.find(s => s.symbol === p.symbol)
    return stock?.sector === 'Metals'
  })
  const metalValue = metalPositions.reduce((total, pos) => {
    const stock = stocks.find((s) => s.symbol === pos.symbol)
    return total + (stock ? stock.price * pos.shares : 0)
  }, 0)
  const metalPercent = totalValue > 0 ? (metalValue / totalValue) * 100 : 0

  return (
    <div className="portfolio-summary space-y-4">
      {/* Margin Call Warning */}
      {marginCallWarning && (
        <Card className="p-4 bg-destructive/20 border-destructive">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-destructive animate-pulse" />
            <div>
              <h3 className="font-bold text-destructive">Margin Call Executed!</h3>
              <p className="text-sm text-destructive/80">
                Your positions were liquidated to meet margin requirements. Consider reducing leverage.
              </p>
            </div>
          </div>
        </Card>
      )}
      
      {/* Portfolio Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="text-xs">Portfolio Value</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <Wallet className="w-3.5 h-3.5" />
            <span className="text-xs">Cash</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            ${cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-xs">Long Positions</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            ${longPositionsValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </Card>
        
        <Card className={cn('p-3', isMarginDanger && 'border-destructive bg-destructive/10')}>
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <CreditCard className={cn('w-3.5 h-3.5', isMarginDanger && 'text-destructive')} />
            <span className="text-xs">{marginEnabled ? 'Margin Used' : 'Margin Off'}</span>
          </div>
          {marginEnabled ? (
            <>
              <p className={cn('text-xl font-bold', isMarginDanger ? 'text-destructive' : 'text-foreground')}>
                ${marginUsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className={cn('text-[10px]', isMarginDanger ? 'text-destructive' : 'text-muted-foreground')}>
                Health: {marginHealth.toFixed(0)}%
              </p>
            </>
          ) : (
            <p className="text-xl font-bold text-muted-foreground">Disabled</p>
          )}
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs">Days Played</span>
          </div>
          <p className="text-xl font-bold text-foreground">{daysPassed}</p>
          <p className="text-[10px] text-muted-foreground">
            Market: <span className={cn(
              'font-medium',
              marketSentiment === 'bullish' && 'text-primary',
              marketSentiment === 'bearish' && 'text-destructive'
            )}>{marketSentiment}</span>
          </p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-destructive" />
            )}
            <span className="text-xs">Total Return</span>
          </div>
          <p className={cn('text-xl font-bold', isPositive ? 'text-primary' : 'text-destructive')}>
            {isPositive ? '+' : ''}${totalReturn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className={cn('text-xs', isPositive ? 'text-primary' : 'text-destructive')}>
            {isPositive ? '+' : ''}{totalReturnPercent.toFixed(2)}%
          </p>
        </Card>
      </div>
      
      {/* Portfolio Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span className="text-xs">Sector Diversity</span>
          </div>
          <p className="text-lg font-bold text-foreground">{sectorCount} sectors</p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <Gem className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs">Safe Haven (Metals)</span>
          </div>
          <p className="text-lg font-bold text-foreground">{metalPercent.toFixed(1)}%</p>
          <p className="text-[10px] text-muted-foreground">${metalValue.toFixed(2)}</p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-xs">Long Positions</span>
          </div>
          <p className="text-lg font-bold text-foreground">{longPositions.length}</p>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <TrendingDown className="w-3.5 h-3.5 text-destructive" />
            <span className="text-xs">Short Positions</span>
          </div>
          <p className="text-lg font-bold text-foreground">{shortPositions.length}</p>
          <p className="text-[10px] text-muted-foreground">
            P/L: {shortPositionsValue >= 0 ? '+' : ''}${shortPositionsValue.toFixed(2)}
          </p>
        </Card>
      </div>

      {/* Long Positions */}
      {longPositions.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Long Positions
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 text-xs font-medium text-muted-foreground">Stock</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">Shares</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right hidden sm:table-cell">Avg. Cost</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">Current</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right hidden sm:table-cell">Value</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">P/L</th>
                </tr>
              </thead>
              <tbody>
                {longPositions.map((position) => {
                  const stock = stocks.find((s) => s.symbol === position.symbol)
                  if (!stock) return null
                  
                  const currentValue = stock.price * position.shares
                  const costBasis = position.avgPrice * position.shares
                  const pl = currentValue - costBasis
                  const plPercent = (pl / costBasis) * 100
                  const isProfit = pl >= 0
                  const isMetal = stock.sector === 'Metals'
                  
                  return (
                    <tr key={position.symbol} className="border-b border-border/50">
                      <td className="py-2.5">
                        <div className="flex items-center gap-1.5">
                          <div>
                            <p className="font-medium text-foreground flex items-center gap-1">
                              {position.symbol}
                              {isMetal && <Gem className="w-3 h-3 text-accent" />}
                            </p>
                            <p className="text-[10px] text-muted-foreground hidden sm:block">{stock.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 text-right text-foreground">{position.shares}</td>
                      <td className="py-2.5 text-right text-foreground hidden sm:table-cell">
                        ${position.avgPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right text-foreground">
                        ${stock.price.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right font-medium text-foreground hidden sm:table-cell">
                        ${currentValue.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className={cn('font-medium', isProfit ? 'text-primary' : 'text-destructive')}>
                          {isProfit ? '+' : ''}${pl.toFixed(2)}
                        </div>
                        <div className={cn('text-[10px]', isProfit ? 'text-primary' : 'text-destructive')}>
                          ({isProfit ? '+' : ''}{plPercent.toFixed(1)}%)
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Short Positions */}
      {shortPositions.length > 0 && (
        <Card className="p-4 border-destructive/30">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            Short Positions
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 text-xs font-medium text-muted-foreground">Stock</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">Shares</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right hidden sm:table-cell">Entry</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">Current</th>
                  <th className="pb-2 text-xs font-medium text-muted-foreground text-right">P/L</th>
                </tr>
              </thead>
              <tbody>
                {shortPositions.map((position) => {
                  const stock = stocks.find((s) => s.symbol === position.symbol)
                  if (!stock) return null
                  
                  const pl = (position.avgPrice - stock.price) * position.shares
                  const plPercent = (pl / (position.avgPrice * position.shares)) * 100
                  const isProfit = pl >= 0
                  
                  return (
                    <tr key={`short-${position.symbol}`} className="border-b border-border/50">
                      <td className="py-2.5">
                        <div>
                          <p className="font-medium text-foreground">{position.symbol}</p>
                          <p className="text-[10px] text-destructive">SHORT</p>
                        </div>
                      </td>
                      <td className="py-2.5 text-right text-foreground">{position.shares}</td>
                      <td className="py-2.5 text-right text-foreground hidden sm:table-cell">
                        ${position.avgPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right text-foreground">
                        ${stock.price.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className={cn('font-medium', isProfit ? 'text-primary' : 'text-destructive')}>
                          {isProfit ? '+' : ''}${pl.toFixed(2)}
                        </div>
                        <div className={cn('text-[10px]', isProfit ? 'text-primary' : 'text-destructive')}>
                          ({isProfit ? '+' : ''}{plPercent.toFixed(1)}%)
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
