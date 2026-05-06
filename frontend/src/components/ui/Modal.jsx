import { X } from "lucide-react";

export default function Modal({
    open,
    title,
    description,
    children,
    footer,
    onClose,
    size = "max-w-2xl",
}) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex min-h-dvh w-full items-start justify-center overflow-y-auto bg-gray-900/50 p-4 sm:items-center"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div className={`relative my-4 w-full ${size}`}>
                <div className="flex max-h-[600px] flex-col overflow-hidden rounded-base border border-default bg-neutral-primary-soft shadow-sm">
                    <div className="shrink-0 border-b border-default p-4 md:p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-lg font-medium text-heading">
                                    {title}
                                </h3>

                                {description && (
                                    <p className="mt-1 text-sm text-body">
                                        {description}
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-base bg-transparent text-sm text-body hover:bg-neutral-tertiary hover:text-heading"
                            >
                                <X className="h-5 w-5" />
                                <span className="sr-only">Tutup modal</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 md:p-5">
                        <div className="space-y-3 md:space-y-4">{children}</div>
                    </div>

                    {footer && (
                        <div className="shrink-0 border-t border-default bg-neutral-primary-soft p-4 md:p-6">
                            <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-end">
                                {footer}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
