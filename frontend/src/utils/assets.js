export function getStorageUrl(path) {
    if (!path) {
        return "";
    }

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const apiBase = import.meta.env.VITE_API_BASE_URL || "";
    const appBase = apiBase.replace(/\/api\/?$/, "");

    return `${appBase}/storage/${path}`;
}
