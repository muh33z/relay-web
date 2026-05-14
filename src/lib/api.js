const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

async function request(endpoint, { body, ...customConfig } = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('relay_token') : null

    const headers = { 'Content-Type': 'application/json' }
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const config = {
        method: body ? 'POST' : 'GET',
        credentials: 'include',
        ...customConfig,
        headers: {
            ...headers,
            ...customConfig.headers,
        },
    }

    if (body) {
        config.body = JSON.stringify(body)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, config)

    if (response.status === 401 && !endpoint.includes('/auth/')) {
        window.dispatchEvent(new Event('unauthorized'))
    }

    const data = await response.json()
    if (response.ok) {
        return data
    }

    throw new Error(data.detail || 'Something went wrong')
}

export const api = {
    auth: {
        sendOtp: (email) => request('/auth/send-otp', { body: { email } }),
        verifyOtp: (email, otp) => request('/auth/verify-otp', { body: { email, otp } }),
        refresh: () => request('/auth/refresh', { method: 'POST' }),
        logout: () => request('/auth/logout', { method: 'POST' }),
    },
    devices: {
        getAll: () => request('/devices'),
        rename: (id, nickname) => request(`/devices/${id}`, { method: 'PATCH', body: { nickname } }),
        delete: (id) => request(`/devices/${id}`, { method: 'DELETE' }),
    },
    pairing: {
        generate: () => request('/pairing/generate', { method: 'POST' }),
    },
    links: {
        send: (url, title, target_ids) => request('/links/send', { body: { url, title, target_ids } }),
        getHistory: (status) => request(`/links/history${status ? `?status=${status}` : ''}`),
    },
}