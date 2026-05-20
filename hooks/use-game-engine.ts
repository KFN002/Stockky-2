'use client'

import { useEffect, useRef } from 'react'
import { useGameStore } from '@/lib/game-store'

export function useGameEngine() {
  const isRunning = useGameStore((state) => state.isRunning)
  const gameSpeed = useGameStore((state) => state.gameSpeed)
  const updatePrices = useGameStore((state) => state.updatePrices)
  const initializeGame = useGameStore((state) => state.initializeGame)
  const isInitialized = useGameStore((state) => state.isInitialized)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize the game on mount (client-side only)
  useEffect(() => {
    initializeGame()
  }, [initializeGame])

  useEffect(() => {
    if (!isInitialized) return

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    if (isRunning) {
      // Base interval is 1000ms, divided by speed
      const interval = 1000 / gameSpeed
      intervalRef.current = setInterval(() => {
        updatePrices()
      }, interval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, gameSpeed, updatePrices, isInitialized])

  return { isInitialized }
}
