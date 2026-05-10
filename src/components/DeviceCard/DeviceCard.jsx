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

    return (
        <div className="device-card">
            <div className="device-info">
                <div className={`status-indicator ${isOnline() ? 'online' : 'offline'}`} />
                <h3>{device.nickname}</h3>
                <p>{device.browser} on {device.os}</p>
            </div>

            <div className="device-actions">
                <button onClick={handleDelete} className="delete-btn">Remove</button>
            </div>
        </div>
    )
}