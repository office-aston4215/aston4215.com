/**
 * The walk of the Clark wolf: bends the outline of public/projects/clark-mark.svg, in its own units.
 * The wolf faces left and comes from the right, the way wolves walk: the back stays level, the eyes ahead, the feet land in the order
 * hind, fore, other hind, other fore, and each hind paw lands in, or close to, the print its forepaw has just left. Once it has arrived it raises its head to the logo's angle.
 */
type Point = [number, number]
/** Joints from the hip or shoulder down to the ankle. toe is the point a paw rolls over; shift is where the leg works while walking, next to where it stands. */
type Leg = { joints: Point[]; toe: Point; phase: number; shift: number; lift: number }

const nearHind: Leg = { joints: [[610, 530], [578, 662], [698, 757], [722, 850]], toe: [697, 890], phase: 0, shift: -45, lift: 26 }
const nearFront: Leg = { joints: [[352, 530], [368, 745], [372, 842]], toe: [312, 898], phase: 0.25, shift: 0, lift: 30 }
const farHind: Leg = { joints: [[474, 580], [474, 665], [556, 748], [500, 848]], toe: [456, 872], phase: 0.5, shift: 80, lift: 26 }
const farFront: Leg = { joints: [[262, 560], [276, 745], [278, 835]], toe: [212, 888], phase: 0.75, shift: 0, lift: 30 }
export const legs = { nearHind, nearFront, farHind, farFront }

const STRIDE = 440 // How far one full cycle of four steps carries the body. This length puts the hind paws in the front prints.
const SWING = 0.38 // The part of a cycle a foot spends in the air.

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (from: number, to: number, v: number) => { const t = clamp((v - from) / (to - from)); return t * t * (3 - 2 * t) }

/** How far along the way the body is at time s (0 to 1). The same curve as cubic-bezier(1/3, 0.5, 2/3, 1) in clark.module.css. */
export const travelled = (s: number) => { const t = clamp(s); return 1.5 * t - 0.5 * t ** 3 }

/** One cycle as a share of the walk's duration, so the stride is the same however far the wolf comes. */
const cycle = (distance: number) => STRIDE / (1.5 * distance)

const RAISE = 0.32 // How long the head takes to rise after the body stops, as a share of the walk's duration.

/** Every foot is home and the head is up by this time. */
export const settled = (distance: number) => 1 + Math.max(RAISE, cycle(distance))

/** 1 while walking, 0 once the wolf stands as the logo. */
const walking = (s: number) => smooth(1, 0.5, s)

/** Where a paw is, measured from its place in the logo: x, height above the ground, and how far it is rolled over its toes. */
export function foot(s: number, distance: number, { phase, shift, lift }: Leg) {
  const period = cycle(distance)
  const step = Math.floor(s / period - phase)
  const t = s / period - phase - step
  // A foot lands where its leg will be above it halfway through its time on the ground.
  const place = (n: number) => {
    const middle = (n + phase + (1 + SWING) / 2) * period
    return distance * (1 - travelled(middle)) + shift * walking(middle)
  }
  const from = place(step - 1), to = place(step), next = place(step + 1)
  const size = (length: number) => clamp(length / 250)
  const air = clamp(t / SWING)
  // The heel rises before the toes leave; the paw then hangs, and opens again before it lands.
  const roll = t < SWING
    ? -size(from - to) * (0.45 * smooth(0.75, 0.15, air) + 0.6 * smooth(0, 0.3, air) * smooth(0.9, 0.35, air))
    : -size(to - next) * 0.45 * smooth(0.8, 1, t)
  return {
    x: from + (to - from) * smooth(0, 1, air) - distance * (1 - travelled(s)),
    lift: air < 1 ? lift * size(from - to) * Math.sin(Math.PI * air) : 0,
    roll,
  }
}

const turn = ([x, y]: Point, [cx, cy]: Point, [tx, ty]: Point, angle: number, scale = 1): Point => {
  const c = Math.cos(angle) * scale, s = Math.sin(angle) * scale
  return [tx + (x - cx) * c - (y - cy) * s, ty + (x - cx) * s + (y - cy) * c]
}
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]]
const angle = ([x, y]: Point) => Math.atan2(y, x)

