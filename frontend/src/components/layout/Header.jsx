import { LogOut, Menu, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import { APP_NAME } from "../../constants/app";

export default function Header({ user, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function closeMenu(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }

        function closeWithEscape(event) {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", closeMenu);
        document.addEventListener("keydown", closeWithEscape);

        return () => {
            document.removeEventListener("mousedown", closeMenu);
            document.removeEventListener("keydown", closeWithEscape);
        };
    }, []);

    return (
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
            <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        data-drawer-target="app-sidebar"
                        data-drawer-toggle="app-sidebar"
                        aria-controls="app-sidebar"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 sm:hidden"
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Buka sidebar</span>
                    </button>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                            {APP_NAME}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                            Administrasi warga real-time
                        </p>
                    </div>
                </div>

                <div ref={menuRef} className="relative flex items-center gap-3 pe-2">
                    <button
                        id="user-menu-button"
                        type="button"
                        aria-expanded={menuOpen}
                        aria-controls="user-menu"
                        onClick={() => setMenuOpen((current) => !current)}
                        className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-cyan-100"
                    >
                        <span className="hidden text-right sm:block">
                            <span className="block font-medium text-gray-900">
                                {user?.name || "Ketua RT"}
                            </span>
                            <span className="block text-xs text-gray-500">
                                {user?.email || "rt@gmail.com"}
                            </span>
                        </span>
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                            <UserRound className="h-5 w-5" />
                        </span>
                    </button>

                    <div
                        id="user-menu"
                        className={`absolute right-0 top-full z-50 mt-3 w-64 divide-y divide-gray-100 rounded-base border border-default bg-neutral-primary-soft shadow-lg ${
                            menuOpen ? "block" : "hidden"
                        }`}
                    >
                        <div className="px-4 py-3 text-sm text-gray-900">
                            <div>{user?.name || "Ketua RT"}</div>
                            <div className="truncate text-gray-500">
                                {user?.email || "rt@gmail.com"}
                            </div>
                        </div>
                        <div className="p-2">
                            <Button
                                variant="ghost"
                                icon={LogOut}
                                className="w-full justify-start"
                                onClick={onLogout}
                            >
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
