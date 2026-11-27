import { useEffect, useState, type FormEvent } from 'react'
import './App.css'

type Contact = { name: string; team: string }
type SavedContact = Contact & { id: string }
const sample: Contact = { name: 'Mira Shah', team: 'Design' }
const prefix = 'typed-contact-directory:v1:contact:'

function readDirectory() {
  const contacts: SavedContact[] = []
  try {
    for (const id of Object.keys(localStorage)) {
      if (!id.startsWith(prefix)) continue
      try {
        const record = JSON.parse(localStorage.getItem(id) ?? 'null')
        if (typeof record?.name === 'string' && typeof record.team === 'string')
          contacts.push({ id, name: record.name, team: record.team })
      } catch { /* Preserve unreadable entries and continue loading the others. */ }
    }
    contacts.sort((a, b) => a.name.localeCompare(b.name) || a.team.localeCompare(b.team))
    return { contacts, available: true }
  } catch {
    return { contacts, available: false }
  }
}

export default function App() {
  const [contact, setContact] = useState<Contact>(sample)
  const [directory, setDirectory] = useState(readDirectory)
  const [message, setMessage] = useState('')

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(prefix)) setDirectory(readDirectory())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const record = { name: contact.name.trim(), team: contact.team.trim() }
    if (!record.name) { setMessage('Enter a name to save this contact.'); return }
    try {
      localStorage.setItem(prefix + crypto.randomUUID(), JSON.stringify(record))
    } catch {
      setMessage('Could not save. Check browser storage permissions or available space.')
      return
    }
    setDirectory(readDirectory())
    setMessage('Saved ' + record.name + '.')
    setContact({ name: '', team: '' })
  }

  return (
    <main>
      <h1>Typed Contact Directory</h1>
      <div className="workspace">
        <form onSubmit={save}>
          <h2>Contact details</h2>
          <label htmlFor="name">Name</label>
          <input id="name" required value={contact.name}
            onChange={event => {setMessage(''); setContact({ ...contact, name: event.target.value })}} />
          <label htmlFor="team">Team</label>
          <input id="team" value={contact.team}
            onChange={event => {setMessage(''); setContact({ ...contact, team: event.target.value })}} />
          <button>Save contact</button>
          <p role="status">{message}</p>
        </form>
        <section aria-label="Results">
          <h2>Live preview</h2>
          <h3>{contact.name.trim() || 'Unnamed contact'}</h3>
          <p>{contact.team.trim() || 'Team unassigned'}</p>
        </section>
      </div>
      <section className="directory" aria-label="Saved contacts">
        <h2>Saved contacts</h2>
        <p>Stored in this browser on this device.</p>
        {!directory.available ? <p>Browser storage is unavailable.</p> :
          directory.contacts.length ? <ul>{directory.contacts.map(person =>
            <li key={person.id}><strong>{person.name}</strong><span>{person.team || 'Team unassigned'}</span></li>
          )}</ul> : <p>Your saved contacts will appear here.</p>}
      </section>
    </main>
  )
}
