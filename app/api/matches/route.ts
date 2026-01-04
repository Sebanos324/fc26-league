import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET() {
  const res = await db.query('SELECT * FROM matches ORDER BY date DESC')
  return NextResponse.json(res.rows)
}

export async function POST(req: Request) {
  const m: {
    player1: number
    player2: number
    team1: string
    team2: string
    goals1: number
    goals2: number
  } = await req.json()

  const date = new Date().toISOString()

  await db.query(`
    INSERT INTO matches (player1, player2, team1, team2, goals1, goals2, date)
    VALUES ($1,$2,$3,$4,$5,$6,$7)
  `, [m.player1, m.player2, m.team1, m.team2, m.goals1, m.goals2, date])

  return NextResponse.json({ ok: true })
}
