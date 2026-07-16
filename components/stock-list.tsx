'use client'

import { useState, useMemo } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { MiniStockChart } from './stock-chart'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Star, Search, Filter, AlertTriangle, Gem, Zap } from 'lucide-react'
import { Input } from '@/components/ui/input'

type FilterMode = 'all' | 'watchlist' | 'owned' | 'metals' | 'stable' | string

export function StockList() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterMode>('all')
  
  const stocks = useGameStore((state) => state.stocks)
  const selectedStock = useGameStore((state) => state.selectedStock)
  const selectStock = useGameStore((state) => state.selectStock)
  const positions = useGameStore((state) => state.positions)
  const watchlist = useGameStore((state) => state.watchlist)
  const toggleWatchlist = useGameStore((state) => state.toggleWatchlist)
  
  const sectors = useMemo(() => {
    const sectorSet = new Set(stocks.filter(s => !s.isDelisted).map((s) => s.sector))
    return Array.from(sectorSet).sort()
  }, [stocks])
  
  const filteredStocks = useMemo(() => {
    return stocks.filter((stock) => {
      // Hide delisted stocks unless searching specifically
      if (stock.isDelisted && !search) return false
      
      // Search filter
      if (search) {
        const searchLower = search.toLowerCase()
        if (!stock.symbol.toLowerCase().includes(searchLower) &&
            !stock.name.toLowerCase().includes(searchLower)) {
          return false
        }
      }
      
      // Category filter
      if (filter === 'watchlist') {
        return watchlist.includes(stock.symbol)
      }
      if (filter === 'owned') {
        return positions.some((p) => p.symbol === stock.symbol)
      }
      if (filter === 'metals') {
        return stock.sector === 'Metals'
      }
      if (filter === 'stable') {
        return stock.volatility <= 0.02
      }
      if (filter !== 'all' && sectors.includes(filter)) {
        return stock.sector === filter
      }
      
      return true
    })
  }, [stocks, search, filter, watchlist, positions, sectors])
  
  const sortedStocks = useMemo(() => {
    return [...filteredStocks].sort((a, b) => {
      // Delisted last
      if (a.isDelisted !== b.isDelisted) return a.isDelisted ? 1 : -1
      // Watchlist first
      const aWatchlist = watchlist.includes(a.symbol) ? 1 : 0
      const bWatchlist = watchlist.includes(b.symbol) ? 1 : 0
      if (aWatchlist !== bWatchlist) return bWatchlist - aWatchlist
      return b.changePercent - a.changePercent
    })
  }, [filteredStocks, watchlist])
  
  const activeStocksCount = stocks.filter(s => !s.isDelisted).length

  return (
    <Card className="p-4 h-full overflow-hidden flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-lg font-semibold text-foreground">Market</h3>
        <span className="text-xs text-muted-foreground">
          {activeStocksCount} stocks
        </span>
      </div>
      
      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search stocks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8 h-8 text-sm"
        />
      </div>
      
      {/* Quick Filters */}
      <div className="flex gap-1 mb-2 overflow-x-auto pb-1">
        <FilterButton
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          All
        </FilterButton>
        <FilterButton
          active={filter === 'watchlist'}
          onClick={() => setFilter('watchlist')}
        >
          <Star className="w-3 h-3" />
        </FilterButton>
        <FilterButton
          active={filter === 'owned'}
          onClick={() => setFilter('owned')}
        >
          Owned
        </FilterButton>
        <FilterButton
          active={filter === 'metals'}
          onClick={() => setFilter('metals')}
        >
          <Gem className="w-3 h-3 mr-0.5" />
          Safe
        </FilterButton>
        <FilterButton
          active={filter === 'stable'}
          onClick={() => setFilter('stable')}
        >
          <Zap className="w-3 h-3 mr-0.5" />
          Low Vol
        </FilterButton>
      </div>
      
      {/* Sector Filters */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {sectors.map((sector) => (
          <FilterButton
            key={sector}
            active={filter === sector}
            onClick={() => setFilter(sector)}
          >
            {sector}
          </FilterButton>
        ))}
      </div>
      
      {/* Stock List */}
      <div className="space-y-1.5 overflow-y-auto flex-1 pr-1">
        {sortedStocks.length === 0 ? (
          <div className="text-center py-8">
            <Filter className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No stocks found</p>
          </div>
        ) : (
          sortedStocks.map((stock) => {
            const isPositive = stock.changePercent >= 0
            const isSelected = selectedStock === stock.symbol
            const position = positions.find((p) => p.symbol === stock.symbol && !p.isShort)
            const shortPosition = positions.find((p) => p.symbol === stock.symbol && p.isShort)
            const isInWatchlist = watchlist.includes(stock.symbol)
            const isDelisted = stock.isDelisted
            const isMetal = stock.sector === 'Metals'
            const isLowVol = stock.volatility <= 0.02
            
            return (
              <div
                key={stock.symbol}
                className={cn(
                  'relative w-full p-2.5 rounded-lg transition-all text-left group',
                  isDelisted 
                    ? 'opacity-50 cursor-not-allowed bg-destructive/10' 
                    : 'cursor-pointer hover:bg-secondary/80',
                  !isDelisted && isSelected ? 'bg-secondary ring-1 ring-primary' : !isDelisted && 'bg-secondary/40'
                )}
              >
                {!isDelisted && (
                  <button
                    type="button"
                    aria-label={`Select ${stock.symbol}, ${stock.name}`}
                    aria-pressed={isSelected}
                    onClick={() => selectStock(stock.symbol)}
                    className="absolute inset-0 z-0 rounded-lg"
                  />
                )}
                <div className="pointer-events-none relative z-[1] flex items-center gap-2">
                  {/* Watchlist Star / Delisted Warning */}
                  {isDelisted ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-destructive shrink-0" />
                  ) : (
                    <button
                      type="button"
                      aria-label={`${isInWatchlist ? 'Remove' : 'Add'} ${stock.symbol} ${isInWatchlist ? 'from' : 'to'} watchlist`}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleWatchlist(stock.symbol)
                      }}
                      className={cn(
                        'pointer-events-auto relative z-10 rounded-sm',
                        'shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity',
                        isInWatchlist && 'opacity-100'
                      )}
                    >
                      <Star
                        className={cn(
                          'w-3.5 h-3.5',
                          isInWatchlist ? 'text-accent fill-accent' : 'text-muted-foreground'
                        )}
                      />
                    </button>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        'font-semibold text-sm',
                        isDelisted ? 'text-muted-foreground line-through' : 'text-foreground'
                      )}>
                        {stock.symbol}
                      </span>
                      {position && (
                        <span className="text-[10px] bg-primary/20 text-primary px-1 py-0.5 rounded">
                          {position.shares}
                        </span>
                      )}
                      {shortPosition && (
                        <span className="text-[10px] bg-destructive/20 text-destructive px-1 py-0.5 rounded">
                          -{shortPosition.shares}
                        </span>
                      )}
                      {isMetal && (
                        <Gem className="w-3 h-3 text-accent" />
                      )}
                      {isLowVol && !isMetal && (
                        <span className="text-[8px] bg-secondary text-muted-foreground px-1 rounded">
                          STABLE
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[10px] text-muted-foreground truncate">
                        {isDelisted ? 'DELISTED' : stock.name}
                      </p>
                      {!isDelisted && (
                        <span className="text-[10px] text-muted-foreground/60 shrink-0">{stock.sector}</span>
                      )}
                    </div>
                  </div>
                  
                  {!isDelisted && <MiniStockChart stock={stock} />}
                  
                  <div className="text-right min-w-[70px] shrink-0">
                    <p className={cn(
                      'font-medium text-sm',
                      isDelisted ? 'text-muted-foreground' : 'text-foreground'
                    )}>
                      ${stock.price.toFixed(2)}
                    </p>
                    {!isDelisted && (
                      <div
                        className={cn(
                          'flex items-center justify-end gap-0.5 text-[10px] font-medium',
                          isPositive ? 'text-primary' : 'text-destructive'
                        )}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-2.5 h-2.5" />
                        ) : (
                          <TrendingDown className="w-2.5 h-2.5" />
                        )}
                        {isPositive ? '+' : ''}
                        {stock.changePercent.toFixed(2)}%
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </Card>
  )
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-2 py-1 text-[10px] font-medium rounded transition-colors whitespace-nowrap flex items-center gap-0.5',
        active
          ? 'bg-primary text-primary-foreground'
          : 'bg-secondary text-muted-foreground hover:text-foreground'
      )}
    >
      {children}
    </button>
  )
}
