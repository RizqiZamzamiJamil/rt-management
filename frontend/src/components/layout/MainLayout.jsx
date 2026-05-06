import { initFlowbite } from "flowbite";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { APP_CREDIT } from "../../constants/app";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function MainLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem("user") || "{}"),
    );

    useEffect(() => {
        initFlowbite();
    }, [location.pathname]);

    useEffect(() => {
        let active = true;

        async function fetchUser() {
            try {
                const response = await axiosInstance.get("/me");
                if (active) {
                    setUser(response.data.user);
                    localStorage.setItem("user", JSON.stringify(response.data.user));
                }
            } catch {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
            }
        }

        fetchUser();

        return () => {
            active = false;
        };
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await axiosInstance.post("/logout");
        } catch {
            // Token cleanup still runs for expired sessions.
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar />

            <div className="sm:ml-60">
                <Header user={user} onLogout={handleLogout} />

                <main className="px-4 py-6 sm:px-6 lg:px-8">
                    <Outlet />
                </main>

                <footer className="border-t border-gray-200 bg-white px-4 py-4 text-center text-xs text-gray-500 sm:px-6 lg:px-8">
                    {APP_CREDIT}
                </footer>
            </div>
        </div>
    );
}
