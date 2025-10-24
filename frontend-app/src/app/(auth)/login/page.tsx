'use client'

import { useState, FormEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import api from '@/lib/api'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false) // Tambahkan state loading
    const { login } = useAuth()
    const router = useRouter()

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true) // Mulai loading
        try {
            const response = await api.post('/auth/login', { email, password })
            login(response.data.token)
            router.push('/') // Redirect ke halaman utama
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed')
        } finally {
            setLoading(false) // Hentikan loading
        }
    }

    return (
        <>
            {/* 1. Judul lebih besar dan spasi bawah lebih banyak */}
            <h2 className="text-3xl font-bold text-center mb-6">Sign In</h2>

            {/* 2. Alert akan muncul jika ada error */}
            {error && (
                <div role="alert" className="alert alert-error mb-4">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 shrink-0 stroke-current"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* 3. Beri spasi antar form control */}
                <div className="form-control mb-4">
                    <label className="label">
                        <span className="label-text">Email</span>
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input input-bordered w-full" // Tambah w-full
                        required
                        disabled={loading} // Nonaktifkan saat loading
                    />
                </div>

                <div className="form-control">
                    <label className="label">
                        <span className="label-text">Password</span>
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input input-bordered w-full" // Tambah w-full
                        required
                        disabled={loading} // Nonaktifkan saat loading
                    />
                </div>

                {/* 4. Tombol login full-width dan punya state loading */}
                <div className="form-control mt-6">
                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="loading loading-spinner"></span>
                        ) : (
                            'Login'
                        )}
                    </button>
                </div>
            </form>

            {/* 5. Link sign up diberi spasi atas lebih dan teks lebih halus */}
            <p className="mt-6 text-center text-sm text-base-content/70">
                Don't have an account?{' '}
                <Link href="/signup" className="link link-primary font-medium">
                    Sign Up
                </Link>
            </p>
        </>
    )
}