import Link from 'next/link'
import api from '@/lib/api' // Kita bisa import api di server component!
import { cookies } from 'next/headers' // Untuk meneruskan auth

// Tipe data untuk Post dan Author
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
    createdAt: string
}
interface ApiResponse {
    data: Post[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

// Fungsi untuk mengambil data di server
async function getPosts(page: number): Promise<ApiResponse> {
    try {
        // Kita harus meneruskan token auth secara manual di Server Component
        const token = (await cookies()).get('token')?.value
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        }
        if (token) {
            headers['Authorization'] = `Bearer ${token}`
        }

        // Gunakan URL lengkap karena instance axios mungkin tidak bekerja sama di server
        const res = await fetch(
            `http://localhost:8000/api/posts?page=${page}&limit=10`,
            {
                headers,
                cache: 'no-store', // Jangan cache data yang dilindungi
            }
        )

        if (!res.ok) {
            // Jika token expired atau tidak valid, server akan return 401/403
            // Kita tangani ini di (main)/layout.tsx yang akan redirect
            console.error('Failed to fetch posts:', res.statusText)
            return { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } }
        }

        return res.json()
    } catch (error) {
        console.error('Error fetching posts:', error)
        return { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } }
    }
}

export default async function HomePage({
    searchParams,
}: {
    searchParams: { page?: string }
}) {
    const currentPage = parseInt(searchParams.page || '1')
    const { data: posts, meta } = await getPosts(currentPage)

    return (
        <div>
            {/* Judul dan Tombol Pojok Kanan Atas */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">All Posts</h1>

                {/* Tombol ini HANYA MUNCUL jika ada post */}
                {posts.length > 0 && (
                    <Link href="/posts/new" className="btn btn-primary btn-sm">
                        Create New Post
                    </Link>
                )}
            </div>

            {/* Kondisi saat tidak ada post */}
            {posts.length === 0 ? (
                <div className="card bg-base-100 shadow-xl">
                    <div className="card-body items-center text-center">
                        <h2 className="card-title">Anda belum membuat postingan</h2>
                        <p className="text-base-content/70">
                            Ayo buat postingan pertama Anda!
                        </p>
                        <div className="card-actions mt-4">
                            {/* Tombol di tengah ini akan jadi satu-satunya tombol */}
                            <Link href="/posts/new" className="btn btn-primary">
                                Buat Postingan
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                // Kondisi jika ADA post
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            className="card bg-base-100 shadow-xl transition-transform duration-300 hover:scale-[1.03]"
                        >
                            <div className="card-body">
                                <h2 className="card-title">{post.title}</h2>
                                <p className="text-sm text-base-content/70">
                                    by {post.author.name || post.author.email}
                                </p>
                                <p className="text-xs text-base-content/50 mb-4">
                                    {new Date(post.createdAt).toLocaleDateString()}
                                </p>
                                <div className="card-actions justify-end">
                                    <Link
                                        href={`/posts/${post.id}`}
                                        className="btn btn-primary btn-sm"
                                    >
                                        Read More
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination (Sembunyikan jika hanya 1 halaman) */}
            {meta.totalPages > 1 && (
                <div className="join mt-12 flex justify-center">
                    <Link
                        href={`/?page=${meta.page - 1}`}
                        className={`join-item btn ${meta.page <= 1 ? 'btn-disabled' : ''
                            }`}
                    >
                        «
                    </Link>
                    <button className="join-item btn btn-active">
                        Page {meta.page} of {meta.totalPages}
                    </button>
                    <Link
                        href={`/?page=${meta.page + 1}`}
                        className={`join-item btn ${meta.page >= meta.totalPages ? 'btn-disabled' : ''
                            }`}
                    >
                        »
                    </Link>
                </div>
            )}
        </div>
    )
}