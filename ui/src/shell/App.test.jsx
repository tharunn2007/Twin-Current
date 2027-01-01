import { test, expect } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import App from './App.jsx'

test('the integrated opening screen shows two pairs, four exits and one active player', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html.match(/class="tile /g)).toHaveLength(100)
  expect(html.match(/class="token"/g)).toHaveLength(4)
  expect(html.match(/class="exit"/g)).toHaveLength(4)
  expect(html.match(/<line /g)).toHaveLength(2)
  expect(html.match(/<button disabled/g)).toHaveLength(2)
  expect(html).toContain('Player 1’s move')
})

test('opening screen includes arena selector, theme/sound toggles, move deltas and legend', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('Twin Circuit')
  expect(html).toContain('Polarity Bridge')
  expect(html).toContain('Core Vault')
  expect(html).toContain('Board legend')
  expect(html).toContain('Move down')
  expect(html).toContain('+1')
  expect(html).toContain('Select arena')
})
