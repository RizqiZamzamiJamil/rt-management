export function compactParams(filters) {
    return Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ""),
    );
}

export function normalizeNumberFilter(name, value, numberFields = []) {
    if (!numberFields.includes(name)) {
        return value;
    }

    return value === "" ? "" : Number(value);
}

export function setFilterValue(setter, name, value, numberFields = []) {
    setter((current) => ({
        ...current,
        [name]: normalizeNumberFilter(name, value, numberFields),
    }));
}
