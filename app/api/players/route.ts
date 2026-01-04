import { NextRequest, NextResponse } from 'next/server'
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

export async function GET(req: NextRequest) {
  const res = await db.query('SELECT * FROM players')
  const players: Player[] = res.rows

  // Sztywne nazwy graczy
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

  return NextResponse.json(updatedPlayers)
}

export async function POST(req: NextRequest) {
  const { name } = await req.json()
  if (!name) return NextResponse.json({ ok: false, error: 'Brak nazwy gracza' }, { status: 400 })

  const res = await db.query(
    'INSERT INTO players (name) VALUES ($1) RETURNING *',
    [name]
  )

  const newPlayer = res.rows[0]

  return NextResponse.json({ ok: true, ...newPlayer })
}
