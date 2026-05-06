export default function PageHeader({ title, description, actions }) {
    return (
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 max-w-3xl text-sm text-gray-500">
                        {description}
                    </p>
                )}
            </div>

            {actions && (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
                    {actions}
                </div>
            )}
        </div>
    );
}
