'use client'

import { useGameStore } from '@/lib/game-store'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { ArrowDownLeft, ArrowUpRight, TrendingDown, RefreshCw, DollarSign, AlertTriangle, XCircle, Sparkles, SplitSquareHorizontal, Percent } from 'lucide-react'

const txConfig = {
  buy: {
    icon: ArrowDownLeft,
    iconBg: 'bg-primary/20',
    iconColor: 'text-primary',
    labelBg: 'bg-primary/20 text-primary',
    cashColor: 'text-destructive',
    cashPrefix: '-',
  },
  sell: {
    icon: ArrowUpRight,
    iconBg: 'bg-primary/20',
    iconColor: 'text-primary',
    labelBg: 'bg-primary/20 text-primary',
    cashColor: 'text-primary',
    cashPrefix: '+',
  },
  short: {
    icon: TrendingDown,
    iconBg: 'bg-destructive/20',
    iconColor: 'text-destructive',
    labelBg: 'bg-destructive/20 text-destructive',
    cashColor: 'text-primary',
    cashPrefix: '+',
  },
  cover: {
    icon: RefreshCw,
    iconBg: 'bg-accent/20',
    iconColor: 'text-accent',
    labelBg: 'bg-accent/20 text-accent',
    cashColor: 'text-destructive',
    cashPrefix: '-',
  },
  dividend: {
    icon: DollarSign,
    iconBg: 'bg-accent/20',
    iconColor: 'text-accent',
    labelBg: 'bg-accent/20 text-accent',
    cashColor: 'text-primary',
    cashPrefix: '+',
  },
  margin_call: {
    icon: AlertTriangle,
    iconBg: 'bg-destructive/30',
    iconColor: 'text-destructive',
    labelBg: 'bg-destructive/30 text-destructive',
    cashColor: 'text-primary',
    cashPrefix: '+',
  },
  delisted: {
    icon: XCircle,
    iconBg: 'bg-destructive/20',
    iconColor: 'text-destructive',
    labelBg: 'bg-destructive/20 text-destructive',
    cashColor: 'text-muted-foreground',
    cashPrefix: '+',
  },
  ipo: {
    icon: Sparkles,
    iconBg: 'bg-accent/20',
    iconColor: 'text-accent',
    labelBg: 'bg-accent/20 text-accent',
    cashColor: 'text-destructive',
    cashPrefix: '-',
  },
  split: {
    icon: SplitSquareHorizontal,
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    labelBg: 'bg-blue-500/20 text-blue-400',
    cashColor: 'text-blue-400',
    cashPrefix: '+',
  },
  interest: {
    icon: Percent,
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
    labelBg: 'bg-orange-500/20 text-orange-400',
    cashColor: 'text-destructive',
    cashPrefix: '-',
  },
}

export function Transactions() {
  const transactions = useGameStore((state) => state.transactions)

  if (transactions.length === 0) {
    return (
      <Card className="p-4 h-full">
        <h3 className="text-sm font-semibold text-foreground mb-3">Recent Trades</h3>
        <p className="text-xs text-muted-foreground text-center py-6">
          No trades yet. Start by buying some stocks!
        </p>
      </Card>
    )
  }

  return (
    <Card className="p-4 h-full overflow-hidden flex flex-col">
      <h3 className="text-sm font-semibold text-foreground mb-3">Recent Trades</h3>
      <div className="space-y-1.5 overflow-y-auto flex-1">
        {transactions.slice(0, 20).map((tx) => {
          const config = txConfig[tx.type]
          const Icon = config.icon
          
          const totalValue = tx.type === 'interest' 
            ? Math.abs(tx.price)
            : tx.type === 'split'
            ? 0
            : tx.shares * tx.price
          
          const getLabel = () => {
            switch (tx.type) {
              case 'margin_call': return 'LIQUIDATED'
              case 'delisted': return 'DELISTED'
              case 'ipo': return 'IPO BUY'
              case 'split': return '4:1 SPLIT'
              case 'interest': return 'INTEREST'
              default: return tx.type.toUpperCase()
            }
          }
          
          const getDescription = () => {
            switch (tx.type) {
              case 'dividend':
                return `${tx.shares} shares`
              case 'margin_call':
                return `${tx.shares} shares force sold`
              case 'delisted':
                return `${tx.shares} shares (10% recovery)`
              case 'ipo':
                return `${tx.shares} @ $${tx.price.toFixed(2)} IPO`
              case 'split':
                return `+${tx.shares} bonus shares`
              case 'interest':
                return `Daily margin charge`
              default:
                return `${tx.shares} @ $${tx.price.toFixed(2)}`
            }
          }
          
          return (
            <div
              key={tx.id}
              className={cn(
                'flex items-center gap-2 p-2 rounded-lg',
                tx.type === 'margin_call' ? 'bg-destructive/10' : 
                tx.type === 'delisted' ? 'bg-destructive/5' :
                tx.type === 'ipo' ? 'bg-accent/10' :
                tx.type === 'split' ? 'bg-blue-500/10' :
                tx.type === 'interest' ? 'bg-orange-500/5' :
                'bg-secondary/40'
              )}
            >
              <div className={cn('w-7 h-7 rounded-full flex items-center justify-center shrink-0', config.iconBg)}>
                <Icon className={cn('w-3.5 h-3.5', config.iconColor)} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-sm text-foreground">{tx.symbol}</span>
                  <span className={cn('text-[10px] px-1 py-0.5 rounded uppercase font-medium', config.labelBg)}>
                    {getLabel()}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {getDescription()}
                </p>
              </div>
              
              <div className="text-right shrink-0">
                {tx.type !== 'split' && (
                  <p className={cn('text-sm font-medium', config.cashColor)}>
                    {config.cashPrefix}${totalValue.toFixed(2)}
                  </p>
                )}
                {tx.type === 'split' && (
                  <p className="text-sm font-medium text-blue-400">
                    +{tx.shares} shares
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
