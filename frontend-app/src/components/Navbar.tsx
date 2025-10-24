'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
// Kita tidak perlu useState

const Navbar = () => {
    const { user, logout } = useAuth()
    const router = useRouter()

    const handleLogout = () => {
        logout()
        router.push('/login')

        const modal = document.getElementById('logout_modal') as HTMLDialogElement | null
        if (modal) {
            modal.close()
        }
    }

    return (
        <>
            <div className="navbar bg-base-200 shadow-md">
                <div className="container mx-auto max-w-5xl">
                    <div className="flex-1">
                        <Link href="/" className="btn btn-ghost text-xl font-bold">
                            Blog Football
                        </Link>
                    </div>
                    <div className="flex-none">
                        <ul className="menu menu-horizontal items-center px-1">
                            {user ? (
                                <>
                                    <li className="mr-3">
                                        <span className="text-sm text-base-content/70">
                                            {' '}
                                            Hi, {user.name || user.email}
                                        </span>
                                    </li>
                                    <li>
                                        <button
                                            onClick={() =>
                                                (
                                                    document.getElementById(
                                                        'logout_modal'
                                                    ) as HTMLDialogElement
                                                )?.showModal()
                                            }
                                            className="btn btn-ghost btn-sm"
                                        >
                                            Sign Out
                                        </button>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li>
                                        <Link href="/login" className="btn btn-ghost btn-sm">
                                            Sign In
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/signup" className="btn btn-outline btn-sm">
                                            Sign Up
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            </div>

            <dialog id="logout_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Konfirmasi Sign Out</h3>
                    <p className="py-4">Apakah Anda yakin ingin keluar dari akun ini?</p>
                    <div className="modal-action">
                        {/* Tombol "Cancel" (otomatis menutup modal) */}
                        <form method="dialog">
                            <button className="btn btn-ghost mr-2">Cancel</button>
                        </form>
                        {/* Tombol "Sign Out" (menjalankan handleLogout) */}
                        <button className="btn btn-error" onClick={handleLogout}>
                            Sign Out
                        </button>
                    </div>
                </div>

                <form method="dialog" className="modal-backdrop">
                    <button>close</button>
                </form>
            </dialog>
        </>
    )
}

export default Navbar