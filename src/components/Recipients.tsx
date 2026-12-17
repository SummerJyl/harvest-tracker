import { useState } from 'react'
import { supabase } from '../supabase'
import type { Recipient } from '../types'

interface Props {
  recipients: Recipient[]
  onChange: () => void
}

export default function Recipients({ recipients, onChange }: Props) {
  const [name, setName] = useState('')
  const [hours, setHours] = useState('')
  const [accepted, setAccepted] = useState('')
  const [error, setError] = useState('')

  async function add(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('recipients').insert({
      name: name.trim(),
      dropoff_hours: hours.trim() || null,
      accepted_items: accepted.trim() || null,
    })
    if (error) return setError(error.message)
    setName('')
    setHours('')
    setAccepted('')
    onChange()
  }

  async function remove(id: string) {
    setError('')
    const { error } = await supabase.from('recipients').delete().eq('id', id)
    if (error) {
      setError(
        error.code === '23503'
          ? 'This food bank has donations logged. Delete those donations first.'
          : error.message
      )
      return
    }
    onChange()
  }

  return (
    <section>
      <form className="card form row" onSubmit={add}>
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Drop-off hours<input value={hours} onChange={(e) => setHours(e.target.value)} placeholder="Tue–Thu 9–12" /></label>
        <label className="wide">
          Accepted items
          <input value={accepted} onChange={(e) => setAccepted(e.target.value)} placeholder="Fresh produce, no herbs" />
        </label>
        <button className="primary">Add food bank</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {recipients.length === 0 ? (
        <p className="empty">No food banks yet. Add the places you donate to.</p>
      ) : (
        <ul className="list">
          {recipients.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.name}</strong>
                {r.dropoff_hours && <div className="muted">Drop-off: {r.dropoff_hours}</div>}
                {r.accepted_items && <div className="muted">Accepts: {r.accepted_items}</div>}
              </div>
              <button className="link danger" onClick={() => remove(r.id)} aria-label={`Delete ${r.name}`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
