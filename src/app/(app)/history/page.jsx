'use client'
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import './history.css'

export default function HistoryPage() {
    const [history, setHistory] = useState([])
    const [devices, setDevices] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [historyData, devicesData] = await Promise.all([
                    api.links.getHistory(),
                    api.devices.getAll()
                ])

                setHistory(historyData)
                setDevices(devicesData)
            } catch (err) {
                setError('Failed to load your relay history')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const getDeviceNickname = (targetId) => {
        if (!targetId) return 'Unknown Device'
        const match = devices.find(d => d.id === targetId)
        return match ? match.nickname : `Device (${targetId.slice(0, 6)})`
    }

    const formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric', year: 'numeric' }
        return new Date(dateString).toLocaleDateString(undefined, options)
    }

    const getDomain = (url) => {
        try {
            return new URL(url).hostname
        } catch (err) {
            return url
        }
    }

    if (loading) return <div className="history-loader">Retrieving your timeline...</div>

    return (
        <div className="history-container">
            <header className="history-header">
                <h1>Relay Log</h1>
                <p>A timeline of your shared experiences across devices.</p>
            </header>

            {error && <p className="error-message">{error}</p>}

            <div className="timeline">
                {history.length > 0 ? (
                    history.map((item) => (
                        <div key={item.id} className="timeline-item">
                            <div className="timeline-meta">
                                <span className="timestamp">
                                    {new Date(item.created_at).toLocaleDateString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className="date-badge">{formatDate(item.created_at)}</span>
                            </div>

                            <div className="timeline-card">
                                <div className="card-body">
                                    <span className={`status-pill ${item.status}`}>
                                        {item.status}
                                    </span>
                                    <h3>{item.title || 'Untitled Link'}</h3>
                                    <a href={item.url} target="_blank" rel="noreferrer" className="truncated-url">
                                        {getDomain(item.url)}
                                    </a>
                                </div>
                                <div className="card-footer">
                                    <span className="device-tag">
                                        To: <strong>{getDeviceNickname(item.target_id)}</strong>
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-history">
                        <p>Your timeline is empty. Start pushing links from your phone</p>
                    </div>
                )}
            </div>
        </div>
    )
}