import { Building2, LogIn } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../../api/rtApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";
import { APP_CREDIT, APP_NAME, APP_TAGLINE } from "../../constants/app";
import { useFormState } from "../../hooks/useFormState";
import { getApiMessage } from "../../utils/api";

const initialValues = { email: "rt@gmail.com", password: "password" };
const heroImageUrl = "https://images.unsplash.com/photo-1602941525421-8f8b81d3edbb?q=80&w=1170&auto=format&fit=crop";
const heroBackgroundImage = `linear-gradient(90deg, rgba(6, 78, 98, 0.86), rgba(17, 24, 39, 0.55)), url('${heroImageUrl}')`;

function validateLogin(values) {
    const errors = {};

    if (!values.email.trim()) {
        errors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = "Format email belum valid.";
    }

    if (!values.password.trim()) {
        errors.password = "Password wajib diisi.";
    } else if (values.password.length < 6) {
        errors.password = "Password minimal 6 karakter.";
    }

    return errors;
}

export default function LoginPage() {
    const navigate = useNavigate();
    const form = useFormState(initialValues, validateLogin);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.validateAll()) {
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await authApi.login(form.values);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            navigate("/", { replace: true });
        } catch (error) {
            setErrorMessage(getApiMessage(error, "Login gagal. Periksa email dan password."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
                <section
                    className="relative hidden min-h-screen bg-cover bg-center lg:block"
                    style={{ backgroundImage: heroBackgroundImage }}
                    aria-label="Perumahan elite"
                >
                    <div className="absolute inset-x-0 bottom-0 p-10 text-white">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-sm backdrop-blur">
                            <Building2 className="h-4 w-4" />
                            Lingkungan rapi, iuran terkendali
                        </div>
                        <h1 className="max-w-xl text-4xl font-semibold leading-tight">{APP_NAME}</h1>
                        <p className="mt-4 max-w-xl text-base text-cyan-50">
                            Dashboard modern untuk RT mengelola penghuni, rumah, tagihan, pembayaran, pengeluaran, dan laporan.
                        </p>
                    </div>
                </section>

                <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
                    <div className="w-full max-w-md">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-700 text-white">
                                <Building2 className="h-6 w-6" />
                            </div>
                            <h2 className="text-2xl font-semibold text-gray-900">Masuk ke {APP_NAME}</h2>
                            <p className="mt-2 text-sm text-gray-500">{APP_TAGLINE}</p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <Alert type="error">{errorMessage}</Alert>

                            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                                <FormField
                                    name="email"
                                    type="email"
                                    label="Email"
                                    placeholder="Masukkan email RT"
                                    required
                                    value={form.values.email}
                                    error={form.getError("email")}
                                    onChange={(value) => form.updateField("email", value)}
                                />

                                <FormField
                                    name="password"
                                    type="password"
                                    label="Password"
                                    placeholder="Masukkan password"
                                    required
                                    value={form.values.password}
                                    error={form.getError("password")}
                                    onChange={(value) => form.updateField("password", value)}
                                />

                                <Button type="submit" icon={LogIn} className="w-full" disabled={loading}>
                                    {loading ? "Memproses..." : "Masuk"}
                                </Button>
                            </form>

                            <div className="mt-5 rounded-lg border border-cyan-100 bg-cyan-50 p-4 text-sm text-cyan-900">
                                <p className="font-semibold">Akun Demo</p>
                                <p>Email: rt@gmail.com</p>
                                <p>Password: password</p>
                            </div>
                        </div>

                        <p className="mt-6 text-center text-xs text-gray-500">{APP_CREDIT}</p>
                    </div>
                </main>
            </div>
        </div>
    );
}
