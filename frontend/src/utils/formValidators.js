import { EXPENSE_CATEGORIES } from "../constants/app";

export function validateResident(values) {
    const errors = {};

    if (!values.full_name.trim()) errors.full_name = "Nama lengkap wajib diisi.";
    if (!values.gender) errors.gender = "Gender wajib dipilih.";
    if (!values.resident_status) errors.resident_status = "Status penghuni wajib dipilih.";

    if (!values.phone_number.trim()) {
        errors.phone_number = "Nomor telepon wajib diisi.";
    } else if (!/^[0-9+\-\s]{8,20}$/.test(values.phone_number)) {
        errors.phone_number = "Nomor telepon 8-20 digit.";
    }

    if (!values.marital_status) errors.marital_status = "Status nikah wajib dipilih.";
    if (values.occupation.length > 255) errors.occupation = "Pekerjaan maksimal 255 karakter.";

    if (values.ktp_photo instanceof File) {
        if (!values.ktp_photo.type.startsWith("image/")) {
            errors.ktp_photo = "File KTP harus berupa gambar.";
        } else if (values.ktp_photo.size > 2 * 1024 * 1024) {
            errors.ktp_photo = "Ukuran foto KTP maksimal 2 MB.";
        }
    }

    return errors;
}

export function validateHouse(values) {
    const errors = {};

    if (!values.house_number.trim()) {
        errors.house_number = "Nomor rumah wajib diisi.";
    } else if (values.house_number.length > 50) {
        errors.house_number = "Nomor rumah maksimal 50 karakter.";
    }

    if (values.block.length > 50) errors.block = "Blok maksimal 50 karakter.";
    if (!values.status) errors.status = "Status rumah wajib dipilih.";

    return errors;
}

export function validateAssign(values) {
    const errors = {};

    if (!values.resident_id) errors.resident_id = "Penghuni wajib dipilih.";
    if (!values.start_date) errors.start_date = "Tanggal mulai tinggal wajib diisi.";

    return errors;
}

export function validateVacate(values) {
    const errors = {};

    if (!values.end_date) errors.end_date = "Tanggal keluar wajib diisi.";
    if (values.move_out_reason.length > 500) {
        errors.move_out_reason = "Alasan maksimal 500 karakter.";
    }

    return errors;
}

export function validateBill(values) {
    const errors = {};

    if (!values.house_id) errors.house_id = "Rumah wajib dipilih.";
    if (!values.resident_id) errors.resident_id = "Penghuni aktif wajib dipilih.";
    if (!values.fee_type_id) errors.fee_type_id = "Jenis iuran wajib dipilih.";
    if (!values.month) errors.month = "Bulan wajib dipilih.";
    if (!values.year) errors.year = "Tahun wajib dipilih.";

    if (!values.amount) {
        errors.amount = "Nominal wajib diisi.";
    } else if (Number(values.amount) < 0) {
        errors.amount = "Nominal tidak boleh negatif.";
    }

    if (values.notes.length > 500) errors.notes = "Catatan maksimal 500 karakter.";

    return errors;
}

export function validatePayment(values) {
    const errors = {};

    if (!values.payment_date) errors.payment_date = "Tanggal pembayaran wajib diisi.";
    if (values.notes.length > 500) errors.notes = "Catatan maksimal 500 karakter.";

    return errors;
}

export function validateExpense(values) {
    const errors = {};

    if (!values.title.trim()) errors.title = "Judul pengeluaran wajib diisi.";
    if (!values.category) {
        errors.category = "Kategori wajib dipilih.";
    } else if (!EXPENSE_CATEGORIES.includes(values.category)) {
        errors.category = "Kategori tidak valid.";
    }
    if (!values.expense_date) errors.expense_date = "Tanggal pengeluaran wajib diisi.";

    if (!values.amount) {
        errors.amount = "Nominal wajib diisi.";
    } else if (Number(values.amount) < 0) {
        errors.amount = "Nominal tidak boleh negatif.";
    }

    if (values.description.length > 500) {
        errors.description = "Deskripsi maksimal 500 karakter.";
    }

    return errors;
}
