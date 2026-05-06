export default function Alert({ type = "info", children }) {
    const styles = {
        info: "border-cyan-200 bg-cyan-50 text-cyan-800",
        success: "border-green-200 bg-green-50 text-green-800",
        error: "border-red-200 bg-red-50 text-red-800",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
    };

    if (!children) {
        return null;
    }

    return (
        <div className={`rounded-lg border p-4 text-sm ${styles[type]}`} role="alert">
            {children}
        </div>
    );
}
