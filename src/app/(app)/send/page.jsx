'use client'
import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { api } from "@/lib/api"
import './send.css'

export default function SendPage() {
    const searchParams = useSearchParams()
    const router = useRouter()

    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('')
    const [devices, setDevices] = useState([])
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)

    useEffect(() => {
        const sharedUrl = searchParams.get('url') || searchParams.get('text')
        const sharedTitle = searchParams.get('title') || 'Shared Link'

        if (sharedUrl) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUrl(sharedUrl)
            setTitle(sharedTitle)
        }

        const fetchDevices = async () => {
            try {
                const data = await api.devices.getAll()
                setDevices(data)
            } catch (err) {
                console.error('Error fetching devices', err)
            } finally {
                setLoading(false)
            }
        }

        fetchDevices()
    }, [searchParams])

    const handleRelay = async (deviceId) => {
        setSending(true)
        try {
            await api.links.send(url, title, [deviceId])
            alert('Relayed Successfully')
            router.push('/dashboard')
        } catch (err) {
            alert('Failed to relay: ' + err.message)
        } finally {
            setSending(false)
        }
    }

    if (loading) return <div className="p-10 text-center">Finding your devices...</div>

    return (
        <div className="send-page">
            <header className="send-header">
                <h1>Relay Link</h1>
                <div className="link-preview">
                    <p className="preview-title">{title}</p>
                    <p className="preview-url">{url || 'No link captured'}</p>
                </div>
            </header>

            <div className="target-list">
                <h2>Select Target Device</h2>
                {devices.length === 0 ? (
                    <p>No devices found. Pair a browser extension first</p>
                ) : (
                    devices.map((device) => (
                        <button
                            key={device.id}
                            className="target-card"
                            disabled={sending}
                            onClick={() => handleRelay(device.id)}
                        >
                            <div className="target-info">
                                <span className="target-name">{device.nickname}</span>
                                <span className="target-meta">{device.browser} • {device.os}</span>
                            </div>
                            <div className="send-arrow">→</div>
                        </button>
                    ))
                )}
            </div>

            <button className="cancel-btn" onClick={() => router.back()}>Cancel</button>
        </div>
    )
}