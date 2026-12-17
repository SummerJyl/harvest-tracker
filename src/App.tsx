import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { Donation, Harvest, Recipient } from './types'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import Harvests from './components/Harvests'
import Recipients from './components/Recipients'
import Donations from './components/Donations'

type Tab = 'dashboard' | 'harvests' | 'donations' | 'recipients'

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Totals' },
  { id: 'harvests', label: 'Harvests' },
  { id: 'donations', label: 'Donations' },
  { id: 'recipients', label: 'Food banks' },
]

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<Tab>('dashboard')
  const [harvests, setHarvests] = useState<Harvest[]>([])
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const reload = useCallback(async () => {
    const [h, r, d] = await Promise.all([
      supabase.from('harvests').select('*').order('harvested_on', { ascending: false }),
      supabase.from('recipients').select('*').order('name'),
      supabase.from('donations').select('*').order('donated_on', { ascending: false }),
    ])
    const err = h.error || r.error || d.error
    setLoadError(err ? err.message : '')
    setHarvests((h.data as Harvest[]) ?? [])
    setRecipients((r.data as Recipient[]) ?? [])
    setDonations((d.data as Donation[]) ?? [])
  }, [])

  useEffect(() => {
    if (session) reload()
  }, [session, reload])

  if (!ready) return null
  if (!session) return <Auth />

  return (
    <div className="shell">
      <header className="top">
        <h1>Harvest Tracker</h1>
        <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>

      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? 'tab active' : 'tab'}
            aria-current={t.id === tab ? 'page' : undefined}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {loadError && <p className="error" role="alert">Couldn’t load data: {loadError}</p>}

      <main>
        {tab === 'dashboard' && <Dashboard harvests={harvests} donations={donations} />}
        {tab === 'harvests' && <Harvests harvests={harvests} donations={donations} onChange={reload} />}
        {tab === 'donations' && (
          <Donations harvests={harvests} recipients={recipients} donations={donations} onChange={reload} />
        )}
        {tab === 'recipients' && <Recipients recipients={recipients} onChange={reload} />}
      </main>
    </div>
  )
}
