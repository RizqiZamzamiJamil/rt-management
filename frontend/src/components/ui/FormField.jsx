import { useEffect, useState } from "react";

const baseInputClass =
    "block w-full rounded-base border bg-neutral-secondary-medium px-2.5 py-2 text-sm text-heading shadow-xs placeholder:text-body transition focus:outline-none";
const normalClass = "border-default-medium focus:border-brand focus:ring-brand";
const errorClass = "border-red-500 text-red-900 focus:border-red-500 focus:ring-red-500";

export default function FormField({
    id,
    name,
    label,
    type = "text",
    value = "",
    placeholder = "",
    required = false,
    error = "",
    helpText = "",
    options = [],
    rows = 3,
    accept,
    previewUrl = "",
    previewAlt = "Preview",
    onChange,
    disabled = false,
}) {
    const fieldId = id || name;
    const [localPreview, setLocalPreview] = useState("");
    const fieldClass = `${baseInputClass} ${error ? errorClass : normalClass}`;

    useEffect(() => {
        return () => {
            if (localPreview) {
                URL.revokeObjectURL(localPreview);
            }
        };
    }, [localPreview]);

    const handleChange = (event) => {
        if (type === "file") {
            const file = event.target.files?.[0] || null;

            if (localPreview) {
                URL.revokeObjectURL(localPreview);
            }

            setLocalPreview(file ? URL.createObjectURL(file) : "");
            onChange?.(file);
            return;
        }

        onChange?.(event.target.value);
    };

    const preview = localPreview || previewUrl;

    return (
        <div>
            <label
                htmlFor={fieldId}
                className="mb-1.5 block text-sm font-medium text-heading"
            >
                {label}
                {required && <span className="ml-1 text-red-600">*</span>}
            </label>

            {type === "select" ? (
                <select
                    id={fieldId}
                    name={name}
                    value={value}
                    onChange={handleChange}
                    disabled={disabled}
                    className={fieldClass}
                    aria-invalid={Boolean(error)}
                    aria-describedby={`${fieldId}-message`}
                >
                    <option value="">{placeholder || "Pilih data"}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : type === "textarea" ? (
                <textarea
                    id={fieldId}
                    name={name}
                    value={value}
                    rows={rows}
                    placeholder={placeholder}
                    onChange={handleChange}
                    disabled={disabled}
                    className={fieldClass}
                    aria-invalid={Boolean(error)}
                    aria-describedby={`${fieldId}-message`}
                />
            ) : type === "file" ? (
                <div className="space-y-2">
                    <input
                        id={fieldId}
                        name={name}
                        type="file"
                        accept={accept}
                        onChange={handleChange}
                        disabled={disabled}
                        className={`block w-full cursor-pointer rounded-base border bg-neutral-secondary-medium text-sm text-heading shadow-xs placeholder:text-body focus:outline-none ${
                            error ? errorClass : normalClass
                        }`}
                        aria-invalid={Boolean(error)}
                        aria-describedby={`${fieldId}-message`}
                    />
                    {preview && (
                        <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                            <img
                                src={preview}
                                alt={previewAlt}
                                className="aspect-video w-full object-cover"
                            />
                        </div>
                    )}
                </div>
            ) : (
                <input
                    id={fieldId}
                    name={name}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    onChange={handleChange}
                    disabled={disabled}
                    className={fieldClass}
                    aria-invalid={Boolean(error)}
                    aria-describedby={`${fieldId}-message`}
                />
            )}

            <p
                id={`${fieldId}-message`}
                className={`mt-0.5 min-h-3 text-xs ${error ? "text-red-600" : "text-body"}`}
            >
                {error || helpText}
            </p>
        </div>
    );
}
