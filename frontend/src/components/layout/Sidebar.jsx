import {
    BarChart3,
    Building2,
    Home,
    ReceiptText,
    Users,
    WalletCards,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { APP_NAME, APP_TAGLINE } from "../../constants/app";

const menus = [
    { label: "Dashboard", path: "/", icon: Home },
    { label: "Data Penghuni", path: "/residents", icon: Users },
    { label: "Data Rumah", path: "/houses", icon: Building2 },
    { label: "Tagihan & Pembayaran", path: "/bills", icon: ReceiptText },
    { label: "Data Pengeluaran", path: "/expenses", icon: WalletCards },
    { label: "Laporan", path: "/reports", icon: BarChart3 },
];

export default function Sidebar() {
    return (
        <aside
            id="app-sidebar"
            className="fixed left-0 top-0 z-40 h-screen w-60 -translate-x-full border-r border-gray-200 bg-white transition-transform sm:translate-x-0"
            aria-label="Sidebar"
        >
            <div className="flex h-full flex-col overflow-y-auto">
                <div className="flex h-16 items-center border-b border-gray-200 px-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-700 text-white">
                            <Building2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-semibold text-gray-900">
                                {APP_NAME}
                            </h2>
                            <p className="truncate text-xs text-gray-500">{APP_TAGLINE}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4">
                    {menus.map((menu) => {
                        const Icon = menu.icon;

                        return (
                            <NavLink
                                key={menu.path}
                                to={menu.path}
                                end={menu.path === "/"}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                        isActive
                                            ? "bg-cyan-50 text-cyan-800"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                    }`
                                }
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                <span className="truncate">{menu.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="border-t border-gray-200 p-3 text-xs leading-5 text-gray-500">
                    RT dashboard untuk kelola rumah, iuran, dan laporan warga.
                </div>
            </div>
        </aside>
    );
}
