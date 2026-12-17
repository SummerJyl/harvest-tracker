import type { Donation, Harvest } from '../types'

interface Props {
  harvests: Harvest[]
  donations: Donation[]
}

export default function Dashboard({ harvests, donations }: Props) {
  const sum = (xs: { weight_lbs: number }[]) => xs.reduce((s, x) => s + Number(x.weight_lbs), 0)
  const grown = sum(harvests)
  const given = sum(donations)

  const byCrop = new Map<string, number>()
  for (const h of harvests) {
    const key = h.crop.trim().toLowerCase()
    byCrop.set(key, (byCrop.get(key) ?? 0) + Number(h.weight_lbs))
  }
  const rows = [...byCrop.entries()].sort((a, b) => b[1] - a[1])
  const max = rows[0]?.[1] ?? 1

  return (
    <section>
      <div className="totals">
        <div className="total donated">
          <span className="num">{given.toFixed(1)}</span>
          <span className="unit">lbs donated</span>
        </div>
        <div className="total">
          <span className="num">{grown.toFixed(1)}</span>
          <span className="unit">lbs harvested</span>
        </div>
      </div>

      <h2>By crop</h2>
      {rows.length === 0 ? (
        <p className="empty">Log a harvest to see your totals here.</p>
      ) : (
        <ul className="bars">
          {rows.map(([crop, lbs]) => (
            <li key={crop}>
              <span className="crop">{crop}</span>
              <span className="bar"><span style={{ width: `${(lbs / max) * 100}%` }} /></span>
              <span className="lbs">{lbs.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
