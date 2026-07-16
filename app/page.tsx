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
import { TrendingUp, Loader2, Zap, ShieldCheck, Radio, LockKeyhole } from 'lucide-react'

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
    <main className="relative min-h-screen overflow-x-clip bg-background">
      <a href="#dashboard" className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to dashboard
      </a>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_0%,oklch(0.78_0.2_155/0.10),transparent_30%),radial-gradient(circle_at_90%_10%,oklch(0.72_0.18_220/0.10),transparent_28%)]" />
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-background/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto max-w-[1920px] px-3 py-3 sm:px-5 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary to-accent shadow-[0_0_30px_-8px_oklch(0.78_0.2_155)] ring-1 ring-white/20">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground leading-tight tracking-tight">
                  Stockky <span className="text-primary">2</span>
                </h1>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  Private market simulator
                </p>
              </div>
            </div>
            
            <div className="hidden items-center gap-2 xl:flex" aria-label="Privacy and market status">
              <span className="status-pill"><LockKeyhole className="h-3 w-3" /> Local-only</span>
              <span className="status-pill text-primary"><Radio className="h-3 w-3" /> Market live</span>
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
      <div id="dashboard" className="relative mx-auto max-w-[1920px] px-3 py-4 sm:px-5 lg:px-8 lg:py-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Command center</p>
            <h2 className="text-balance text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">Your market, in motion.</h2>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-right">
            Fictional prices, zero accounts, zero analytics, zero personal data collection.
          </p>
        </div>
        {/* Portfolio Summary */}
        <section className="mb-4">
          <Portfolio />
        </section>
        
        {/* Achievements */}
        <section className="mb-4">
          <Achievements />
        </section>
        
        {/* Trading Dashboard */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Left Sidebar - Stock List & Power-ups */}
          <div className="order-2 xl:order-1 xl:col-span-3">
            <div className="space-y-4 xl:sticky xl:top-28">
              <div className="h-[520px]">
                <StockList />
              </div>
              <PowerUps />
            </div>
          </div>
          
          {/* Main Chart Area */}
          <div className="order-1 space-y-4 xl:order-2 xl:col-span-6">
            {selectedStock && (
              <div className="h-[410px] sm:h-[460px]">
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
          <div className="order-3 xl:col-span-3">
            <div className="space-y-4 xl:sticky xl:top-28">
              <TradingPanel />
              <MarketMood />
              <Leaderboard />
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="relative mt-10 border-t border-white/[0.07] bg-card/35 py-7">
        <div className="max-w-[1920px] mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center">
                <Zap className="w-4 h-4 text-foreground" />
              </div>
              <div>
              <p className="text-sm font-medium text-foreground">Stockky 2</p>
                <p className="text-xs text-muted-foreground">Local virtual trading simulation</p>
              </div>
            </div>
            
            <div className="text-center text-xs text-muted-foreground max-w-md">
              <p>
                Trade 60+ stocks across 14 sectors including volatile meme stocks.
                Survive market crashes, unlock achievements, and climb the leaderboard!
              </p>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" aria-label="Privacy-first" />
              <span>All prices fictional</span>
              <span className="text-primary">v2.0</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
