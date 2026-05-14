'use client'
import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    const restoreSession = (data) => {
        localStorage.setItem('relay_token', data.access_token)
        setUser({ id: data.user_id, username: data.username })
    }

    const login = (data) => {
        restoreSession(data)
        router.push('/dashboard')
    }

    const logout = async () => {
        try { await api.auth.logout() } catch (e) {}
        localStorage.removeItem('relay_token')
        setUser(null)
        router.push('/')
    }

    useEffect(() => {
        async function checkSession() {
            try {
                const data = await api.auth.refresh()
                restoreSession(data)
            } catch (err) {
                console.log('No active session')
            } finally {
                setLoading(false)
            }
        }
        checkSession()

        const handleAuthError = () => logout()
        window.addEventListener('unauthorized', handleAuthError)
        return () => window.removeEventListener('unauthorized', handleAuthError)
    }, [])

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)