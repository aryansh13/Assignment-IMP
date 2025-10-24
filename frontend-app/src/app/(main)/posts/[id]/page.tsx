'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import api from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'

// Tipe data (bisa dipindah ke file types.ts)
interface Author {
    id: number
    name: string | null
    email: string
}
interface Post {
    id: number
    title: string
    content: string | null
    author: Author
    authorId: number
    createdAt: string
}

export default function PostDetailPage() {
    const [post, setPost] = useState<Post | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [deleteLoading, setDeleteLoading] = useState(false) // 1. State u/ modal delete

    const params = useParams()
    const id = params.id
    const { user } = useAuth() // Dapatkan user yang sedang login
    const router = useRouter()

    useEffect(() => {
        if (id) {
            const fetchPost = async () => {
                try {
                    setLoading(true)
                    const response = await api.get(`/posts/${id}`)
                    setPost(response.data)
                } catch (err: any) {
                    setError(err.response?.data?.error || 'Failed to fetch post')
                } finally {
                    setLoading(false)
                }
            }
            fetchPost()
        }
    }, [id])

    // 2. Fungsi ini HANYA akan dipanggil oleh tombol di dalam modal
    const handleDeleteConfirm = async () => {
        setDeleteLoading(true)
        setError('')
        try {
            await api.delete(`/posts/${id}`)
            router.push('/') // Redirect ke home setelah delete
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to delete post')
            setDeleteLoading(false)
            // Tutup modal jika terjadi error agar user bisa lihat error
            const modal = document.getElementById(
                'delete_modal'
            ) as HTMLDialogElement | null
            modal?.close()
        }
    }

    if (loading) {
        return (
            <div className="text-center">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        )
    }

    if (error) {
        return (
            <div role="alert" className="alert alert-error">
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
        )
    }

    if (!post) {
        return <div className="text-center text-xl">Post not found.</div>
    }

    // Cek apakah user yang login adalah pemilik post
    const isAuthor = user && user.id === post.authorId

    return (
        // 3. Bungkus dengan Fragment (<>) agar bisa menampung modal
        <>
            <div className="max-w-3xl mx-auto card bg-base-100 shadow-xl">
                <div className="card-body">
                    {/* Tombol kembali */}
                    <div className="mb-4">
                        <Link href="/" className="btn btn-ghost btn-sm">
                            &larr; Back to all posts
                        </Link>
                    </div>

                    {/* 1. Wrapper flex untuk Judul dan Tombol Aksi */}
                    <div className="flex justify-between items-start mb-2">
                        {/* Judul di kiri */}
                        <h1 className="text-3xl font-bold">{post.title}</h1>

                        {/* Tombol di kanan (hanya jika author) */}
                        {isAuthor && (
                            <div className="flex gap-2 flex-shrink-0 ml-4">
                                <Link
                                    href={`/posts/${post.id}/edit`}
                                    className="btn btn-secondary btn-sm"
                                >
                                    Edit
                                </Link>
                                {/* 4. Tombol Delete SEKARANG MEMBUKA MODAL */}
                                <button
                                    onClick={() =>
                                        (
                                            document.getElementById(
                                                'delete_modal'
                                            ) as HTMLDialogElement
                                        )?.showModal()
                                    }
                                    className="btn btn-error btn-sm"
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>

                    {/* 2. Info author (spasi bawah dikurangi sedikit) */}
                    <div className="text-sm text-base-content/70 mb-6">
                        By {post.author.name || post.author.email} on{' '}
                        {new Date(post.createdAt).toLocaleDateString()}
                    </div>

                    {/* 3. Konten post (tombol-tombol tidak lagi di sini) */}
                    <p className="text-base-content text-lg">
                        {post.content || 'This post has no content.'}
                    </p>
                </div>
            </div>

            {/* 5. Ini adalah Modal Konfirmasi Delete */}
            <dialog id="delete_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Konfirmasi Hapus</h3>
                    <p className="py-4">
                        Apakah Anda yakin ingin menghapus postingan ini? Tindakan ini tidak
                        dapat dibatalkan.
                    </p>
                    <div className="modal-action">
                        {/* Tombol "Cancel" (otomatis menutup modal) */}
                        <form method="dialog">
                            <button className="btn btn-ghost mr-2" disabled={deleteLoading}>
                                Cancel
                            </button>
                        </form>
                        {/* Tombol "Delete" (menjalankan handleDeleteConfirm) */}
                        <button
                            className="btn btn-error"
                            onClick={handleDeleteConfirm}
                            disabled={deleteLoading}
                        >
                            {deleteLoading ? (
                                <span className="loading loading-spinner"></span>
                            ) : (
                                'Delete'
                            )}
                        </button>
                    </div>
                </div>
                {/* Latar belakang modal (otomatis menutup modal saat diklik) */}
                <form method="dialog" className="modal-backdrop">
                    <button disabled={deleteLoading}>close</button>
                </form>
            </dialog>
        </>
    )
}