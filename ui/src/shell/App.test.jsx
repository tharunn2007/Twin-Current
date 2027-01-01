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
