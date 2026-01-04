import { NextResponse } from 'next/server'
import db from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const authHeader = req.headers.get('authorization')
  const user = verifyToken(authHeader)
  if (!user) return NextResponse.json({ ok: false, error: 'Brak dostępu' }, { status: 403 })

  const id = Number(params.id)
  if (isNaN(id)) return NextResponse.json({ ok: false, error: 'Nieprawidłowe ID' }, { status: 400 })

  const matchRes = await db.query('SELECT * FROM matches WHERE id=$1', [id])
  const match = matchRes.rows[0]
  if (!match) return NextResponse.json({ ok: false, error: 'Mecz nie istnieje' }, { status: 404 })

  // Cofanie punktów graczy
  const p1Res = await db.query('SELECT * FROM players WHERE id=$1', [match.player1])
  const p2Res = await db.query('SELECT * FROM players WHERE id=$1', [match.player2])
  const p1 = p1Res.rows[0]
  const p2 = p2Res.rows[0]

  const revert = (p: any, gf: number, ga: number) => {
    let points=0, wins=0, draws=0, losses=0
    if (gf>ga){points=3; wins=1}
    else if(gf===ga){points=1; draws=1}
    else {losses=1}
    return {...p, points:p.points-points, goalsFor:p.goalsFor-gf, goalsAgainst:p.goalsAgainst-ga, wins:p.wins-wins, draws:p.draws-draws, losses:p.losses-losses}
  }

  const np1 = revert(p1, match.goals1, match.goals2)
  const np2 = revert(p2, match.goals2, match.goals1)

  await db.query(`
    UPDATE players SET points=$1, goalsFor=$2, goalsAgainst=$3, wins=$4, draws=$5, losses=$6 WHERE id=$7
  `, [np1.points, np1.goalsFor, np1.goalsAgainst, np1.wins, np1.draws, np1.losses, p1.id])

  await db.query(`
    UPDATE players SET points=$1, goalsFor=$2, goalsAgainst=$3, wins=$4, draws=$5, losses=$6 WHERE id=$7
  `, [np2.points, np2.goalsFor, np2.goalsAgainst, np2.wins, np2.draws, np2.losses, p2.id])

  await db.query('DELETE FROM matches WHERE id=$1', [id])

  return NextResponse.json({ ok: true })
}
