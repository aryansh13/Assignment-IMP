'use client'

import { useState, FormEvent, useEffect } from 'react'
import api from '@/lib/api'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link' // Pastikan Link di-import

export default function EditPostPage() {
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false) // Untuk tombol update
    const [pageLoading, setPageLoading] = useState(true) // Untuk memuat data awal

    const router = useRouter()
    const params = useParams()
    const id = params.id
    const { user } = useAuth()

    // 1. Ambil data post yang ada
    useEffect(() => {
        // Cek user?.id agar tidak error saat user logout tapi halaman masih terbuka
        if (id && user?.id) {
            const fetchPost = async () => {
                try {
                    const response = await api.get(`/posts/${id}`)

                    // 2. Verifikasi kepemilikan
                    if (response.data.authorId !== user.id) {
                        setError('You are not authorized to edit this post.')
                        setTimeout(() => router.push(`/posts/${id}`), 2000)
                        return
                    }

                    setTitle(response.data.title)
                    setContent(response.data.content || '')
                } catch (err: any) {
                    setError(err.response?.data?.error || 'Failed to fetch post')
                } finally {
                    setPageLoading(false)
                }
            }
            fetchPost()
        } else if (!user?.id && !pageLoading) {
            // Jika user tidak ada (mungkin token expired), redirect
            router.push('/login')
        }
    }, [id, user, router, pageLoading])

    // 3. Handle submit update
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            await api.put(`/posts/${id}`, { title, content })
            router.push(`/posts/${id}`) // Redirect ke halaman detail post
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update post')
            setLoading(false)
        }
    }

    if (pageLoading) {
        return (
            <div className="text-center">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        )
    }

    return (
        // 1. Bungkus dengan Card agar konsisten
        <div className="max-w-2xl mx-auto card bg-base-100 shadow-xl">
            <div className="card-body">
                {/* 2. Judul di tengah */}
                <h1 className="text-3xl font-bold mb-6 text-center">Edit Post</h1>

                {/* 3. Alert konsisten dengan ikon */}
                {error && (
                    <div role="alert" className="alert alert-error mb-4">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 shrink-0 stroke-current"
                            fill="none"
                            viewBox="0 0 24"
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
                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Title</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="input input-bordered input-lg w-full" // 4. Tambah w-full
                            required
                            disabled={loading}
                        />
                    </div>
                    <div className="form-control mt-4">
                        <label className="label">
                            <span className="label-text">Content (Optional)</span>
                        </label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="textarea textarea-bordered h-48 w-full" // 4. Tambah w-full
                            rows={10}
                            disabled={loading}
                        ></textarea>
                    </div>
                    <div className="form-control mt-6">
                        {/* 5. Tombol full-width agar konsisten */}
                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="loading loading-spinner"></span>
                            ) : (
                                'Update Post'
                            )}
                        </button>
                    </div>
                </form>

                {/* 6. Tombol Batal untuk UX (kembali ke detail post) */}
                <div className="mt-4 text-center">
                    <Link
                        href={`/posts/${id}`}
                        className="btn btn-ghost btn-sm"
                    >
                        Cancel
                    </Link>
                </div>
            </div>
        </div>
    )
}