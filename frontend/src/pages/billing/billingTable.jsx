import { CreditCard, Eye, Pencil, Trash2 } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { BILLING_TYPE, BILL_STATUS, MONTHS } from "../../constants/app";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export function getBillColumns({ selectedBillIds = [], onToggleSelect, onDetail, onEdit, onPayment, onDelete }) {
    return [
        {
            key: "select",
            label: "Pilih",
            className: "w-px whitespace-nowrap px-6 py-3 text-center font-medium",
            cellClassName: "w-px whitespace-nowrap px-6 py-4 text-center align-top",
            render: (bill) => (
                <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-default-medium bg-neutral-secondary-medium text-brand focus:ring-brand"
                    checked={selectedBillIds.includes(bill.id)}
                    disabled={bill.status !== "unpaid"}
                    aria-label={`Pilih tagihan ${bill.fee_type?.name || ""}`}
                    onChange={(event) => onToggleSelect?.(bill, event.target.checked)}
                />
            ),
        },
        {
            key: "house",
            label: "Rumah & Penghuni",
            render: (bill) => (
                <div>
                    <p className="font-medium text-gray-900">
                        Blok {bill.house?.block || "-"} / {bill.house?.house_number}
                    </p>
                    <p className="text-xs text-gray-500">{bill.resident?.full_name || "-"}</p>
                </div>
            ),
        },
        {
            key: "fee",
            label: "Iuran",
            render: (bill) => (
                <div>
                    <p>{bill.fee_type?.name || "-"}</p>
                    <p className="text-xs text-gray-500">
                        {MONTHS.find((month) => month.value === bill.month)?.label} {bill.year}
                    </p>
                </div>
            ),
        },
        { key: "amount", label: "Nominal", render: (bill) => formatCurrency(bill.amount) },
        {
            key: "status",
            label: "Status",
            render: (bill) => (
                <div className="space-y-1">
                    <Badge color={bill.status === "paid" ? "green" : "red"}>{BILL_STATUS[bill.status]}</Badge>
                    <div>
                        <Badge color={bill.billing_type === "auto" ? "cyan" : "amber"}>{BILLING_TYPE[bill.billing_type]}</Badge>
                    </div>
                </div>
            ),
        },
        {
            key: "actions",
            label: "Aksi",
            render: (bill) => (
                <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="secondary" icon={Eye} onClick={() => onDetail(bill)}>
                        Detail
                    </Button>
                    {bill.status === "unpaid" && (
                        <>
                            <Button size="sm" variant="secondary" icon={Pencil} onClick={() => onEdit(bill)}>
                                Edit
                            </Button>
                            <Button size="sm" variant="success" icon={CreditCard} onClick={() => onPayment(bill)}>
                                Bayar
                            </Button>
                            <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(bill)}>
                                Hapus
                            </Button>
                        </>
                    )}
                </div>
            ),
        },
    ];
}

export function getPaymentColumns({ onDetail, onDelete }) {
    return [
        {
            key: "payment",
            label: "Pembayaran",
            render: (payment) => (
                <div>
                    <p className="font-medium text-gray-900">{formatDate(payment.payment_date)}</p>
                    <p className="text-xs text-gray-500">{payment.resident?.full_name || "-"}</p>
                </div>
            ),
        },
        { key: "house", label: "Rumah", render: (payment) => `Blok ${payment.house?.block || "-"} / ${payment.house?.house_number}` },
        { key: "total_amount", label: "Total", render: (payment) => formatCurrency(payment.total_amount) },
        {
            key: "actions",
            label: "Aksi",
            render: (payment) => (
                <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="secondary" icon={Eye} onClick={() => onDetail(payment)}>
                        Detail
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(payment)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];
}

export function getBillFilters(filters, updateFilter, feeTypes) {
    return [
        {
            key: "status",
            label: "Status",
            value: filters.status,
            onChange: (value) => updateFilter("status", value),
            options: [
                { value: "unpaid", label: "Belum lunas" },
                { value: "paid", label: "Lunas" },
            ],
        },
        {
            key: "billing_type",
            label: "Tipe",
            value: filters.billing_type,
            onChange: (value) => updateFilter("billing_type", value),
            options: [
                { value: "auto", label: "Otomatis" },
                { value: "manual", label: "Manual" },
            ],
        },
        {
            key: "fee_type_id",
            label: "Jenis",
            value: filters.fee_type_id,
            onChange: (value) => updateFilter("fee_type_id", value),
            options: feeTypes.map((feeType) => ({ value: feeType.id, label: feeType.name })),
        },
    ];
}
