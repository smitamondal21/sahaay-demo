import { useRef } from 'react'

const colours = ['#ffe14d', '#5df2d6', '#ff9f43', '#ffffff', '#8fd3ff']

// Spread the confetti out, with a different colour and timing for each piece.
const confetti = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: colours[i % colours.length],
  animationDelay: `${-((i * 0.47) % 4)}s`,
  animationDuration: `${3 + (i % 4) * 0.6}s`,
}))

// The name in the top right corner. Selecting it opens a New Year message.
export default function Greeting() {
  const dialogRef = useRef(null)

  return (
    <>
      <button type="button" onClick={() => dialogRef.current.showModal()}>
        Smita
      </button>
      <dialog ref={dialogRef} className="party" aria-labelledby="greeting-title">
        <div aria-hidden="true">
          {confetti.map((style, i) => (
            <span key={i} className="confetti" style={style} />
          ))}
        </div>
        <p className="party-icons" aria-hidden="true">🎆 🎉 🎆</p>
        <h2 id="greeting-title">Happy New Year 2027</h2>
        <p>Wishing you a bright and joyful year, Smita!</p>
        <form method="dialog">
          <button type="submit">Let's celebrate!</button>
        </form>
      </dialog>
    </>
  )
}
