'use client'

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { api } from "@/lib/api"
import './send.css'

export default function SendPage() {
    const searchParams = useSearchParams()
    const router = useRouter()

    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('Shared Link')
    const [devices, setDevices] = useState([])
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [showDevicePicker, setShowDevicePicker] = useState(false)
    const [status, setStatus] = useState({ type: '', message: '' })

    useEffect(() => {
        const sharedUrl = searchParams.get('url') || searchParams.get('text')
        const sharedTitle = searchParams.get('title')

        if (sharedUrl) {
            const urlRegex = /(https?:\/\/[^\s]+)/g
            const foundUrl = sharedUrl.match(urlRegex)

            setUrl(foundUrl ? foundUrl[0] : sharedUrl)
            if (sharedTitle) setTitle(sharedTitle)
        }

        const fetchDevices = async () => {
            try {
                const data = await api.devices.getAll()
                setDevices(data)
            } catch (err) {
                console.error('Error fetching devices', err)
                setStatus({ type: 'error', message: 'Failed to synchronize active nodes.' })
            } finally {
                setLoading(false)
            }
        }

        fetchDevices()
    }, [searchParams])

    const handleProceedToDevices = (e) => {
        e.preventDefault()
        if (!url) return
        setStatus({ type: '', message: '' })
        setShowDevicePicker(true)
    }

    const handleRelay = async (deviceId) => {
        setSending(true)
        setStatus({ type: '', message: '' })
        try {
            await api.links.send(url, title, [deviceId])
            setStatus({ type: 'success', message: 'Link dispatched successfully!' })

            setTimeout(() => {
                router.push('/dashboard')
            }, 1500)
        } catch (err) {
            setStatus({ type: 'error', message: err.message || 'Failed to dispatch stream.' })
            setSending(false)
        }
    }

    const getBrowserIcon = (browserName) => {
        if (!browserName) return '/icons/chrome.svg'
        const name = browserName.toLowerCase()
        if (name.includes('edge')) return '/icons/edge.svg'
        if (name.includes('chrome') || name.includes('chromium')) return '/icons/chrome.svg'
        return '/icons/chrome.svg'
    }

    const formatOS = (osName) => {
        if (!osName) return 'Unknown'
        if (osName.toLowerCase().includes('windows')) return 'Windows'
        return osName
    }

    if (loading) {
        return (
            <div className="send-page-loading">
                <div className="loading-spinner"></div>
                <p>Loading...</p>
            </div>
        )
    }

    return (
        <div className="send-page">
            <div className="send-card">
                <header className="send-header">
                    <h1>Relay - Link Sharing</h1>
                    <p className="send-subtitle">Seamlessly share links with your devices.</p>
                </header>

                {!showDevicePicker ? (
                    <form onSubmit={handleProceedToDevices} className="send-form">
                        <div className="form-group">
                            <label className="form-label">URL to Share</label>
                            <input
                                type="url"
                                required
                                placeholder="Paste or type your link here..."
                                value={url}
                                onChange={(e) => setUrl(e.target.value)} 
                                className="form-input"
                            />
                        </div>

                        <button type="submit" disabled={!url} className="action-btn-primary">Send Link</button>
                    </form>
                ) : (
                    <div className="target-section">
                        <div className="link-mini-preview">
                            <span className="preview-label">Selected URL</span>
                            <p className="preview-url">{url}</p>
                        </div>

                        <h2>Select Target Device</h2>

                        {status.message && (
                            <div className={`status-banner ${status.type}`}>
                                {status.message}
                            </div>
                        )}

                        <div className="target-list">
                            {devices.length === 0 ? (
                                <p className="empty-state">No devices found. Pair a browser extension first</p>
                            ) : (
                                devices.map((device) => (
                                    <button
                                        key={device.id}
                                        className="target-card"
                                        disabled={sending}
                                        onClick={() => handleRelay(device.id)}
                                    >
                                        <div className="target-card-content">
                                            <div className="target-icon-wrapper">
                                                <img src={getBrowserIcon(device.browser)} alt={device.browser} className="target-browser-icon" />
                                            </div>
                                            <div className="target-info">
                                                <span className="target-name">{device.nickname}</span>
                                                <span className="target-meta">{formatOS(device.os)}</span>
                                            </div>
                                        </div>
                                        <div className="send-arrow">
                                            {sending ? '...' : '→'}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>

                        <button
                            className="action-btn-secondary"
                            disabled={sending}
                            onClick={() => setShowDevicePicker(false)}
                        >
                            ← Back to Input
                        </button>
                    </div>
                )}

                <button className="cancel-link-btn" onClick={() => router.back()}>Cancel</button>
            </div>
        </div>
    )
}