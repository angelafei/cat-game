import { useContext } from 'react'
import { GameContext } from './GameContext.js'

export function useGameStore() {
  return useContext(GameContext)
}