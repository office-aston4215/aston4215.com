import styles from './clark.module.css'

type Point = [x: number, y: number]

// Example data. A point is a memory, gathered around the person or thing it is about; a line is a relation.
// Apartment is bright: the task below the map is about it. `text` is half the width of the name.
const groups = [
  { name: 'You', x: 550, y: 104, wide: 128, high: 86, count: 250, text: 17 },
  { name: 'Minji', x: 262, y: 90, wide: 88, high: 66, count: 105, text: 23 },
  { name: 'Berlin trip', x: 112, y: 280, wide: 96, high: 70, count: 120, text: 43 },
  { name: 'Thesis', x: 832, y: 88, wide: 98, high: 68, count: 145, text: 28 },
  { name: 'Lab', x: 992, y: 278, wide: 86, high: 68, count: 100, text: 16 },
  { name: 'Apartment', x: 550, y: 294, wide: 112, high: 66, count: 150, text: 45 },
]
// From, to, and how many lines. The last three are looser ties, which cross the others.
const relations = [[0, 5, 6], [0, 1, 6], [0, 2, 5], [0, 3, 6], [0, 4, 5], [1, 2, 5], [3, 4, 5], [1, 5, 2], [3, 5, 2], [2, 5, 2], [4, 5, 2]]
// Most memories are small and dim, a few are large and bright. The first number is the share of points up to that size.
const sizes = [[0.55, 1.7, 0.55], [0.86, 2.7, 0.8], [1, 4.4, 1]]

// Seeded, so every build draws the same map.
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`

/** Close to 0 most often, and seldom beyond 1 or -1: no edge where the points stop. */
const spread = () => (random() + random() + random() + random() - 2) * 0.95

const clusters = groups.map(({ x, y, wide, high, count, text }) => {
  // A few thicker spots off the middle, so that no group is a plain oval.
  const spots = Array.from({ length: 4 }, () => [x + (random() - 0.5) * 1.3 * wide, y + (random() - 0.5) * 1.1 * high])
  const points: Point[] = []
  for (let tries = 0; points.length < count && tries < 9000; tries++) {
    const [a, b, size] = tries % 5 < 2 ? [...spots[tries % 4], 0.45] : [x, y, 0.95]
    const point: Point = [a + spread() * size * wide, b + spread() * size * high]
    const free = Math.abs(point[0] - x) > text + 7 || Math.abs(point[1] - y) > 15
    if (free && point[1] > 14 && point[1] < 402 && points.every(([c, d]) => Math.hypot(c - point[0], d - point[1]) > 5)) points.push(point)
  }
  return points
})
// Loose memories between the groups.
const loose = Array.from({ length: 130 }, (): Point => [40 + random() * 1020, 18 + random() * 380]).filter(([x, y]) => groups.every((g) => Math.abs(x - g.x) > g.text + 7 || Math.abs(y - g.y) > 15))

/** The lines of one relation, each between any two memories near the middle of the two groups, and a little bent: they fan out and cross. */
const inner = clusters.map((points, g) => points.filter(([x, y]) => Math.hypot((x - groups[g].x) / groups[g].wide, (y - groups[g].y) / groups[g].high) < 0.62))
const links = relations.map(([a, b, count]) => ({ a, b, d: Array.from({ length: count }, () => {
  const [from, to] = [a, b].map((g) => inner[g][Math.floor(random() * inner[g].length)])
  const bend = (random() - 0.5) * 0.3
  const middle: Point = [(from[0] + to[0]) / 2 - (to[1] - from[1]) * bend, (from[1] + to[1]) / 2 + (to[0] - from[0]) * bend]
  return `M${at(from)}Q${at(middle)} ${at(to)}`
}).join('') }))

export default function MemoryMap() {
  return (
    <svg className={styles.map} viewBox="0 10 1100 410" data-reveal role="img" aria-label="Example of the memory map: points grouped around You, Minji, Berlin trip, Thesis, Lab and Apartment, with lines between those that are related.">
      {links.map(({ a, b, d }) => <path key={`${a}${b}`} className={styles.lines} d={d} pathLength={1} />)}
      <path className={`${styles.cluster} ${styles.loose}`} strokeWidth={1.7} d={loose.map((p) => `M${at(p)}h0`).join('')} />
      {groups.map(({ name, x, y }, g) => (
        <g key={name} className={styles.cluster} data-open={name === 'Apartment' || undefined} style={{ transformOrigin: `${x}px ${y}px` }}>
          {/* One path per size, not one circle per point: a dot is a line of no length with round ends. */}
          {sizes.map(([to, width, opacity], i) => (
            <path key={width} strokeWidth={width} strokeOpacity={opacity} d={clusters[g].filter((_, n) => {
              const share = (n * 0.618) % 1
              return share <= to && share > (sizes[i - 1]?.[0] ?? -1)
            }).map((p) => `M${at(p)}h0`).join('')} />
          ))}
        </g>
      ))}
      {groups.map(({ name, x, y }) => <text key={name} x={x} y={y + 6} textAnchor="middle">{name}</text>)}
    </svg>
  )
}
