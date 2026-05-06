export default function StatCard({ title, value, description, icon: Icon, tone = "cyan" }) {
    const tones = {
        cyan: "bg-cyan-50 text-cyan-700",
        emerald: "bg-emerald-50 text-emerald-700",
        amber: "bg-amber-50 text-amber-700",
        red: "bg-red-50 text-red-700",
        indigo: "bg-indigo-50 text-indigo-700",
        gray: "bg-gray-50 text-gray-700",
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-2 text-2xl font-semibold text-gray-900">
                        {value}
                    </p>
                    {description && (
                        <p className="mt-1 text-xs text-gray-500">
                            {description}
                        </p>
                    )}
                </div>
                {Icon && (
                    <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}
                    >
                        <Icon className="h-5 w-5" />
                    </span>
                )}
            </div>
        </div>
    );
}
