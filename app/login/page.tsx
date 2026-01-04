'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async () => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const data = await res.json()

    if (!data.ok) {
      setError(data.error)
      return
    }

    sessionStorage.setItem('token', data.token)
    router.push('/') // po zalogowaniu przechodzimy na chronioną stronę
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="p-4 max-w-md w-full bg-white rounded shadow">
        <h1 className="text-2xl mb-4">🔐 Zaloguj się</h1>
        {error && <p className="text-red-500">{error}</p>}

        <input
          placeholder="Login"
          className="block mb-2 w-full p-2 border rounded"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Hasło"
          className="block mb-2 w-full p-2 border rounded"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="bg-blue-600 text-white px-3 py-2 rounded w-full"
        >
          Zaloguj
        </button>
      </div>
    </div>
  )
}
