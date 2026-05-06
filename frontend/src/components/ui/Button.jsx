export default function Button({
    children,
    type = "button",
    variant = "primary",
    size = "md",
    icon: Icon,
    className = "",
    ...props
}) {
    const variants = {
        primary:
            "border border-transparent bg-brand text-white shadow-xs hover:bg-brand-strong focus:ring-brand-medium disabled:bg-brand/60",
        secondary:
            "border border-default-medium bg-neutral-secondary-medium text-body shadow-xs hover:bg-neutral-tertiary-medium hover:text-heading focus:ring-neutral-tertiary disabled:text-body/50",
        danger:
            "border border-transparent bg-red-600 text-white shadow-xs hover:bg-red-700 focus:ring-red-300 disabled:bg-red-300",
        success:
            "border border-transparent bg-green-600 text-white shadow-xs hover:bg-green-700 focus:ring-green-300 disabled:bg-green-300",
        warning:
            "border border-transparent bg-yellow-500 text-white shadow-xs hover:bg-yellow-600 focus:ring-yellow-300 disabled:bg-yellow-300",
        ghost:
            "text-body hover:bg-neutral-tertiary hover:text-heading focus:ring-neutral-tertiary disabled:text-body/50",
    };

    const sizes = {
        sm: "px-3 py-2 text-xs",
        md: "px-4 py-2.5 text-sm",
        icon: "h-10 w-10 p-0 text-sm",
    };

    return (
        <button
            type={type}
            className={`box-border inline-flex items-center justify-center gap-2 rounded-base font-medium leading-5 transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {Icon && <Icon className="h-4 w-4" />}
            {children}
        </button>
    );
}
