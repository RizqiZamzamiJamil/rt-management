import axiosInstance from "./axiosInstance";

export const authApi = {
    login: (payload) => axiosInstance.post("/login", payload),
    me: () => axiosInstance.get("/me"),
    logout: () => axiosInstance.post("/logout"),
};

export const residentsApi = {
    list: (params = {}) => axiosInstance.get("/residents", { params }),
    show: (id) => axiosInstance.get(`/residents/${id}`),
    create: (payload) => axiosInstance.post("/residents", payload),
    update: (id, payload) => axiosInstance.post(`/residents/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/residents/${id}`),
};

export const housesApi = {
    list: (params = {}) => axiosInstance.get("/houses", { params }),
    show: (id) => axiosInstance.get(`/houses/${id}`),
    create: (payload) => axiosInstance.post("/houses", payload),
    update: (id, payload) => axiosInstance.put(`/houses/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/houses/${id}`),
    assignResident: (id, payload) =>
        axiosInstance.post(`/houses/${id}/assign-resident`, payload),
    vacateResident: (id, payload) =>
        axiosInstance.post(`/houses/${id}/vacate-resident`, payload),
};

export const feeTypesApi = {
    list: () => axiosInstance.get("/fee-types"),
};

export const billsApi = {
    list: (params = {}) => axiosInstance.get("/bills", { params }),
    show: (id) => axiosInstance.get(`/bills/${id}`),
    create: (payload) => axiosInstance.post("/bills", payload),
    update: (id, payload) => axiosInstance.put(`/bills/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/bills/${id}`),
    generateAuto: (payload) => axiosInstance.post("/bills/generate-auto", payload),
};

export const paymentsApi = {
    list: (params = {}) => axiosInstance.get("/payments", { params }),
    show: (id) => axiosInstance.get(`/payments/${id}`),
    create: (payload) => axiosInstance.post("/payments", payload),
    remove: (id) => axiosInstance.delete(`/payments/${id}`),
};

export const expensesApi = {
    list: (params = {}) => axiosInstance.get("/expenses", { params }),
    show: (id) => axiosInstance.get(`/expenses/${id}`),
    create: (payload) => axiosInstance.post("/expenses", payload),
    update: (id, payload) => axiosInstance.put(`/expenses/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/expenses/${id}`),
};

export const reportsApi = {
    dashboard: (params) => axiosInstance.get("/reports/dashboard", { params }),
    monthly: (params) => axiosInstance.get("/reports/monthly", { params }),
    yearly: (params) => axiosInstance.get("/reports/yearly", { params }),
};
