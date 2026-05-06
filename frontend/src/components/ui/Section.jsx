export default function Section({ title, description, actions, children }) {
    return (
        <section className="space-y-3">
            {(title || description || actions) && (
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        {title && (
                            <h2 className="text-base font-semibold text-gray-900">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="mt-1 text-sm text-gray-500">
                                {description}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div className="flex flex-col gap-2 sm:flex-row">
                            {actions}
                        </div>
                    )}
                </div>
            )}
            {children}
        </section>
    );
}
