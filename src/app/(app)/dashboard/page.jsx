'use client'
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import DeviceCard from "@/components/DeviceCard/DeviceCard"
import PairingModal from "@/components/PairingModal/PairingModal"
import { MdAdd } from "react-icons/md"
import './dashboard.css'

export default function DashboardPage() {
    const [devices, setDevices] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchDevices = async () => {
        try {
            const data = await api.devices.getAll()
            setDevices(data)
        } catch (err) {
            setError('Failed to load devices')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDevices()

        const interval = setInterval(fetchDevices, 30000)
        return () => clearInterval(interval)
    }, [])

    if (loading) return <div className="loader">Loading your workspace...</div>

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Your Devices</h1>
                <button className="pair-btn" onClick={() => setIsModalOpen(true)}>
                    <MdAdd size={20} />
                    <span className="pair-btn-text">Pair New Device</span>
                </button>

                <PairingModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                />
            </header>

            {error && <p className="error-text">{error}</p>}

            <div className="device-grid">
                {devices.length > 0 ? (
                    devices.map((device) => (
                        <DeviceCard
                            key={device.id}
                            device={device}
                            onRefresh={fetchDevices}
                        />
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No devices paired yet. Add your first browser extension to start relaying.</p>
                    </div>
                )}
            </div>
        </div>
    )
}