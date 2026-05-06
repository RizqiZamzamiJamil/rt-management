const styles = {
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    cyan: "bg-cyan-100 text-cyan-800",
    amber: "bg-amber-100 text-amber-800",
    gray: "bg-gray-100 text-gray-800",
    purple: "bg-purple-100 text-purple-800",
};

export default function Badge({ children, color = "gray" }) {
    return (
        <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${styles[color]}`}
        >
            {children}
        </span>
    );
}
