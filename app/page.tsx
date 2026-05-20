'use client'

import { useGameStore } from '@/lib/game-store'
import { useGameEngine } from '@/hooks/use-game-engine'
import { StockChart } from '@/components/stock-chart'
import { StockList } from '@/components/stock-list'
import { TradingPanel } from '@/components/trading-panel'
import { Portfolio } from '@/components/portfolio'
import { GameControls } from '@/components/game-controls'
import { Transactions } from '@/components/transactions'
import { NewsTicker, NewsMarquee } from '@/components/news-ticker'
import { Achievements } from '@/components/achievements'
import { PowerUps } from '@/components/power-ups'
import { PanicButton } from '@/components/panic-button'
import { Leaderboard } from '@/components/leaderboard'
import { MarketMood } from '@/components/market-mood'
import { Toaster } from '@/components/ui/sonner'
import { TrendingUp, Loader2, Zap } from 'lucide-react'

export default function StockMarketGame() {
  const { isInitialized } = useGameEngine()
  
  const selectedSymbol = useGameStore((state) => state.selectedStock)
  const stocks = useGameStore((state) => state.stocks)
  const selectedStock = stocks.find((s) => s.symbol === selectedSymbol)

  if (!isInitialized) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center animate-float">
            <TrendingUp className="w-12 h-12 text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-1">Stockky 2</h1>
            <p className="text-sm text-muted-foreground">Ultimate Trading Simulator</p>
          </div>
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-muted-foreground">Loading market data...</span>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-[1920px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground leading-tight tracking-tight">
                  Stockky <span className="text-primary">2</span>
                </h1>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                  Ultimate Trading Simulator
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <PanicButton />
              <GameControls />
            </div>
          </div>
        </div>
        
        {/* News Marquee */}
        <NewsMarquee />
      </header>
      
      {/* Main Content */}
      <div className="max-w-[1920px] mx-auto px-4 py-4">
        {/* Portfolio Summary */}
        <section className="mb-4">
          <Portfolio />
        </section>
        
        {/* Achievements */}
        <section className="mb-4">
          <Achievements />
        </section>
        
        {/* Trading Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Sidebar - Stock List & Power-ups */}
          <div className="lg:col-span-3 order-2 lg:order-1">
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="h-[480px]">
                <StockList />
              </div>
              <PowerUps />
            </div>
          </div>
          
          {/* Main Chart Area */}
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
            {selectedStock && (
              <div className="h-[400px]">
                <StockChart stock={selectedStock} />
              </div>
            )}
            
            {/* News & Transactions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NewsTicker />
              <Transactions />
            </div>
          </div>
          
          {/* Right Sidebar - Trading & Stats */}
          <div className="lg:col-span-3 order-3">
            <div className="lg:sticky lg:top-24 space-y-4">
              <TradingPanel />
              <MarketMood />
              <Leaderboard />
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="border-t border-border mt-8 py-6 bg-card/50">
        <div className="max-w-[1920px] mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center">
                <Zap className="w-4 h-4 text-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Stockky 2</p>
                <p className="text-xs text-muted-foreground">Virtual Trading Simulation</p>
              </div>
            </div>
            
            <div className="text-center text-xs text-muted-foreground max-w-md">
              <p>
                Trade 60+ stocks across 14 sectors including volatile meme stocks.
                Survive market crashes, unlock achievements, and climb the leaderboard!
              </p>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>All prices fictional</span>
              <span className="text-primary">v2.0</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
