'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ClientAuthWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [tokenChecked, setTokenChecked] = useState(false)

  useEffect(() => {
    const token = sessionStorage.getItem('token')
    if (!token) {
      router.push('/login')
    } else {
      setTokenChecked(true)
    }
  }, [router])

  const handleLogout = () => {
    sessionStorage.removeItem('token')
    router.push('/login')
  }

  if (!tokenChecked) return null

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-100 p-4 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold">⚽ Liga FC26</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
        >
          Wyloguj
        </button>
      </header>
      <main className="flex-1 p-4">{children}</main>
    </div>
  )
}
