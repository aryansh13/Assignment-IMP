'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import Cookies from 'js-cookie'
import { jwtDecode, JwtPayload } from 'jwt-decode' // Perhatikan import 'jwt-decode'
import api from '@/lib/api' // Kita akan buat ini selanjutnya

interface AuthUser {
    id: number
    email: string
    name?: string
}

interface AuthContextType {
    user: AuthUser | null
    token: string | null
    login: (token: string) => void
    logout: () => void
    loading: boolean
}

// Definisikan tipe payload kustom jika Anda menambahkannya di Hono
interface MyJwtPayload extends JwtPayload {
    id: number
    email: string
    name?: string
}


const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Cek cookie saat komponen dimuat
        const token = Cookies.get('token')
        if (token) {
            try {
                const decoded = jwtDecode<MyJwtPayload>(token)
                setUser({ id: decoded.id, email: decoded.email, name: decoded.name })
                setToken(token)
                // Set token di header default axios
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`
            } catch (error) {
                console.error('Invalid token', error)
                Cookies.remove('token') // Hapus token jika tidak valid
            }
        }
        setLoading(false)
    }, [])

    const login = (token: string) => {
        try {
            const decoded = jwtDecode<MyJwtPayload>(token)
            setUser({ id: decoded.id, email: decoded.email, name: decoded.name })
            setToken(token)
            Cookies.set('token', token, { expires: 1, secure: true }) // Simpan di cookie selama 1 hari
            // Set token di header default axios
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } catch (error) {
            console.error('Failed to decode token on login', error)
        }
    }

    const logout = () => {
        setUser(null)
        setToken(null)
        Cookies.remove('token')
        // Hapus token dari header axios
        delete api.defaults.headers.common['Authorization']
    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}