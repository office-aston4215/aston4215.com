import styles from './clark.module.css'

// Example data. Like Clark's own Memory page: a point is a memory, grouped by the person or thing it names, a line is a relation.
const groups = [
  { name: 'You', x: 480, y: 235, count: 300, spread: 92 },
  { name: 'Minji', x: 205, y: 130, count: 120, spread: 58 },
  { name: 'Thesis', x: 760, y: 120, count: 190, spread: 70 },
  { name: 'Lab', x: 930, y: 290, count: 110, spread: 54 },
  { name: 'Berlin trip', x: 165, y: 355, count: 95, spread: 52 },
  { name: 'Apartment', x: 660, y: 400, count: 70, spread: 44 },
]
const relations = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [2, 3], [1, 4]]
// Most points are small and dim, a few are large and bright. The first number is the share of points up to that size.
const sizes = [[0.55, 1.4, 0.5], [0.85, 2.4, 0.75], [1, 3.8, 1]]

// Seeded, so every build draws the same map.
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const points = groups.map((g) => Array.from({ length: g.count }, () => {
  const angle = random() * Math.PI * 2
  const far = 12 + random() ** 0.8 * g.spread
  const share = random()
  return {
    at: `M${Math.round(g.x + Math.cos(angle) * far * 1.25)} ${Math.round(g.y + Math.sin(angle) * far)}`,
    size: sizes.findIndex(([to]) => share <= to),
  }
}))
const pick = (group: number) => points[group][Math.floor(random() * points[group].length)].at
const lines = relations.flatMap(([a, b]) => Array.from({ length: 9 }, () => pick(a) + pick(b).replace('M', 'L'))).join('')

export default function MemoryMap() {
  return (
    <svg className={styles.map} viewBox="60 25 980 440" data-reveal role="img" aria-label="Example of the memory map: points grouped around You, Minji, Thesis, Lab, Berlin trip and Apartment, joined by thin lines">
      <path className={styles.lines} d={lines} pathLength={1} />
      {/* One path per size, not one circle per point: a dot is a line of no length with round ends. */}
      {groups.map((g, i) => (
        <g key={g.name} className={styles.cluster} style={{ transformOrigin: `${g.x}px ${g.y}px` }}>
          {sizes.map(([, width, opacity], size) => {
            const dots = points[i].filter((p) => p.size === size)
            return <path key={size} d={dots.map((p) => p.at + 'h0').join('')} strokeWidth={width} strokeOpacity={opacity} />
          })}
        </g>
      ))}
      {groups.map((g) => <text key={g.name} x={g.x} y={g.y + 5} textAnchor="middle">{g.name}</text>)}
    </svg>
  )
}
