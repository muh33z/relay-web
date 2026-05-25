'use client'
import { api } from "@/lib/api"
import './DeviceCard.css'

export default function DeviceCard({ device, onRefresh }) {
    const isOnline = () => {
        const lastSeen = new Date(device.last_seen_at)
        const now = new Date()
        const diffInSeconds = (now - lastSeen) / 1000
        return diffInSeconds < 180
    }

    const handleDelete = async () => {
        if (confirm(`Unpair ${device.nickname}?`)) {
            await api.devices.delete(device.id)
            onRefresh()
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

    return (
        <div className="device-card">
            <div className="device-info-wrapper">
                <div className="browser-icon-wrapper">
                    <img src={getBrowserIcon(device.browser)} alt={device.browser} className="browser-icon" />
                    <div className={`status-indicator ${isOnline() ? 'online' : 'offline'}`} />
                </div>
                <div className="device-info">
                    <h3>{device.nickname}</h3>
                    <p>{formatOS(device.os)}</p>
                </div>
            </div>

            <div className="device-actions">
                <button onClick={handleDelete} className="delete-btn">Remove</button>
            </div>
        </div>
    )
}