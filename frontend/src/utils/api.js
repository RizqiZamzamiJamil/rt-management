export function getApiData(response) {
    return response.data?.data ?? response.data;
}

export function getApiMessage(error, fallback = "Terjadi kesalahan. Coba lagi.") {
    return (
        error.response?.data?.message ||
        Object.values(error.response?.data?.errors || {})?.[0]?.[0] ||
        fallback
    );
}
