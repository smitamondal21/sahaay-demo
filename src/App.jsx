import { useEffect, useRef, useState } from 'react'
import {
  defaultReply,
  faqs as builtInFaqs,
  orderUpdate,
  replies,
  startingMessages,
} from './demoData.js'
import Greeting from './Greeting.jsx'
import Login from './Login.jsx'
import { loadFaqs, supabase } from './supabase.js'

// Picks a prewritten reply. There is no AI here, only text matching.
function findReply(message, faqs) {
  const text = message.toLowerCase()
  if (text.includes('where is my order')) return orderUpdate

  const faq = faqs.find((item) => item.question.toLowerCase() === text)
  if (faq) return faq.answer

  const match = replies.find((reply) => reply.words.some((word) => text.includes(word)))
  return match ? match.text : defaultReply
}

function Faqs({ faqs, status, onAsk }) {
  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title">Common questions</h2>
      <p className="note" role="status">{status}</p>
      <div className="cards">
        {faqs.map((faq) => (
          <article className="card" key={faq.id ?? faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
            <button
              type="button"
              className="ask"
              aria-label={`Ask in chat: ${faq.question}`}
              onClick={() => onAsk(faq.question)}
            >
              Ask in chat
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

function Chat({ messages, onSend, chatRef }) {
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
    onSend(text)
    setDraft('')
  }

  return (
    <section className="chat" aria-labelledby="chat-title" ref={chatRef}>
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

function HelpWidget() {
  return (
    <details className="help">
      <summary>Need help?</summary>
      <ol>
        <li>Find a question you like under "Common questions".</li>
        <li>Select "Ask in chat" on its card. Sahaay sends it for you.</li>
        <li>Read the reply in the chat, or type your own question there.</li>
      </ol>
    </details>
  )
}

function Home() {
  const [faqs, setFaqs] = useState(supabase ? [] : builtInFaqs)
  const [status, setStatus] = useState(
    supabase ? 'Loading from Supabase...' : 'Built-in FAQs: Supabase is not connected yet.',
  )
  const [messages, setMessages] = useState(startingMessages)
  const chatRef = useRef(null)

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

  function send(text) {
    setMessages((current) => [
      ...current,
      { from: 'customer', text },
      { from: 'support', text: findReply(text, faqs) },
    ])
  }

  function askInChat(question) {
    send(question)
    chatRef.current.scrollIntoView({ block: 'center' })
  }

  return (
    <>
      <main>
        <section className="welcome">
          <h1>I am your personal assistant - Please share your query</h1>
          <p>
            Sahaay is a pretend customer support desk. Browse the common questions or send a
            message in the chat.
          </p>
        </section>

        <Faqs faqs={faqs} status={status} onAsk={askInChat} />
        <Chat messages={messages} onSend={send} chatRef={chatRef} />
      </main>
      <HelpWidget />
    </>
  )
}

export default function App() {
  const [page, setPage] = useState(window.location.hash)
  const [user, setUser] = useState(null)

  // The login page lives at #login, so the browser's Back button works.
  useEffect(() => {
    const update = () => setPage(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  // Supabase tells us when someone logs in or out.
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const showLogin = page === '#login' && !user

  return (
    <>
      <header>
        <a className="logo" href="#home">Sahaay</a>
        <div className="header-right">
          <span className="demo-label">Demo data</span>
          {user ? (
            <button type="button" className="plain" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
              Log out
            </button>
          ) : (
            <a className="plain" href="#login">Log in</a>
          )}
          <Greeting />
        </div>
      </header>

      {user && <p className="signed-in">Logged in as {user.email}</p>}

      {showLogin ? <Login onDone={() => { window.location.hash = '#home' }} /> : <Home />}

      <footer>Classroom demo. The company, orders and answers are fictional.</footer>
    </>
  )
}
