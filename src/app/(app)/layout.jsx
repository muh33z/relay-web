'use client'
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function ProtectedLayout({ children }) {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading && !user) {
            router.replace('/')
        }
    }, [user, loading, router])

    if (loading) return <div className="loading-screen">Relaying...</div>

    return user ? <>{children}</> : null
}