import { useEffect, useRef, useState } from 'react'
import { defaultReply, faqs as builtInFaqs, replies, startingMessages } from './demoData.js'
import { loadFaqs, supabase } from './supabase.js'

// Picks a prewritten reply. There is no AI here, only word matching.
function findReply(message) {
  const text = message.toLowerCase()
  const match = replies.find((reply) => reply.words.some((word) => text.includes(word)))
  return match ? match.text : defaultReply
}

function Chat() {
  const [messages, setMessages] = useState(startingMessages)
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  function sendMessage(event) {
    event.preventDefault() // Stops the browser from reloading the page.
    const text = draft.trim()
    if (!text) return

    setMessages([
      ...messages,
      { from: 'customer', text },
      { from: 'support', text: findReply(text) },
    ])
    setDraft('')
  }

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h2 id="chat-title">Chat with us</h2>
      <p className="note">Replies are prewritten. Please don't enter personal details.</p>

      <div className="messages" ref={listRef} role="log" aria-label="Chat messages" tabIndex={0}>
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.from}`}>
            <span className="sender">{message.from === 'support' ? 'Sahaay' : 'You'}</span>
            <p>{message.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Try: Where is my order?"
          aria-label="Your message"
          autoComplete="off"
          maxLength={300}
        />
        <button type="submit">Send</button>
      </form>
    </section>
  )
}

function Faqs() {
  const [faqs, setFaqs] = useState(supabase ? [] : builtInFaqs)
  const [status, setStatus] = useState(
    supabase ? 'Loading from Supabase...' : 'Built-in FAQs: Supabase is not connected yet.',
  )

  useEffect(() => {
    if (!supabase) return

    loadFaqs()
      .then((rows) => {
        setFaqs(rows)
        setStatus(rows.length ? 'Loaded from Supabase.' : 'Supabase has no published FAQs yet.')
      })
      .catch((error) => {
        console.error('Could not load FAQs:', error)
        setFaqs(builtInFaqs)
        setStatus('Built-in FAQs: could not load from Supabase.')
      })
  }, [])

  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title">Common questions</h2>
      <p className="note" role="status">{status}</p>
      <div className="cards">
        {faqs.map((faq) => (
          <article className="card" key={faq.id ?? faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

// The name in the top right corner. Selecting it opens a New Year message.
function Greeting() {
  const dialogRef = useRef(null)

  return (
    <>
      <button type="button" className="name" onClick={() => dialogRef.current.showModal()}>
        Smita
      </button>
      <dialog ref={dialogRef} aria-labelledby="greeting-title">
        <h2 id="greeting-title">Happy New Year 2027</h2>
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
      </dialog>
    </>
  )
}

export default function App() {
  return (
    <>
      <header>
        <span className="logo">Sahaay</span>
        <div className="header-right">
          <span className="demo-label">Demo data</span>
          <Greeting />
        </div>
      </header>

      <main>
        <section className="welcome">
          <h1>I am your personal assistant - Please share your query</h1>
          <p>
            Sahaay is a pretend customer support desk. Browse the common questions or send a
            message in the chat.
          </p>
        </section>

        <Faqs />

        <Chat />
      </main>

      <footer>Classroom demo. The company, orders and answers are fictional.</footer>
    </>
  )
}
