'use client'

import { useState, useEffect } from 'react'
import AddMatchForm from './components/AddMatchForm'

type Player = {
  id: number
  name: string
  points: number
  goalsFor: number
  goalsAgainst: number
  wins: number
  draws: number
  losses: number
}

type Match = {
  id: number
  player1: number
  player2: number
  team1: string
  team2: string
  goals1: number
  goals2: number
  date: string
}

// Fetch z tokenem i sprawdzaniem dostępu
async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = sessionStorage.getItem('token')
  if (!token) {
    window.location.href = '/login'
    return
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (res.status === 401 || res.status === 403) {
    sessionStorage.removeItem('token')
    window.location.href = '/login'
    return
  }

  return res.json()
}

export default function HomePage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Pobierz dane z API
  const loadData = async () => {
    const [fetchedPlayers, fetchedMatches] = await Promise.all([
      fetchWithAuth('/api/players'),
      fetchWithAuth('/api/matches'),
    ])
    if (!fetchedPlayers || !fetchedMatches) return
    setPlayers(fetchedPlayers)
    setMatches(fetchedMatches)
  }

  useEffect(() => {
    loadData()
  }, [])

  // Dodaj nowy mecz
  const handleAddMatch = async (
    player1: number,
    team1: string,
    player2: number,
    team2: string,
    goals1: number,
    goals2: number
  ) => {
    await fetchWithAuth('/api/matches', {
      method: 'POST',
      body: JSON.stringify({ player1, team1, player2, team2, goals1, goals2 }),
    })
    loadData()
  }

  // Usuń mecz
  const handleDeleteMatch = async (id: number) => {
    await fetchWithAuth(`/api/matches/${id}`, { method: 'DELETE' })
    loadData()
  }

  // Wyloguj
  const handleLogout = () => {
    sessionStorage.removeItem('token')
    window.location.href = '/login'
  }

  // Filtr meczów po zakresie dat
  const filteredMatches = matches.filter(m => {
    const matchDate = new Date(m.date).getTime()
    const start = startDate ? new Date(startDate).getTime() : -Infinity
    const end = endDate ? new Date(endDate).getTime() : Infinity
    return matchDate >= start && matchDate <= end
  })

  // Przeliczanie tabeli punktowej na podstawie przefiltrowanych meczów
  const computeTable = () => {
    const table = players.map(p => ({
      ...p,
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      wins: 0,
      draws: 0,
      losses: 0,
    }))

    filteredMatches.forEach(m => {
      const p1 = table.find(p => p.id === m.player1)
      const p2 = table.find(p => p.id === m.player2)
      if (!p1 || !p2) return

      p1.goalsFor += m.goals1
      p1.goalsAgainst += m.goals2
      p2.goalsFor += m.goals2
      p2.goalsAgainst += m.goals1

      if (m.goals1 > m.goals2) { p1.wins++; p1.points += 3; p2.losses++ }
      else if (m.goals1 < m.goals2) { p2.wins++; p2.points += 3; p1.losses++ }
      else { p1.draws++; p1.points++; p2.draws++; p2.points++ }
    })

    return table.sort(
      (a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst)
    )
  }

  const table = computeTable()

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-blue-900 to-red-900 text-white p-4 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-6">

        {/* Nagłówek z wylogowaniem */}
        <header className="flex justify-between items-center mb-4 w-full">
          <h1 className="text-3xl font-bold">⚽ Liga FC26</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Wyloguj
          </button>
        </header>

        {/* Formularz dodawania meczu */}
        <div className="bg-white/10 bg-gradient-to-b from-white/5 to-white/20 backdrop-blur-md rounded-lg p-4 shadow-md">
          <AddMatchForm players={players} onAddMatch={handleAddMatch} />
        </div>

        {/* Filtr dat */}
        <div className="flex gap-2 justify-center items-center">
          <label>Od:</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-1 rounded text-black"/>
          <label>Do:</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-1 rounded text-black"/>
          <button onClick={() => { setStartDate(''); setEndDate('') }} className="bg-gray-700 px-2 py-1 rounded">Wyczyść</button>
        </div>

        {/* Tabela punktacji */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 shadow-md overflow-x-auto">
          <h2 className="text-2xl mb-2 text-center">Tabela</h2>
          <table className="w-full border-collapse border border-white/30">
            <thead>
              <tr className="bg-white/20">
                <th className="border px-2">#</th>
                <th className="border px-2">Gracz</th>
                <th className="border px-2">Punkty</th>
                <th className="border px-2">W</th>
                <th className="border px-2">D</th>
                <th className="border px-2">L</th>
                <th className="border px-2">GF</th>
                <th className="border px-2">GA</th>
              </tr>
            </thead>
            <tbody>
              {table.map((p, i) => (
                <tr key={p.id} className="hover:bg-white/10">
                  <td className="border px-2">{i + 1}</td>
                  <td className="border px-2">{p.name}</td>
                  <td className="border px-2">{p.points}</td>
                  <td className="border px-2">{p.wins}</td>
                  <td className="border px-2">{p.draws}</td>
                  <td className="border px-2">{p.losses}</td>
                  <td className="border px-2">{p.goalsFor}</td>
                  <td className="border px-2">{p.goalsAgainst}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Historia meczów filtrowana */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 shadow-md overflow-x-auto">
          <h2 className="text-2xl mb-2 text-center">Historia meczów</h2>
          <table className="w-full border-collapse border border-white/30">
            <thead>
              <tr className="bg-white/20">
                <th className="border px-2">Data</th>
                <th className="border px-2">Gracz 1</th>
                <th className="border px-2">Team 1</th>
                <th className="border px-2">Gole</th>
                <th className="border px-2">Gole</th>
                <th className="border px-2">Team 2</th>
                <th className="border px-2">Gracz 2</th>
                <th className="border px-2">Usuń</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatches.map(m => {
                const p1 = players.find(p => p.id === m.player1)
                const p2 = players.find(p => p.id === m.player2)
                return (
                  <tr key={m.id} className="hover:bg-white/10">
                    <td className="border px-2">{new Date(m.date).toLocaleString()}</td>
                    <td className="border px-2">{p1?.name}</td>
                    <td className="border px-2">{m.team1}</td>
                    <td className="border px-2">{m.goals1}</td>
                    <td className="border px-2">{m.goals2}</td>
                    <td className="border px-2">{m.team2}</td>
                    <td className="border px-2">{p2?.name}</td>
                    <td className="border px-2">
                      <button
                        onClick={() => handleDeleteMatch(m.id)}
                        className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                      >
                        Usuń
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
