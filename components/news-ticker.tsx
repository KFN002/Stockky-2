'use client'

import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Newspaper, TrendingUp, TrendingDown, Minus, Globe, AlertTriangle, Sparkles } from 'lucide-react'

export function NewsTicker() {
  const newsEvents = useGameStore((state) => state.newsEvents)
  const marketSentiment = useGameStore((state) => state.marketSentiment)
  
  if (newsEvents.length === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Newspaper className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Market News</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-4">
          No news yet. Keep trading!
        </p>
      </Card>
    )
  }
  
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Market News</h3>
        </div>
        <div className={cn(
          'flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium',
          marketSentiment === 'bullish' && 'bg-primary/20 text-primary',
          marketSentiment === 'bearish' && 'bg-destructive/20 text-destructive',
          marketSentiment === 'neutral' && 'bg-secondary text-muted-foreground'
        )}>
          {marketSentiment === 'bullish' && <TrendingUp className="w-3 h-3" />}
          {marketSentiment === 'bearish' && <TrendingDown className="w-3 h-3" />}
          {marketSentiment === 'neutral' && <Minus className="w-3 h-3" />}
          <span className="capitalize">{marketSentiment}</span>
        </div>
      </div>
      <div className="space-y-2 max-h-[200px] overflow-y-auto">
        {newsEvents.slice(0, 10).map((news) => (
          <div
            key={news.id}
            className={cn(
              'p-2 rounded-lg text-xs',
              news.isWorldEvent && news.impact === 'positive' && 'bg-primary/20 border-2 border-primary/40',
              news.isWorldEvent && news.impact === 'negative' && 'bg-destructive/20 border-2 border-destructive/40',
              !news.isWorldEvent && news.impact === 'positive' && 'bg-primary/10 border border-primary/20',
              !news.isWorldEvent && news.impact === 'negative' && 'bg-destructive/10 border border-destructive/20',
              news.impact === 'neutral' && 'bg-secondary border border-border'
            )}
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                {news.isWorldEvent ? (
                  <Globe className={cn(
                    'w-3.5 h-3.5',
                    news.impact === 'positive' ? 'text-primary' : 'text-destructive'
                  )} />
                ) : news.headline.includes('IPO') ? (
                  <Sparkles className="w-3 h-3 text-accent" />
                ) : news.headline.includes('delisted') ? (
                  <AlertTriangle className="w-3 h-3 text-destructive" />
                ) : news.impact === 'positive' ? (
                  <TrendingUp className="w-3 h-3 text-primary" />
                ) : news.impact === 'negative' ? (
                  <TrendingDown className="w-3 h-3 text-destructive" />
                ) : (
                  <Minus className="w-3 h-3 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-foreground leading-tight',
                  news.isWorldEvent ? 'font-bold' : 'font-medium'
                )}>
                  {news.headline}
                </p>
                {news.affectedSectors.length > 0 && (
                  <p className="text-muted-foreground mt-1">
                    Affects: {news.affectedSectors.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function NewsMarquee() {
  const newsEvents = useGameStore((state) => state.newsEvents)
  const marginCallWarning = useGameStore((state) => state.marginCallWarning)
  
  // Margin call takes priority
  if (marginCallWarning) {
    return (
      <div className="py-2 px-4 text-xs overflow-hidden bg-destructive text-destructive-foreground animate-pulse">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span className="font-bold uppercase">MARGIN CALL:</span>
          <span>Positions have been liquidated to meet margin requirements!</span>
        </div>
      </div>
    )
  }
  
  if (newsEvents.length === 0) return null
  
  const latestNews = newsEvents[0]
  
  return (
    <div className={cn(
      'py-1.5 px-4 text-xs overflow-hidden',
      latestNews.isWorldEvent && latestNews.impact === 'positive' && 'bg-primary/30 text-primary animate-pulse',
      latestNews.isWorldEvent && latestNews.impact === 'negative' && 'bg-destructive/30 text-destructive animate-pulse',
      !latestNews.isWorldEvent && latestNews.impact === 'positive' && 'bg-primary/10 text-primary',
      !latestNews.isWorldEvent && latestNews.impact === 'negative' && 'bg-destructive/10 text-destructive',
      latestNews.impact === 'neutral' && 'bg-secondary text-muted-foreground'
    )}>
      <div className="flex items-center gap-2">
        {latestNews.isWorldEvent && <Globe className="w-3.5 h-3.5 shrink-0" />}
        <span className="font-semibold uppercase shrink-0">
          {latestNews.isWorldEvent ? 'World Event:' : latestNews.headline.includes('IPO') ? 'New IPO:' : 'Breaking:'}
        </span>
        <span className="truncate">{latestNews.headline}</span>
        {latestNews.affectedStocks.length > 0 && latestNews.affectedStocks.length <= 5 && (
          <span className="shrink-0 font-medium">
            ({latestNews.affectedStocks.slice(0, 3).join(', ')})
          </span>
        )}
      </div>
    </div>
  )
}
