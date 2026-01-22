'use client'

import { useState } from 'react'

interface Note {
  string: number // 1-6 (1 = high E, 6 = low E)
  fret: number
}

const STRING_LABELS = ['e', 'B', 'G', 'D', 'A', 'E']
const STRING_SPACING = 24
const LEFT_MARGIN = 30
const NOTE_WIDTH = 40

// Guitar string open frequencies (standard tuning)
const STRING_FREQUENCIES = [
  329.63, // E4 (high e)
  246.94, // B3
  196.00, // G3
  146.83, // D3
  110.00, // A2
  82.41,  // E2 (low E)
]

// Calculate frequency for a fret: freq * 2^(fret/12)
const getNoteFrequency = (stringNum: number, fret: number): number => {
  const openFreq = STRING_FREQUENCIES[stringNum - 1]
  return openFreq * Math.pow(2, fret / 12)
}

export default function TabEditor() {
  const [notes, setNotes] = useState<Note[]>([{ string: 1, fret: 5 }, { string: 2, fret: 7 }])
  const [isPlaying, setIsPlaying] = useState(false)

  const svgWidth = Math.max(600, LEFT_MARGIN + notes.length * NOTE_WIDTH + 100)
  const svgHeight = STRING_SPACING * 7

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Determine which string was clicked (1-6)
    const stringIndex = Math.round((y - STRING_SPACING) / STRING_SPACING)
    if (stringIndex < 0 || stringIndex > 5) return

    const string = stringIndex + 1

    // Determine position in sequence based on x
    const noteIndex = Math.floor((x - LEFT_MARGIN) / NOTE_WIDTH)
    const insertIndex = Math.max(0, Math.min(noteIndex, notes.length))

    const fretInput = prompt(`Enter fret number for string ${string} (${STRING_LABELS[stringIndex]}):`)
    if (fretInput === null) return

    const fret = parseInt(fretInput, 10)
    if (isNaN(fret) || fret < 0 || fret > 24) {
      alert('Please enter a valid fret number (0-24)')
      return
    }

    const newNote: Note = { string, fret }
    const newNotes = [...notes]
    newNotes.splice(insertIndex, 0, newNote)
    setNotes(newNotes)
  }

  const handleClear = () => {
    setNotes([])
    setIsPlaying(false)
  }

  const handlePlay = () => {
    if (notes.length === 0) {
      alert('Add some notes first!')
      return
    }

    setIsPlaying(true)

    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const noteDuration = 0.4 // seconds per note
    const tempo = 120 // BPM
    const beatDuration = 60 / tempo

    notes.forEach((note, index) => {
      const startTime = audioContext.currentTime + index * beatDuration
      const frequency = getNoteFrequency(note.string, note.fret)

      // Create oscillator for each note
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      // Use triangle wave for guitar-like tone
      oscillator.type = 'triangle'
      oscillator.frequency.value = frequency

      // Envelope: quick attack, gradual decay
      gainNode.gain.setValueAtTime(0, startTime)
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + noteDuration)

      oscillator.start(startTime)
      oscillator.stop(startTime + noteDuration)
    })

    // Set playing to false after all notes finish
    const totalDuration = notes.length * beatDuration * 1000
    setTimeout(() => {
      setIsPlaying(false)
    }, totalDuration)
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <div className="mb-4 flex gap-4">
        <button
          onClick={handlePlay}
          disabled={isPlaying || notes.length === 0}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isPlaying ? 'Playing...' : 'Play'}
        </button>
        <button
          onClick={handleClear}
          className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          Clear
        </button>
        <span className="text-muted-foreground self-center">
          {notes.length} note{notes.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="border border-border rounded-lg p-4 bg-card overflow-x-auto">
        <svg
          width={svgWidth}
          height={svgHeight}
          onClick={handleClick}
          className="cursor-crosshair"
        >
          {/* String labels */}
          {STRING_LABELS.map((label, i) => (
            <text
              key={`label-${i}`}
              x={12}
              y={STRING_SPACING * (i + 1) + 5}
              className="fill-muted-foreground text-sm font-mono"
            >
              {label}
            </text>
          ))}

          {/* String lines */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line
              key={`string-${i}`}
              x1={LEFT_MARGIN}
              y1={STRING_SPACING * (i + 1)}
              x2={svgWidth - 20}
              y2={STRING_SPACING * (i + 1)}
              stroke="currentColor"
              strokeOpacity={0.3}
              strokeWidth={1}
            />
          ))}

          {/* Notes */}
          {notes.map((note, i) => {
            const x = LEFT_MARGIN + i * NOTE_WIDTH + NOTE_WIDTH / 2
            const y = STRING_SPACING * note.string
            return (
              <g key={i}>
                {/* Background to cover the line */}
                <rect
                  x={x - 10}
                  y={y - 10}
                  width={20}
                  height={20}
                  className="fill-card"
                />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  className="fill-foreground text-sm font-mono font-bold"
                >
                  {note.fret}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        Click on a string to add a fret number. Notes are added left-to-right.
      </div>
    </div>
  )
}
