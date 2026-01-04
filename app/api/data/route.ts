import { NextResponse } from 'next/server'
import db from '@/lib/db'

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

export async function GET() {
  try {
    // Pobierz wszystkich graczy
    const playersRes = await db.query('SELECT * FROM players')
    const players: Player[] = playersRes.rows

    // Pobierz wszystkie mecze
    const matchesRes = await db.query('SELECT * FROM matches ORDER BY date DESC')
    const matches: Match[] = matchesRes.rows

    // Możesz od razu zaktualizować nazwy graczy
    const namesMap: Record<number, string> = {
      1: 'Damian',
      2: 'Mati',
      3: 'Oskar',
      4: 'Mariusz',
    }

    const updatedPlayers = players.map(p => ({
      ...p,
      name: namesMap[p.id] || p.name,
    }))

    return NextResponse.json({
      players: updatedPlayers,
      matches,
    })
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Błąd pobierania danych' }, { status: 500 })
  }
}
