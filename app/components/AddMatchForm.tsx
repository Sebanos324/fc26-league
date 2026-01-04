'use client'

import { useState } from 'react'

type Props = {
  players: { id: number; name: string }[]
  onAddMatch: (
    player1: number,
    team1: string,
    player2: number,
    team2: string,
    goals1: number,
    goals2: number
  ) => void
}

export default function AddMatchForm({ players, onAddMatch }: Props) {
  const [player1, setPlayer1] = useState(0)
  const [player2, setPlayer2] = useState(0)
  const [team1, setTeam1] = useState('')
  const [team2, setTeam2] = useState('')
  const [goals1, setGoals1] = useState(0)
  const [goals2, setGoals2] = useState(0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (player1 && player2 && team1 && team2) {
      onAddMatch(player1, team1, player2, team2, goals1, goals2)
      setGoals1(0)
      setGoals2(0)
      setTeam1('')
      setTeam2('')
      setPlayer1(0)
      setPlayer2(0)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col bg-white/1 bg-gradient-to-b from-white/1 to-white/1 backdrop-blur-md rounded-lg p-4 shadow-md"
    >
      <div className="flex gap-2">
        <select
          onChange={e => setPlayer1(Number(e.target.value))}
          value={player1}
          className="p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-transparent text-black"
        >
          <option value={0}>Wybierz gracza 1</option>
          {players.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <input
          type="text"
          value={team1}
          onChange={e => setTeam1(e.target.value)}
          placeholder="Drużyna 1"
          className="p-2 w-32 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
        />

        <input
          type="number"
          min={0}
          value={goals1}
          onChange={e => setGoals1(Number(e.target.value))}
          placeholder="Gole 1"
          className="p-2 w-16 text-center rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
        />
      </div>

      <div className="flex gap-2">
        <select
          onChange={e => setPlayer2(Number(e.target.value))}
          value={player2}
          className="p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-transparent text-black"
        >
          <option value={0}>Wybierz gracza 2</option>
          {players.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <input
          type="text"
          value={team2}
          onChange={e => setTeam2(e.target.value)}
          placeholder="Drużyna 2"
          className="p-2 w-32 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
        />

        <input
          type="number"
          min={0}
          value={goals2}
          onChange={e => setGoals2(Number(e.target.value))}
          placeholder="Gole 2"
          className="p-2 w-16 text-center rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-400 transition"
        />
      </div>

      <button
        type="submit"
        className="bg-gradient-to-r from-green-500 to-teal-400 text-white p-2 rounded shadow hover:from-green-600 hover:to-teal-500 transition-colors"
      >
        Dodaj mecz
      </button>
    </form>
  )
}
