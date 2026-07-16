'use client'

import { useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Star, StarOff, TrendingDown, TrendingUp, Clock, AlertTriangle } from 'lucide-react'

export function TradingPanel() {
  const [shares, setShares] = useState('')
  const [orderType, setOrderType] = useState<'market' | 'limit' | 'stop'>('market')
  const [limitPrice, setLimitPrice] = useState('')
  
  const selectedSymbol = useGameStore((state) => state.selectedStock)
  const stocks = useGameStore((state) => state.stocks)
  const positions = useGameStore((state) => state.positions)
  const cash = useGameStore((state) => state.cash)
  const buyStock = useGameStore((state) => state.buyStock)
  const sellStock = useGameStore((state) => state.sellStock)
  const shortStock = useGameStore((state) => state.shortStock)
  const coverShort = useGameStore((state) => state.coverShort)
  const placeLimitOrder = useGameStore((state) => state.placeLimitOrder)
  const watchlist = useGameStore((state) => state.watchlist)
  const toggleWatchlist = useGameStore((state) => state.toggleWatchlist)
  const marginEnabled = useGameStore((state) => state.marginEnabled)
  const marginUsed = useGameStore((state) => state.marginUsed)
  
  const stock = stocks.find((s) => s.symbol === selectedSymbol)
  const longPosition = positions.find((p) => p.symbol === selectedSymbol && !p.isShort)
  const shortPosition = positions.find((p) => p.symbol === selectedSymbol && p.isShort)
  const isInWatchlist = watchlist.includes(selectedSymbol)
  
  if (!stock) return null
  
  const parsedShares = Number(shares)
  const shareCount = Number.isSafeInteger(parsedShares) && parsedShares > 0 && parsedShares <= 1_000_000
    ? parsedShares
    : 0
  const totalCost = shareCount * stock.price
  const INITIAL_CASH = 100000
  const availableMargin = marginEnabled ? INITIAL_CASH * 0.5 - marginUsed : 0
  const maxBuyShares = Math.min(1_000_000, Math.max(0, Math.floor((cash + availableMargin) / stock.price)))
  const maxSellShares = longPosition?.shares || 0
  const maxShortShares = marginEnabled ? Math.floor(availableMargin / (stock.price * 0.5)) : 0
  const maxCoverShares = shortPosition?.shares || 0
  
  const handleBuy = () => {
    if (shareCount <= 0) {
      toast.error('Enter a valid number of shares')
      return
    }
    
    if (orderType === 'market') {
      if (totalCost > cash + availableMargin) {
        toast.error('Insufficient funds')
        return
      }
      const success = buyStock(selectedSymbol, shareCount)
      if (success) {
        toast.success(`Bought ${shareCount} shares of ${selectedSymbol}`)
        setShares('')
      }
    } else {
      const targetPrice = Number(limitPrice)
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
        toast.error('Enter a valid target price')
        return
      }
      const placed = placeLimitOrder({
        symbol: selectedSymbol,
        type: 'buy',
        orderType: orderType === 'limit' ? 'limit' : 'stop',
        shares: shareCount,
        targetPrice,
        isShort: false,
      })
      if (!placed) {
        toast.error('Order could not be placed')
        return
      }
      toast.success(`${orderType === 'limit' ? 'Limit' : 'Stop'} buy order placed`)
      setShares('')
      setLimitPrice('')
    }
  }
  
  const handleSell = () => {
    if (shareCount <= 0) {
      toast.error('Enter a valid number of shares')
      return
    }
    
    if (orderType === 'market') {
      if (shareCount > maxSellShares) {
        toast.error('Not enough shares to sell')
        return
      }
      const success = sellStock(selectedSymbol, shareCount)
      if (success) {
        toast.success(`Sold ${shareCount} shares of ${selectedSymbol}`)
        setShares('')
      }
    } else {
      const targetPrice = Number(limitPrice)
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
        toast.error('Enter a valid target price')
        return
      }
      const placed = placeLimitOrder({
        symbol: selectedSymbol,
        type: 'sell',
        orderType: orderType === 'limit' ? 'limit' : 'stop',
        shares: shareCount,
        targetPrice,
        isShort: false,
      })
      if (!placed) {
        toast.error('Order could not be placed')
        return
      }
      toast.success(`${orderType === 'limit' ? 'Limit' : 'Stop'} sell order placed`)
      setShares('')
      setLimitPrice('')
    }
  }
  
  const handleShort = () => {
    if (!marginEnabled) {
      toast.error('Enable margin trading to short sell')
      return
    }
    if (shareCount <= 0) {
      toast.error('Enter a valid number of shares')
      return
    }
    const success = shortStock(selectedSymbol, shareCount)
    if (success) {
      toast.success(`Shorted ${shareCount} shares of ${selectedSymbol}`)
      setShares('')
    } else {
      toast.error('Insufficient margin')
    }
  }
  
  const handleCover = () => {
    if (shareCount <= 0) {
      toast.error('Enter a valid number of shares')
      return
    }
    if (shareCount > maxCoverShares) {
      toast.error('Not enough shares to cover')
      return
    }
    const success = coverShort(selectedSymbol, shareCount)
    if (success) {
      const profit = (shortPosition!.avgPrice - stock.price) * shareCount
      toast.success(`Covered ${shareCount} shares. ${profit >= 0 ? 'Profit' : 'Loss'}: $${Math.abs(profit).toFixed(2)}`)
      setShares('')
    } else {
      toast.error('Insufficient funds to cover')
    }
  }

  return (
    <Card className="p-4">
      {/* Stock Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">{stock.symbol}</h3>
          <p className="text-xs text-muted-foreground">{stock.sector}</p>
        </div>
        <button
          onClick={() => toggleWatchlist(selectedSymbol)}
          className="p-2 hover:bg-secondary rounded-lg transition-colors"
        >
          {isInWatchlist ? (
            <Star className="w-5 h-5 text-accent fill-accent" />
          ) : (
            <StarOff className="w-5 h-5 text-muted-foreground" />
          )}
        </button>
      </div>
      
      {/* Stock Info */}
      <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
        <div className="bg-secondary/50 p-2 rounded">
          <span className="text-muted-foreground">Market Cap</span>
          <p className="text-foreground font-medium">${stock.marketCap}</p>
        </div>
        <div className="bg-secondary/50 p-2 rounded">
          <span className="text-muted-foreground">P/E Ratio</span>
          <p className="text-foreground font-medium">{stock.pe > 0 ? stock.pe.toFixed(1) : 'N/A'}</p>
        </div>
        <div className="bg-secondary/50 p-2 rounded">
          <span className="text-muted-foreground">Dividend</span>
          <p className="text-foreground font-medium">{stock.dividend > 0 ? `${stock.dividend}%` : 'None'}</p>
        </div>
        <div className="bg-secondary/50 p-2 rounded">
          <span className="text-muted-foreground">Volatility</span>
          <p className="text-foreground font-medium">{(stock.volatility * 100).toFixed(1)}%</p>
        </div>
      </div>

      <Tabs defaultValue="buy">
        <TabsList className="w-full mb-4 grid grid-cols-4">
          <TabsTrigger value="buy" className="text-xs">
            <TrendingUp className="w-3 h-3 mr-1" />
            Buy
          </TabsTrigger>
          <TabsTrigger value="sell" className="text-xs">
            <TrendingDown className="w-3 h-3 mr-1" />
            Sell
          </TabsTrigger>
          <TabsTrigger value="short" className="text-xs" disabled={!marginEnabled}>
            <AlertTriangle className="w-3 h-3 mr-1" />
            Short
          </TabsTrigger>
          <TabsTrigger value="orders" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            Orders
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="buy" className="space-y-3">
          {/* Order Type */}
          <div className="flex gap-1">
            {(['market', 'limit', 'stop'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={cn(
                  'flex-1 py-1.5 text-xs rounded transition-colors capitalize',
                  orderType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {type}
              </button>
            ))}
          </div>
          
          <div>
            <label htmlFor="buy-shares" className="text-xs text-muted-foreground">Shares</label>
            <Input
              id="buy-shares"
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              placeholder="0"
              min={0}
              max={1000000}
              step={1}
              inputMode="numeric"
              className="mt-1 h-9"
            />
            <button
              onClick={() => setShares(maxBuyShares.toString())}
              className="text-xs text-primary hover:underline mt-1"
            >
              Max: {maxBuyShares.toLocaleString()} shares
            </button>
          </div>
          
          {orderType !== 'market' && (
            <div>
              <label htmlFor="buy-target" className="text-xs text-muted-foreground">
                {orderType === 'limit' ? 'Buy at or below' : 'Buy when price reaches'}
              </label>
              <Input
                id="buy-target"
                type="number"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                placeholder={stock.price.toFixed(2)}
                step="0.01"
                min="0.01"
                inputMode="decimal"
                className="mt-1 h-9"
              />
            </div>
          )}
          
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price</span>
              <span className="text-foreground">${stock.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Est. Cost</span>
              <span className="text-foreground font-medium">${totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available</span>
              <span className="text-foreground">${(cash + availableMargin).toFixed(2)}</span>
            </div>
          </div>
          
          <Button
            onClick={handleBuy}
            disabled={shareCount <= 0 || (orderType === 'market' && totalCost > cash + availableMargin)}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {orderType === 'market' ? `Buy ${stock.symbol}` : `Place ${orderType} order`}
          </Button>
        </TabsContent>
        
        <TabsContent value="sell" className="space-y-3">
          {/* Order Type */}
          <div className="flex gap-1">
            {(['market', 'limit', 'stop'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={cn(
                  'flex-1 py-1.5 text-xs rounded transition-colors capitalize',
                  orderType === type
                    ? 'bg-destructive text-destructive-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {type}
              </button>
            ))}
          </div>
          
          <div>
            <label htmlFor="sell-shares" className="text-xs text-muted-foreground">Shares</label>
            <Input
              id="sell-shares"
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              placeholder="0"
              min={0}
              max={1000000}
              step={1}
              inputMode="numeric"
              className="mt-1 h-9"
            />
            {maxSellShares > 0 && (
              <button
                onClick={() => setShares(maxSellShares.toString())}
                className="text-xs text-primary hover:underline mt-1"
              >
                Max: {maxSellShares} shares
              </button>
            )}
          </div>
          
          {orderType !== 'market' && (
            <div>
              <label htmlFor="sell-target" className="text-xs text-muted-foreground">
                {orderType === 'limit' ? 'Sell at or above' : 'Sell when price drops to'}
              </label>
              <Input
                id="sell-target"
                type="number"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                placeholder={stock.price.toFixed(2)}
                step="0.01"
                min="0.01"
                inputMode="decimal"
                className="mt-1 h-9"
              />
            </div>
          )}
          
          {longPosition ? (
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Your shares</span>
                <span className="text-foreground">{longPosition.shares}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. cost</span>
                <span className="text-foreground">${longPosition.avgPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">P/L per share</span>
                <span
                  className={cn(
                    'font-medium',
                    stock.price >= longPosition.avgPrice ? 'text-primary' : 'text-destructive'
                  )}
                >
                  {stock.price >= longPosition.avgPrice ? '+' : ''}
                  ${(stock.price - longPosition.avgPrice).toFixed(2)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No {stock.symbol} shares owned
            </p>
          )}
          
          <Button
            onClick={handleSell}
            disabled={shareCount <= 0 || (orderType === 'market' && shareCount > maxSellShares)}
            variant="destructive"
            className="w-full"
          >
            {orderType === 'market' ? `Sell ${stock.symbol}` : `Place ${orderType} order`}
          </Button>
        </TabsContent>
        
        <TabsContent value="short" className="space-y-3">
          {!marginEnabled ? (
            <div className="text-center py-6">
              <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Enable margin trading in Game Controls to access short selling
              </p>
            </div>
          ) : (
            <>
              {shortPosition ? (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-foreground">Active Short</span>
                    <span className={cn(
                      'text-xs font-medium',
                      stock.price <= shortPosition.avgPrice ? 'text-primary' : 'text-destructive'
                    )}>
                      {stock.price <= shortPosition.avgPrice ? '+' : ''}
                      ${((shortPosition.avgPrice - stock.price) * shortPosition.shares).toFixed(2)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Shares shorted</span>
                      <span className="text-foreground">{shortPosition.shares}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Entry price</span>
                      <span className="text-foreground">${shortPosition.avgPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ) : null}
              
              <div>
                <label htmlFor="short-shares" className="text-xs text-muted-foreground">Shares to {shortPosition ? 'Cover' : 'Short'}</label>
                <Input
                  id="short-shares"
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="0"
                  min={0}
                  max={1000000}
                  step={1}
                  inputMode="numeric"
                  className="mt-1 h-9"
                />
                <button
                  onClick={() => setShares((shortPosition ? maxCoverShares : maxShortShares).toString())}
                  className="text-xs text-primary hover:underline mt-1"
                >
                  Max: {shortPosition ? maxCoverShares : maxShortShares} shares
                </button>
              </div>
              
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current price</span>
                  <span className="text-foreground">${stock.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Margin required</span>
                  <span className="text-foreground">${(totalCost * 0.5).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Available margin</span>
                  <span className="text-foreground">${availableMargin.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleShort}
                  disabled={shareCount <= 0 || shareCount > maxShortShares}
                  variant="destructive"
                  className="w-full"
                >
                  Short
                </Button>
                <Button
                  onClick={handleCover}
                  disabled={shareCount <= 0 || shareCount > maxCoverShares}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  Cover
                </Button>
              </div>
            </>
          )}
        </TabsContent>
        
        <TabsContent value="orders">
          <LimitOrdersList symbol={selectedSymbol} />
        </TabsContent>
      </Tabs>
    </Card>
  )
}

function LimitOrdersList({ symbol }: { symbol: string }) {
  const limitOrders = useGameStore((state) => state.limitOrders)
  const cancelLimitOrder = useGameStore((state) => state.cancelLimitOrder)
  const stocks = useGameStore((state) => state.stocks)
  
  const stockOrders = limitOrders.filter((o) => o.symbol === symbol)
  const stock = stocks.find((s) => s.symbol === symbol)
  
  if (stockOrders.length === 0) {
    return (
      <div className="text-center py-6">
        <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No pending orders for {symbol}</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-2">
      {stockOrders.map((order) => (
        <div key={order.id} className="p-3 bg-secondary/50 rounded-lg">
          <div className="flex items-center justify-between mb-1">
            <span className={cn(
              'text-xs font-medium uppercase',
              order.type === 'buy' ? 'text-primary' : 'text-destructive'
            )}>
              {order.orderType} {order.type}
            </span>
            <button
              onClick={() => cancelLimitOrder(order.id)}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              Cancel
            </button>
          </div>
          <div className="text-xs text-muted-foreground space-y-0.5">
            <div className="flex justify-between">
              <span>{order.shares} shares</span>
              <span>@ ${order.targetPrice.toFixed(2)}</span>
            </div>
            {stock && (
              <div className="flex justify-between">
                <span>Current</span>
                <span className="text-foreground">${stock.price.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
