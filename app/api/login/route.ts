import { NextResponse } from 'next/server'
import db from '@/lib/db'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

const SECRET = process.env.APP_PASSWORD || 'super-secret'

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json()
    if (!username || !password)
      return NextResponse.json({ ok: false, error: 'Brak loginu lub hasła' }, { status: 400 })

    const res = await db.query('SELECT * FROM users WHERE username=$1', [username])
    const user = res.rows[0]
    if (!user) return NextResponse.json({ ok: false, error: 'Nieprawidłowy login lub hasło' }, { status: 401 })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return NextResponse.json({ ok: false, error: 'Nieprawidłowy login lub hasło' }, { status: 401 })

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '1h' })
    return NextResponse.json({ ok: true, token })
  } catch {
    return NextResponse.json({ ok: false, error: 'Błąd serwera' }, { status: 500 })
  }
}
