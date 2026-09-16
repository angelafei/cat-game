import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gameReducer, initialState, restoreGame, serializeGame } from '../src/gameState.js'

test('actions apply their effect only once, after completion', () => {
  const started = gameReducer(initialState, { type: 'start', action: 'play' })
  assert.deepEqual(started.stats, initialState.stats)
  const completed = gameReducer(started, { type: 'finish', action: 'play' })
  assert.deepEqual(completed.stats, { hunger: 58, happy: 100, energy: 68, clean: 75 })
  assert.equal(gameReducer(completed, { type: 'finish', action: 'play' }), completed)
})
test('rapid clicks, sleep and decay cannot interrupt an action', () => {
  const started = gameReducer(initialState, { type: 'start', action: 'groom' })
  for (const event of [{ type: 'start', action: 'eat' }, { type: 'sleep' }, { type: 'tick' }, { type: 'finish', action: 'eat' }]) {
    assert.equal(gameReducer(started, event), started)
  }
})
test('sleep restores energy with time, never by repeatedly waking', () => {
  const tired = { ...initialState, stats: { ...initialState.stats, energy: 10 } }
  const sleeping = gameReducer(tired, { type: 'sleep' })
  assert.equal(gameReducer(sleeping, { type: 'sleep' }).stats.energy, 10)
  assert.equal(gameReducer(sleeping, { type: 'tick' }).stats.energy, 17)
  assert.equal(gameReducer(sleeping, { type: 'start', action: 'eat' }), sleeping)
})
test('play requires the full energy cost; feeding respects fullness', () => {
  const tired = { ...initialState, stats: { ...initialState.stats, energy: 21 } }
  assert.equal(gameReducer(tired, { type: 'start', action: 'play' }).action, 'idle')
  const full = { ...initialState, stats: { ...initialState.stats, hunger: 95 } }
  assert.equal(gameReducer(full, { type: 'start', action: 'eat' }).action, 'idle')
})
test('a game day takes twelve ticks and stats stay within bounds', () => {
  let state = initialState
  for (let i = 0; i < 12; i++) state = gameReducer(state, { type: 'tick' })
  assert.equal(state.day, 2)
  assert.equal(state.ticks, 0)
  for (let i = 0; i < 100; i++) state = gameReducer(state, { type: 'tick' })
  assert.deepEqual(state.stats, { hunger: 0, happy: 0, energy: 0, clean: 0 })
  state = gameReducer(state, { type: 'sleep' })
  for (let i = 0; i < 100; i++) state = gameReducer(state, { type: 'tick' })
  assert.equal(state.stats.energy, 100)
})
test('save restores progress but never an unfinished action', () => {
  const state = { ...initialState, day: 8, ticks: 5, action: 'play' }
  const restored = restoreGame(serializeGame(state))
  assert.equal(restored.day, 8)
  assert.equal(restored.ticks, 5)
  assert.equal(restored.action, 'idle')
  assert.deepEqual(restored.stats, initialState.stats)
})
test('invalid or corrupted saves fall back safely', () => {
  for (const raw of [null, '', '{', '{}', JSON.stringify({ version: 2 }), JSON.stringify({ version: 1, stats: { ...initialState.stats, hunger: -1 }, day: 1, ticks: 0 })]) {
    assert.equal(restoreGame(raw), initialState)
  }
})
