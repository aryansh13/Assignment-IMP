'use client'

import { useState, FormEvent } from 'react'
import api from '@/lib/api'
import { useRouter } from 'next/navigation'
import Link from 'next/link' // Import Link

export default function NewPostPage() {
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const response = await api.post('/posts', { title, content })
            router.push(`/posts/${response.data.id}`) // Redirect ke halaman post baru
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to create post')
            setLoading(false)
        }
    }

    return (
        // 1. Bungkus dengan Card agar konsisten
        <div className="max-w-2xl mx-auto card bg-base-100 shadow-xl">
            <div className="card-body">
                {/* 2. Judul di tengah */}
                <h1 className="text-3xl font-bold mb-6 text-center">Create New Post</h1>

                {/* 3. Alert dengan ikon (konsisten) */}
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
                                'Create Post'
                            )}
                        </button>
                    </div>
                </form>

                {/* 6. Tombol Batal untuk UX */}
                <div className="mt-4 text-center">
                    <Link href="/" className="btn btn-ghost btn-sm">
                        Cancel
                    </Link>
                </div>
            </div>
        </div>
    )
}
