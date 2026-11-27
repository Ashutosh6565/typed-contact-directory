import { useState } from 'react'
import './App.css'

type Contact = { name: string; team: string }
const sample: Contact = { name: 'Mira Shah', team: 'Design' }

export default function App() {
  const [contact, setContact] = useState<Contact>(sample)

  return (
    <main>
      <h1>Typed Contact Directory</h1>
      <div className="workspace">
        <form onSubmit={event => event.preventDefault()}>
          <h2>Contact details</h2>
          <label htmlFor="name">Name</label>
          <input id="name" value={contact.name}
            onChange={event => setContact({ ...contact, name: event.target.value })} />
          <label htmlFor="team">Team</label>
          <input id="team" value={contact.team}
            onChange={event => setContact({ ...contact, team: event.target.value })} />
        </form>
        <section aria-label="Results">
          <h2>Results</h2>
          <h3>{contact.name.trim() || 'Unnamed contact'}</h3>
          <p>{contact.team.trim() || 'Team unassigned'}</p>
        </section>
      </div>
    </main>
  )
}
