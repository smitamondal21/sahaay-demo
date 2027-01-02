import { useEffect, useState } from 'react'
import { addRequest, loadRequests } from './supabase.js'

function explain(error) {
  console.error('Support requests:', error)
  // This code means the table has not been created in Supabase yet.
  if (error.code === 'PGRST205') return 'Support requests are not set up in Supabase yet.'
  return 'Something went wrong. Please try again in a moment.'
}

// A form for new requests, and a list of the logged-in person's own requests.
export default function Requests() {
  const [requests, setRequests] = useState(null) // null means still loading.
  const [subject, setSubject] = useState('')
  const [details, setDetails] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    loadRequests()
      .then(setRequests)
      .catch((problem) => {
        setRequests([])
        setError(explain(problem))
      })
  }, [])

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    if (subject.trim().length < 3 || details.trim().length < 3) {
      setError('Please write at least 3 characters in each box.')
      return
    }

    setBusy(true)
    try {
      const added = await addRequest(subject.trim(), details.trim())
      setRequests((current) => [added, ...(current ?? [])])
      setSubject('')
      setDetails('')
      setMessage('Your request was sent.')
    } catch (problem) {
      setError(explain(problem))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="requests" aria-labelledby="requests-title">
      <h2 id="requests-title">My support requests</h2>
      <p className="note">This is a demo, so please use made-up details.</p>

      <div className="requests-columns">
        <form onSubmit={submit}>
          <label htmlFor="subject">What do you need help with?</label>
          <input
            id="subject"
            required
            maxLength={100}
            autoComplete="off"
            placeholder="My order arrived damaged"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
          <label htmlFor="details">Tell us more</label>
          <textarea
            id="details"
            required
            rows={4}
            maxLength={1000}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
          <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send request'}</button>
          <p className="sent" role="status">{message}</p>
          <p className="error" role="alert">{error}</p>
        </form>

        <div>
          <h3>Your requests</h3>
          {requests === null && <p className="note">Loading...</p>}
          {requests?.length === 0 && <p className="note">You have no requests to show.</p>}
          <ul>
            {requests?.map((request) => (
              <li key={request.id}>
                <div className="request-top">
                  <strong>{request.subject}</strong>
                  <span className="request-status">{request.status}</span>
                </div>
                <p>{request.details}</p>
                <small>
                  {new Date(request.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
