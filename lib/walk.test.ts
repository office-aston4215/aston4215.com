import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { foot, legs, parts, pose, settled, travelled } from './walk.ts'

const mark = parts(readFileSync('public/projects/clark-mark.svg', 'utf8').match(/ d="([^"]+)"/)![1])
const numbers = (d: string) => d.match(/-?[\d.]+/g)!.map(Number)

test('the walk ends as the logo itself', () => {
  for (const distance of [300, 800, 1600]) {
    const end = pose(mark, settled(distance), distance)
    for (const part of ['body', 'hind', 'front'] as const) {
      const want = numbers(mark[part])
      numbers(end[part]).forEach((n, i) => assert.ok(Math.abs(n - want[i]) < 0.2, `${part} ${i}: ${n} for ${want[i]}`))
    }
  }
})

test('a foot on the ground does not slide', () => {
  const distance = 800
  for (const leg of Object.values(legs)) {
    const at = (s: number) => { const { x, lift } = foot(s, distance, leg); return { lift, world: x + distance * (1 - travelled(s)) } }
    for (let s = 0; s < settled(distance); s += 0.001) {
      const a = at(s), b = at(s + 0.001)
      if (a.lift === 0 && b.lift === 0) assert.ok(Math.abs(a.world - b.world) < 1e-6)
    }
  }
})

test('the head holds still while walking and rises only after the wolf has arrived', () => {
  const nose = (s: number) => numbers(pose(mark, s, 800).body).reduce<number[]>((best, n, i, all) => (i % 2 === 0 && n < best[0] ? [n, all[i + 1]] : best), [Infinity, 0])
  const walking = nose(0)
  for (let s = 0; s <= 1; s += 0.05) assert.deepEqual(nose(s), walking)
  assert.ok(nose(1.1)[1] < walking[1] && nose(settled(800))[1] < nose(1.1)[1])
})

test('the head keeps its shape while the neck bends', () => {
  const rest = numbers(mark.body), head = rest.flatMap((_, i) => (i % 2 === 0 && rest[i] < 450 && rest[i + 1] < 300 ? [i] : []))
  for (const s of [0.4, 1.1, 1.2]) {
    const now = numbers(pose(mark, s, 800).body)
    const apart = (at: number[], i: number) => Math.hypot(at[i] - at[head[0]], at[i + 1] - at[head[0] + 1])
    for (const i of head) assert.ok(Math.abs(apart(now, i) - apart(rest, i)) < 0.3, `${rest[i]} ${rest[i + 1]} at ${s}`)
  }
})
