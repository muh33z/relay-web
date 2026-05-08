'use client'
import { useState } from "react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"
import '../auth.css'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [step, setStep] = useState('email')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const { login } = useAuth()

    const handleSendOtp = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await api.auth.sendOtp(email)
            setStep('otp')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyOtp = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const session = await api.auth.verifyOtp(email, otp)
            login(session)
        } catch (err) {
            setError('Invalid code. Please try again')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>{step === 'email' ? 'Welcome to Relay' : 'Check your email'}</h1>
                <p>{step === 'email' ? 'Enter your email to get started.' : `We sent a code to ${email}`}</p>

                {error && <div className="error-badge">{error}</div>}

                {step === 'email' ? (
                    <form onSubmit={handleSendOtp}>
                        <input type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        <button type="submit" disabled={loading}>
                            {loading ? 'Sending...' : 'Continue with Email'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp}>
                        <input type="text" placeholder="00000000" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={8} required />
                        <button type="submit" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>

                        <button type="button" className="secondary" onClick={() => setStep('email')}>
                            Back
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}