'use client'

import { useState, FormEvent } from 'react'
import api from '@/lib/api'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false) // 1. Tambahkan state loading
    const router = useRouter()

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true) // 2. Mulai loading

        if (password.length < 6) {
            setError('Password must be at least 6 characters long')
            setLoading(false) // 2. Hentikan loading jika error validasi
            return
        }

        try {
            await api.post('/auth/signup', { email, password, name })
            setSuccess('Account created successfully! Redirecting to login...')
            // Tidak perlu setLoading(false) karena akan redirect
            setTimeout(() => {
                router.push('/login')
            }, 2000)
        } catch (err: any) {
            setError(err.response?.data?.error || 'Signup failed')
            setLoading(false) // 2. Hentikan loading jika API error
        }
    }

    return (
        <>
            {/* 3. Judul konsisten */}
            <h2 className="text-3xl font-bold text-center mb-6">Sign Up</h2>

            {/* 4. Alert error dengan ikon */}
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

            {/* 4. Alert success dengan ikon */}
            {success && (
                <div role="alert" className="alert alert-success mb-4">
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
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>{success}</span>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* 5. Spasi dan input full-width */}
                <div className="form-control mb-4">
                    <label className="label">
                        <span className="label-text">Name (Optional)</span>
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="input input-bordered w-full"
                        disabled={loading} // 6. Nonaktifkan saat loading
                    />
                </div>

                {/* 5. Spasi dan input full-width */}
                <div className="form-control mb-4">
                    <label className="label">
                        <span className="label-text">Email</span>
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input input-bordered w-full"
                        required
                        disabled={loading} // 6. Nonaktifkan saat loading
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
                        className="input input-bordered w-full"
                        required
                        disabled={loading} // 6. Nonaktifkan saat loading
                    />
                </div>

                {/* 7. Tombol full-width dengan state loading */}
                <div className="form-control mt-6">
                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="loading loading-spinner"></span>
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </div>
            </form>

            {/* 8. Teks link konsisten */}
            <p className="mt-6 text-center text-sm text-base-content/70">
                Already have an account?{' '}
                <Link href="/login" className="link link-primary font-medium">
                    Sign In
                </Link>
            </p>
        </>
    )
}