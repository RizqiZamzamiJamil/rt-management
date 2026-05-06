import { Search } from "lucide-react";
import { useId, useMemo, useState } from "react";

const rowsPerPage = 10;

function stringifyValue(value) {
    if (value === null || value === undefined) {
        return "";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
}

function compactSelectValue(value) {
    return value === null || value === undefined ? "" : String(value);
}

export default function Table({
    columns,
    data,
    emptyText = "Belum ada data.",
    searchPlaceholder = "Cari data",
    filters = [],
    searchValue,
    onSearchChange,
    getSearchText,
    serverSide = false,
}) {
    const tableId = useId().replaceAll(":", "");
    const [localSearch, setLocalSearch] = useState("");
    const [localFilters, setLocalFilters] = useState({});
    const [page, setPage] = useState(1);

    const activeSearch = searchValue ?? localSearch;

    const filteredData = useMemo(() => {
        if (serverSide) {
            return data;
        }

        const keyword = activeSearch.trim().toLowerCase();

        return data.filter((item) => {
            const matchSearch =
                !keyword ||
                (getSearchText
                    ? getSearchText(item)
                    : stringifyValue(item)
                )
                    .toLowerCase()
                    .includes(keyword);

            const matchFilters = filters.every((filter) => {
                const currentValue = compactSelectValue(
                    filter.value ?? localFilters[filter.key],
                );

                if (!currentValue) {
                    return true;
                }

                const itemValue = compactSelectValue(
                    filter.getValue ? filter.getValue(item) : item[filter.key],
                );

                return itemValue === currentValue;
            });

            return matchSearch && matchFilters;
        });
    }, [activeSearch, data, filters, getSearchText, localFilters, serverSide]);

    const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);
    const visibleStart = filteredData.length === 0 ? 0 : startIndex + 1;
    const visibleEnd = Math.min(startIndex + rowsPerPage, filteredData.length);

    const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)
        .filter(
            (pageNumber) =>
                pageNumber === 1 ||
                pageNumber === totalPages ||
                Math.abs(pageNumber - currentPage) <= 1,
        )
        .slice(0, 5);

    const handleSearch = (value) => {
        setPage(1);
        if (onSearchChange) {
            onSearchChange(value);
        } else {
            setLocalSearch(value);
        }
    };

    const handleFilter = (filter, value) => {
        setPage(1);

        if (filter.onChange) {
            filter.onChange(value);
            return;
        }

        setLocalFilters((current) => ({
            ...current,
            [filter.key]: value,
        }));
    };

    return (
        <div className="relative overflow-x-auto rounded-base border border-default bg-neutral-primary-soft shadow-xs">
            <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="relative w-full lg:max-w-96">
                    <label htmlFor={`table-search-${tableId}`} className="sr-only">
                        Cari
                    </label>
                    <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                        <Search className="h-4 w-4 text-body" />
                    </div>
                    <input
                        type="text"
                        id={`table-search-${tableId}`}
                        className="block w-full rounded-base border border-default-medium bg-neutral-secondary-medium py-2 pe-3 ps-9 text-sm text-heading shadow-xs placeholder:text-body focus:border-brand focus:ring-brand"
                        placeholder={searchPlaceholder}
                        value={activeSearch}
                        onChange={(event) => handleSearch(event.target.value)}
                    />
                </div>

                {filters.length > 0 && (
                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:grid-cols-none lg:auto-cols-[minmax(9rem,auto)] lg:grid-flow-col">
                        {filters.map((filter) => {
                            const value = compactSelectValue(
                                filter.value ?? localFilters[filter.key],
                            );

                            return (
                                <div key={filter.key}>
                                    <label
                                        htmlFor={`filter-${tableId}-${filter.key}`}
                                        className="mb-2 block text-sm font-medium text-heading"
                                    >
                                        {filter.label}
                                    </label>
                                    <select
                                        id={`filter-${tableId}-${filter.key}`}
                                        value={value}
                                        onChange={(event) =>
                                            handleFilter(filter, event.target.value)
                                        }
                                        className="block w-full rounded-base border border-default-medium bg-neutral-secondary-medium px-3 py-2 text-sm text-heading shadow-xs focus:border-brand focus:ring-brand"
                                    >
                                        <option value="">Semua</option>
                                        {filter.options.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <table className="w-full text-left text-sm text-body rtl:text-right">
                <thead className="border-y border-default-medium bg-neutral-secondary-medium text-sm text-body">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                scope="col"
                                className={column.className || "px-6 py-3 font-medium"}
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.length === 0 ? (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="px-6 py-10 text-center text-sm text-body"
                            >
                                {emptyText}
                            </td>
                        </tr>
                    ) : (
                        paginatedData.map((item) => (
                            <tr
                                key={item.id}
                                className="border-b border-default bg-neutral-primary-soft hover:bg-neutral-secondary-medium"
                            >
                                {columns.map((column, index) => {
                                    const content = column.render
                                        ? column.render(item)
                                        : item[column.key];
                                    const cellClassName =
                                        column.cellClassName ||
                                        "px-6 py-4 align-top";

                                    if (index === 0) {
                                        return (
                                            <th
                                                key={column.key}
                                                scope="row"
                                                className={`${cellClassName} font-medium text-heading`}
                                            >
                                                {content}
                                            </th>
                                        );
                                    }

                                    return (
                                        <td key={column.key} className={cellClassName}>
                                            {content}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <nav
                className="flex flex-col flex-wrap items-center justify-between gap-4 p-4 md:flex-row"
                aria-label="Navigasi tabel"
            >
                <span className="block w-full text-sm font-normal text-body md:inline md:w-auto">
                    Menampilkan{" "}
                    <span className="font-semibold text-heading">
                        {visibleStart}-{visibleEnd}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-heading">
                        {filteredData.length}
                    </span>
                </span>
                <ul className="flex -space-x-px text-sm">
                    <li>
                        <button
                            type="button"
                            onClick={() => setPage((current) => Math.max(1, current - 1))}
                            disabled={currentPage === 1}
                            className="flex h-9 items-center justify-center rounded-s-base border border-default-medium bg-neutral-secondary-medium px-3 text-sm font-medium text-body hover:bg-neutral-tertiary-medium hover:text-heading focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Sebelumnya
                        </button>
                    </li>
                    {pageNumbers.map((pageNumber, index) => {
                        const previousPage = pageNumbers[index - 1];
                        const showDots =
                            previousPage && pageNumber - previousPage > 1;

                        return (
                            <li key={pageNumber} className="flex">
                                {showDots && (
                                    <span className="flex h-9 w-9 items-center justify-center border border-default-medium bg-neutral-secondary-medium text-sm font-medium text-body">
                                        ...
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPage(pageNumber)}
                                    aria-current={
                                        currentPage === pageNumber ? "page" : undefined
                                    }
                                    className={`flex h-9 w-9 items-center justify-center border border-default-medium text-sm font-medium focus:outline-none ${
                                        currentPage === pageNumber
                                            ? "bg-brand-softer text-fg-brand hover:bg-brand-soft"
                                            : "bg-neutral-secondary-medium text-body hover:bg-neutral-tertiary-medium hover:text-heading"
                                    }`}
                                >
                                    {pageNumber}
                                </button>
                            </li>
                        );
                    })}
                    <li>
                        <button
                            type="button"
                            onClick={() =>
                                setPage((current) => Math.min(totalPages, current + 1))
                            }
                            disabled={currentPage === totalPages}
                            className="flex h-9 items-center justify-center rounded-e-base border border-default-medium bg-neutral-secondary-medium px-3 text-sm font-medium text-body hover:bg-neutral-tertiary-medium hover:text-heading focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Berikutnya
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
}
