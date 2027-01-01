import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

// The message list and input box, used by the main chat and the small chats.
function Conversation({ messages, onSend }) {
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
    <>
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
          placeholder="Type your question"
          aria-label="Your message"
          autoComplete="off"
          maxLength={300}
        />
        <button type="submit">Send</button>
      </form>
    </>
  )
}

// A question and its reply, ready to add to a chat.
function exchange(text, faqs) {
  return [
    { from: 'customer', text },
    { from: 'support', text: findReply(text, faqs) },
  ]
}

// The small chat that opens beside one question.
function MiniChat({ question, faqs, onClose }) {
  const [messages, setMessages] = useState(() => exchange(question, faqs))
  const [side, setSide] = useState('below')
  const boxRef = useRef(null)
  const closeRef = useRef(null)

  // Open to the right of the card, or the left, or below if neither side has room.
  useLayoutEffect(() => {
    function chooseSide() {
      const card = boxRef.current.parentElement.getBoundingClientRect()
      const space = 340 // The width of the small chat plus a gap, in pixels.
      const pageWidth = document.documentElement.clientWidth
      if (card.right + space <= pageWidth) setSide('right')
      else if (card.left >= space) setSide('left')
      else setSide('below')
    }
    chooseSide()
    window.addEventListener('resize', chooseSide)
    return () => window.removeEventListener('resize', chooseSide)
  }, [])

  useEffect(() => {
    closeRef.current.focus({ preventScroll: true })
    boxRef.current.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <section
      className={`mini-chat ${side}`}
      ref={boxRef}
      aria-label={`Chat about: ${question}`}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <div className="mini-title">
        <strong>Chat</strong>
        <button type="button" ref={closeRef} onClick={onClose}>Close</button>
      </div>
      <Conversation
        messages={messages}
        onSend={(text) => setMessages((current) => [...current, ...exchange(text, faqs)])}
      />
    </section>
  )
}

function FaqCard({ faq, faqs, isOpen, onToggle }) {
  const buttonRef = useRef(null)

  function close() {
    onToggle()
    buttonRef.current.focus()
  }

  return (
    <article className="card">
      <h3>{faq.question}</h3>
      <p>{faq.answer}</p>
      <button
        type="button"
        className="ask"
        ref={buttonRef}
        aria-label={`Ask in chat: ${faq.question}`}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        Ask in chat
      </button>
      {isOpen && <MiniChat question={faq.question} faqs={faqs} onClose={close} />}
    </article>
  )
}

function Faqs({ faqs, status }) {
  const [openCard, setOpenCard] = useState(null) // Only one small chat is open at a time.

  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title">Common questions</h2>
      <p className="note" role="status">{status}</p>
      <div className="cards">
        {faqs.map((faq) => {
          const id = faq.id ?? faq.question
          const isOpen = openCard === id
          return (
            <FaqCard
              key={id}
              faq={faq}
              faqs={faqs}
              isOpen={isOpen}
              onToggle={() => setOpenCard(isOpen ? null : id)}
            />
          )
        })}
      </div>
    </section>
  )
}

function Chat({ faqs }) {
  const [messages, setMessages] = useState(startingMessages)

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h2 id="chat-title">Chat with us</h2>
      <p className="note">Replies are prewritten. Please don't enter personal details.</p>
      <Conversation
        messages={messages}
        onSend={(text) => setMessages((current) => [...current, ...exchange(text, faqs)])}
      />
    </section>
  )
}

function HelpWidget() {
  return (
    <details className="help">
      <summary>Need help?</summary>
      <ol>
        <li>Find a question you like under "Common questions".</li>
        <li>Select "Ask in chat" on its card. A small chat opens with the reply.</li>
        <li>Type another question there, or select "Close" when you are done.</li>
      </ol>
    </details>
  )
}

function Home() {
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
    <>
      <main>
        <section className="welcome">
          <h1>I am your personal assistant - Please share your query</h1>
          <p>
            Sahaay is a pretend customer support desk. Browse the common questions or send a
            message in the chat.
          </p>
        </section>

        <Faqs faqs={faqs} status={status} />
        <Chat faqs={faqs} />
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