/** Bends a leg so its paw follows the foot; returns what that does to a point. */
function bend(leg: Leg, s: number, distance: number) {
  const { joints, toe } = leg
  const { x, lift, roll } = foot(s, distance, leg)
  const rest = joints[0], hip: Point = [rest[0] + Math.max(0, leg.shift) * walking(s), rest[1]]
  const ankle = joints.at(-1)!
  const target = turn(ankle, toe, [toe[0] + x, toe[1] - lift], roll)

  // Two unknown angles. A foreleg has two bones. A hind leg has three, but its thigh and foot turn together, as they do in
  // a wolf, so the knee and the hock fold at the same time: the two act as one bone, their sum.
  const shin = joints.length === 4 ? minus(joints[2], joints[1]) : minus(ankle, joints[1])
  const thigh = minus(minus(ankle, rest), shin)
  const whole = minus(target, hip), reach = Math.hypot(...whole)
  const stretch = Math.max(1, reach / (Math.hypot(...thigh) + Math.hypot(...shin))) // A long step stretches the leg a little.
  const a = Math.hypot(...thigh) * stretch, b = Math.hypot(...shin) * stretch
  const side = Math.sign(angle(thigh) - angle(minus(ankle, rest)))
  const thighAngle = angle(whole) + side * Math.acos(Math.max(-1, Math.min(1, (a * a + reach * reach - b * b) / (2 * a * reach))))
  const thighTurn = thighAngle - angle(thigh)
  const shinTurn = angle([whole[0] - a * Math.cos(thighAngle), whole[1] - a * Math.sin(thighAngle)]) - angle(shin)

  const turns = [thighTurn, shinTurn, thighTurn].slice(0, joints.length - 1)
  const moved = [hip]
  turns.forEach((by, i) => moved.push(turn(joints[i + 1], joints[i], moved[i], by, stretch)))
  return (p: Point): Point => {
    let q = mix(p, turn(p, rest, hip, thighTurn, stretch), smooth(rest[1], rest[1] + 110, p[1]))
    for (let i = 1; i < turns.length; i++) q = mix(q, turn(p, joints[i], moved[i], turns[i], stretch), smooth(joints[i][1] - 35, joints[i][1] + 35, p[1]))
    return mix(q, turn(p, ankle, target, roll), smooth(ankle[1] - 18, ankle[1] + 12, p[1]))
  }
}

const redraw = (d: string, move: (p: Point) => Point) =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => move([+x, +y]).map((v) => v.toFixed(1)).join(' '))

/** The logo's path in three: the body with the two near legs, then the far legs, which are the last two shapes in the file. */
export function parts(d: string) {
  const shapes = d.match(/M[^M]+/g)!
  return { body: shapes.slice(0, -2).join(''), hind: shapes.at(-1)!, front: shapes.at(-2)! }
}

/** The three parts at time s of a walk over this distance. */
export function pose({ body, hind, front }: ReturnType<typeof parts>, s: number, distance: number): ReturnType<typeof parts> {
  const nearF = bend(nearFront, s, distance), nearH = bend(nearHind, s, distance)
  // Until the wolf has arrived its neck reaches forward from the shoulders and its eyes are ahead. Throat and nape move alike,
  // and the middle of the neck narrows a little as it stretches, so it does not grow thick.
  // The head only turns, keeping its shape, and the back stays out of it.
  const low = smooth(1 + RAISE, 1, s)
  const look = ([x, y]: Point): Point => {
    const up = 480 - y - Math.max(0, x - 450) / 2 // From the shoulders (0) to the skull (about 185).
    const narrow = 0.09 * low * smooth(0, 90, up) * smooth(185, 50, up)
    const p: Point = [x + (302 + y / 10 - x) * narrow, y]
    const level = mix(p, turn(p, [350, 310], [350, 310], 0.07 * low), smooth(10, 186, up)) // Lifts the muzzle until it points straight ahead.
    return mix(level, turn(level, [400, 480], [400 - 24 * low, 480], -0.24 * low), smooth(0, 184, up))
  }
  // The tail is held clear of the hind leg and sways once a cycle.
  const wag = -walking(s) * (0.13 + 0.03 * Math.sin((s / cycle(distance)) * 2 * Math.PI))
  return {
    hind: redraw(hind, bend(farHind, s, distance)),
    front: redraw(front, bend(farFront, s, distance)),
    body: redraw(body, (p) => {
      const neck = minus(look(p), p)
      const add = (q: Point): Point => [q[0] + neck[0], q[1] + neck[1]]
      const [x, y] = p
      // Which leg a point belongs to: the chest is in front of one, the belly between them, the tail behind the other.
      const chest = 300 - 60 * smooth(640, 700, y)
      if (x < 450) return add(mix(p, nearF(p), smooth(chest, chest + 22, x) * smooth(445, 415, x)))
      const edge = 668 + Math.max(0, y - 640) / 2
      const tail = mix(p, turn(p, [680, 550], [680, 550], wag), smooth(edge - 6, edge + 90, x) * smooth(540, 600, y))
      return add(mix(tail, nearH(p), smooth(505, 545, x) * smooth(edge + 6, edge - 6, x)))
    }),
  }
}
