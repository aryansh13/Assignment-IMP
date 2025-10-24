'use client'

import React, { useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

export default function MainLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading && !user) {
            // Jika loading selesai dan tidak ada user, redirect ke login
            router.push('/login')
        }
    }, [user, loading, router])

    // Tampilkan loading spinner jika masih loading
    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        )
    }

    // Jika sudah login, tampilkan children
    if (user) {
        return <>{children}</>
    }

    // Jika tidak login (meski sudah dicek useEffect, ini sbg fallback)
    return null
}