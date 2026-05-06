export const APP_NAME = "Grand Beon Residence";
export const APP_TAGLINE = "Sistem Administrasi Iuran RT";
export const APP_CREDIT = "Rizqi Zamzami Jamil - 2026 Skill Fit Test Beon Intermedia";

export const MONTHS = [
    { value: 1, label: "Januari" },
    { value: 2, label: "Februari" },
    { value: 3, label: "Maret" },
    { value: 4, label: "April" },
    { value: 5, label: "Mei" },
    { value: 6, label: "Juni" },
    { value: 7, label: "Juli" },
    { value: 8, label: "Agustus" },
    { value: 9, label: "September" },
    { value: 10, label: "Oktober" },
    { value: 11, label: "November" },
    { value: 12, label: "Desember" },
];

export const YEARS = [2024, 2025, 2026, 2027, 2028];

export const HOUSE_STATUS = {
    occupied: "Dihuni",
    empty: "Kosong",
};

export const RESIDENT_STATUS = {
    permanent: "Tetap",
    contract: "Kontrak",
};

export const GENDER_LABELS = {
    male: "Laki-laki",
    female: "Perempuan",
};

export const MARITAL_STATUS = {
    single: "Belum menikah",
    married: "Menikah",
};

export const BILL_STATUS = {
    unpaid: "Belum lunas",
    paid: "Lunas",
};

export const BILLING_TYPE = {
    auto: "Otomatis",
    manual: "Manual",
};

export const EXPENSE_CATEGORY_LABELS = {
    cleaning: "Kebersihan",
    security: "Keamanan",
    maintenance: "Perawatan",
    operational: "Operasional",
    facility: "Fasilitas",
    other: "Lainnya",
};

export const EXPENSE_CATEGORIES = Object.keys(EXPENSE_CATEGORY_LABELS);

export const EXPENSE_CATEGORY_OPTIONS = EXPENSE_CATEGORIES.map((value) => ({
    value,
    label: EXPENSE_CATEGORY_LABELS[value],
}));
