'use client'
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import './PairingModal.css'

export default function PairingModal({ isOpen, onClose }) {
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(false)
    const [timeLeft, setTimeLeft] = useState(300)

    const generateNewCode = async () => {
        setLoading(true)
        try {
            const data = await api.pairing.generate()
            setCode(data.code)
            setTimeLeft(300)
        } catch (err) {
            console.error("Failed to generate code", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (isOpen) {
            generateNewCode()
        }
    }, [isOpen])

    useEffect(() => {
        if (!isOpen || timeLeft <= 0) return

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1)
        }, 1000)

        return () => clearInterval(timer)
    }, [isOpen, timeLeft])

    if (!isOpen) return null

    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-x" onClick={onClose}>&times;</button>

                <h2>Pair New Device</h2>
                <p>Open the Relay extension on your computer and enter this code:</p>

                <div className="code-display">
                    {loading ? "..." : code.split('').map((char, i) => (
                        <span key={i} className="code-digit">{char}</span>
                    ))}
                </div>

                <div className="timer-container">
                    <p>Code expires in: <strong>{minutes}:{seconds.toString().padStart(2, '0')}</strong></p>
                    {timeLeft <= 0 && (
                        <button onClick={generateNewCode} className="refresh-btn">
                            Generate New Code
                        </button>
                    )}
                </div>

                <div className="instructions">
                    <small>Make sure you have the Relay extension installed in Chrome.</small>
                </div>
            </div>
        </div>
    )
}