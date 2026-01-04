import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST() {
  try {
    await db.query('DELETE FROM matches')
    await db.query(`
      UPDATE players
      SET points=0, goalsFor=0, goalsAgainst=0, wins=0, draws=0, losses=0
    `)
    return NextResponse.json({ ok: true, message: 'Liga wyczyszczona' })
  } catch {
    return NextResponse.json({ ok: false, error: 'Błąd podczas resetu ligi' }, { status: 500 })
  }
}
