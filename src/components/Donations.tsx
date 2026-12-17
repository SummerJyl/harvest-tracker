import { useState } from 'react'
import { supabase } from '../supabase'
import type { Donation, Harvest, Recipient } from '../types'

interface Props {
  harvests: Harvest[]
  recipients: Recipient[]
  donations: Donation[]
  onChange: () => void
}

export default function Donations({ harvests, recipients, donations, onChange }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const [harvestId, setHarvestId] = useState('')
  const [recipientId, setRecipientId] = useState('')
  const [date, setDate] = useState(today)
  const [weight, setWeight] = useState('')
  const [error, setError] = useState('')

  const harvestById = new Map(harvests.map((h) => [h.id, h]))
  const recipientById = new Map(recipients.map((r) => [r.id, r]))

  async function add(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('donations').insert({
      harvest_id: harvestId,
      recipient_id: recipientId,
      donated_on: date,
      weight_lbs: Number(weight),
    })
    if (error) return setError(error.message)
    setWeight('')
    onChange()
  }

  async function remove(id: string) {
    const { error } = await supabase.from('donations').delete().eq('id', id)
    if (error) return setError(error.message)
    onChange()
  }

  if (harvests.length === 0 || recipients.length === 0) {
    return <p className="empty">Add at least one harvest and one food bank before logging a donation.</p>
  }

  return (
    <section>
      <form className="card form row" onSubmit={add}>
        <label>
          Harvest
          <select value={harvestId} onChange={(e) => setHarvestId(e.target.value)} required>
            <option value="" disabled>Choose a harvest</option>
            {harvests.map((h) => (
              <option key={h.id} value={h.id}>{h.harvested_on} · {h.crop} · {Number(h.weight_lbs).toFixed(2)} lbs</option>
            ))}
          </select>
        </label>
        <label>
          Food bank
          <select value={recipientId} onChange={(e) => setRecipientId(e.target.value)} required>
            <option value="" disabled>Choose a food bank</option>
            {recipients.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </label>
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>
          Weight (lbs)
          <input type="number" step="0.01" min="0.01" value={weight} onChange={(e) => setWeight(e.target.value)} required />
        </label>
        <button className="primary">Log donation</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {donations.length === 0 ? (
        <p className="empty">No donations logged yet.</p>
      ) : (
        <ul className="list">
          {donations.map((d) => (
            <li key={d.id}>
              <div>
                <strong>{harvestById.get(d.harvest_id)?.crop ?? 'Unknown crop'}</strong>{' '}
                <span className="muted">to {recipientById.get(d.recipient_id)?.name ?? 'Unknown'}</span>
                <div className="muted">{d.donated_on}</div>
              </div>
              <div className="right">{Number(d.weight_lbs).toFixed(2)} lbs</div>
              <button className="link danger" onClick={() => remove(d.id)} aria-label="Delete donation">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
