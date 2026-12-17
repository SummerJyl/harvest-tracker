import { useState } from 'react'
import { supabase } from '../supabase'
import type { Donation, Harvest } from '../types'

interface Props {
  harvests: Harvest[]
  donations: Donation[]
  onChange: () => void
}

export default function Harvests({ harvests, donations, onChange }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(today)
  const [crop, setCrop] = useState('')
  const [weight, setWeight] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  async function add(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('harvests').insert({
      harvested_on: date,
      crop: crop.trim(),
      weight_lbs: Number(weight),
      notes: notes.trim() || null,
    })
    if (error) return setError(error.message)
    setCrop('')
    setWeight('')
    setNotes('')
    onChange()
  }

  async function remove(id: string) {
    setError('')
    const { error } = await supabase.from('harvests').delete().eq('id', id)
    if (error) {
      setError(
        error.code === '23503'
          ? 'This harvest has donations logged. Delete those donations first.'
          : error.message
      )
      return
    }
    onChange()
  }

  const donatedFor = (id: string) =>
    donations.filter((d) => d.harvest_id === id).reduce((sum, d) => sum + Number(d.weight_lbs), 0)

  return (
    <section>
      <form className="card form row" onSubmit={add}>
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>Crop<input value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="Tomatoes" required /></label>
        <label>
          Weight (lbs)
          <input type="number" step="0.01" min="0.01" value={weight} onChange={(e) => setWeight(e.target.value)} required />
        </label>
        <label className="wide">Notes<input value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <button className="primary">Add harvest</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {harvests.length === 0 ? (
        <p className="empty">No harvests yet. Add your first one above.</p>
      ) : (
        <ul className="list">
          {harvests.map((h) => (
            <li key={h.id}>
              <div>
                <strong>{h.crop}</strong> <span className="muted">{h.harvested_on}</span>
                {h.notes && <div className="muted">{h.notes}</div>}
              </div>
              <div className="right">
                <div>{Number(h.weight_lbs).toFixed(2)} lbs</div>
                <div className="muted">{donatedFor(h.id).toFixed(2)} donated</div>
              </div>
              <button className="link danger" onClick={() => remove(h.id)} aria-label={`Delete ${h.crop} harvest`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
