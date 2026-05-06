export function formatDate(value) {
    if (!value) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(new Date(value));
}

export function toInputDate(value = new Date()) {
    const date = value instanceof Date ? value : new Date(value);

    return date.toISOString().slice(0, 10);
}
