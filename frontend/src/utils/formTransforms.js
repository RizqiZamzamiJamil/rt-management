import { toInputDate } from "./formatDate";

export const residentInitialValues = {
    full_name: "",
    gender: "",
    resident_status: "",
    phone_number: "",
    marital_status: "",
    occupation: "",
    ktp_photo: null,
};

export const houseInitialValues = {
    house_number: "",
    block: "",
    address: "",
    status: "empty",
};

export const assignInitialValues = {
    resident_id: "",
    start_date: toInputDate(),
};

export const vacateInitialValues = {
    end_date: toInputDate(),
    move_out_reason: "",
};

export const expenseInitialValues = {
    title: "",
    category: "",
    expense_date: toInputDate(),
    amount: "",
    description: "",
};

export function getBillInitialValues(period = {}) {
    const now = new Date();

    return {
        house_id: "",
        resident_id: "",
        fee_type_id: "",
        month: String(period.month || now.getMonth() + 1),
        year: String(period.year || now.getFullYear()),
        amount: "",
        notes: "",
    };
}

export function getPaymentInitialValues() {
    return {
        payment_date: toInputDate(),
        notes: "",
    };
}

export function mapResidentToForm(resident) {
    return {
        ...residentInitialValues,
        full_name: resident.full_name || "",
        gender: resident.gender || "",
        resident_status: resident.resident_status || "",
        phone_number: resident.phone_number || "",
        marital_status: resident.marital_status || "",
        occupation: resident.occupation || "",
    };
}

export function createResidentPayload(values, mode) {
    const payload = new FormData();

    ["full_name", "gender", "resident_status", "phone_number", "marital_status"].forEach(
        (field) => payload.append(field, values[field]),
    );
    payload.append("occupation", values.occupation || "");

    if (values.ktp_photo instanceof File) payload.append("ktp_photo", values.ktp_photo);
    if (mode === "edit") payload.append("_method", "PUT");

    return payload;
}

export function mapHouseToForm(house) {
    return {
        house_number: house.house_number || "",
        block: house.block || "",
        address: house.address || "",
        status: house.status || "empty",
    };
}

export function mapExpenseToForm(expense) {
    return {
        title: expense.title || "",
        category: expense.category || "",
        expense_date: expense.expense_date || toInputDate(),
        amount: String(expense.amount || ""),
        description: expense.description || "",
    };
}

export function createExpensePayload(values) {
    return {
        ...values,
        amount: Number(values.amount),
    };
}

export function mapBillToForm(bill) {
    return {
        house_id: String(bill.house_id || ""),
        resident_id: String(bill.resident_id || ""),
        fee_type_id: String(bill.fee_type_id || ""),
        month: String(bill.month || ""),
        year: String(bill.year || ""),
        amount: String(bill.amount || ""),
        notes: bill.notes || "",
    };
}

export function createBillPayload(values) {
    return {
        house_id: Number(values.house_id),
        resident_id: Number(values.resident_id),
        fee_type_id: Number(values.fee_type_id),
        month: Number(values.month),
        year: Number(values.year),
        amount: Number(values.amount),
        notes: values.notes,
    };
}

export function createPaymentPayload(values, billIds) {
    return {
        payment_date: values.payment_date,
        bill_ids: billIds,
        notes: values.notes,
    };
}
