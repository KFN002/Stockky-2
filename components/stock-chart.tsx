'use client'

import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useGameStore, type Stock } from '@/lib/game-store'
import { Card } from '@/components/ui/card'

interface StockChartProps {
  stock: Stock
}

export function StockChart({ stock }: StockChartProps) {
  const isPositive = stock.changePercent >= 0
  
  const chartData = useMemo(() => {
    return stock.history.map((point, index) => ({
      time: index,
      price: point.price,
    }))
  }, [stock.history])
  
  const minPrice = useMemo(
    () => Math.min(...chartData.map((d) => d.price)) * 0.995,
    [chartData]
  )
  const maxPrice = useMemo(
    () => Math.max(...chartData.map((d) => d.price)) * 1.005,
    [chartData]
  )

  return (
    <Card className="p-6 h-full">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">{stock.symbol}</h2>
            <span className="text-sm text-muted-foreground bg-secondary px-2 py-0.5 rounded">
              {stock.sector}
            </span>
          </div>
          <p className="text-muted-foreground text-sm mt-1">{stock.name}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-foreground">
            ${stock.price.toFixed(2)}
          </p>
          <p
            className={`text-sm font-medium ${
              isPositive ? 'text-primary' : 'text-destructive'
            }`}
          >
            {isPositive ? '+' : ''}
            {stock.change.toFixed(2)} ({isPositive ? '+' : ''}
            {stock.changePercent.toFixed(2)}%)
          </p>
        </div>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={false}
            />
            <YAxis
              domain={[minPrice, maxPrice]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'oklch(0.60 0 0)', fontSize: 12 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              width={60}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-lg">
                      <p className="text-foreground font-medium">
                        ${Number(payload[0].value).toFixed(2)}
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
              strokeWidth={2}
              fill={`url(#gradient-${stock.symbol})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export function MiniStockChart({ stock }: { stock: Stock }) {
  const isPositive = stock.changePercent >= 0
  
  const chartData = useMemo(() => {
    return stock.history.slice(-20).map((point, index) => ({
      time: index,
      price: point.price,
    }))
  }, [stock.history])

  return (
    <div className="h-12 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={`mini-gradient-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
                stopOpacity={0.3}
              />
              <stop
                offset="100%"
                stopColor={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="price"
            stroke={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.60 0.22 25)'}
            strokeWidth={1.5}
            fill={`url(#mini-gradient-${stock.symbol})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
