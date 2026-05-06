import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MONTHS, YEARS } from "../../constants/app";

function CompactDropdown({ id, label, value, options, onChange }) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedOption = options.find(
        (option) => String(option.value) === String(value),
    );

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div ref={dropdownRef} className="relative min-w-32">
            <label
                id={`${id}-label`}
                className="mb-2 block text-sm font-medium text-heading"
            >
                {label}
            </label>

            <button
                id={id}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-labelledby={`${id}-label ${id}`}
                onClick={() => setOpen((current) => !current)}
                className="inline-flex w-full items-center justify-between rounded-base border border-default-medium bg-neutral-secondary-medium px-3 py-2 text-sm font-medium text-heading shadow-xs hover:bg-neutral-tertiary-medium focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-medium"
            >
                <span>{selectedOption?.label ?? "Pilih"}</span>
                <ChevronDown className="ms-2 h-4 w-4" />
            </button>

            {open && (
                <div className="absolute left-0 top-full z-50 mt-2 w-full rounded-base border border-default-medium bg-neutral-primary-medium shadow-lg">
                    <ul
                        role="listbox"
                        aria-labelledby={`${id}-label`}
                        className="max-h-64 overflow-y-auto p-2 text-sm font-medium text-body"
                    >
                        {options.map((option) => {
                            const isSelected =
                                String(option.value) === String(value);

                            return (
                                <li key={option.value || "all"}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => {
                                            onChange(option.value);
                                            setOpen(false);
                                        }}
                                        className={`inline-flex w-full items-center rounded p-2 text-left hover:bg-neutral-tertiary-medium hover:text-heading ${
                                            isSelected
                                                ? "bg-neutral-tertiary-medium text-heading"
                                                : ""
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default function PeriodFilter({
    month,
    year,
    onChange,
    showMonth = true,
    includeAll = false,
}) {
    const monthOptions = [
        ...(includeAll ? [{ value: "", label: "Semua" }] : []),
        ...MONTHS,
    ];

    const yearOptions = [
        ...(includeAll ? [{ value: "", label: "Semua" }] : []),
        ...YEARS.map((yearItem) => ({
            value: yearItem,
            label: String(yearItem),
        })),
    ];

    return (
        <div className="flex w-full flex-wrap items-end justify-start gap-3 sm:w-auto sm:flex-nowrap sm:justify-end">
            {showMonth && (
                <CompactDropdown
                    id="period-month"
                    label="Bulan"
                    value={month ?? ""}
                    options={monthOptions}
                    onChange={(value) => onChange("month", value)}
                />
            )}

            <CompactDropdown
                id="period-year"
                label="Tahun"
                value={year ?? ""}
                options={yearOptions}
                onChange={(value) => onChange("year", value)}
            />
        </div>
    );
}
