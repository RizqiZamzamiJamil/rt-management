import Button from "../../components/ui/Button";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import { formatCategoryLabel } from "../../utils/formatCategory";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import ExpenseForm from "./ExpenseForm";

export function ExpenseFormModal({ open, mode, form, saving, onClose, onSubmit }) {
    return (
        <Modal
            open={open}
            title={mode === "edit" ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
            description="Field bertanda bintang wajib diisi."
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={saving}>
                        Batal
                    </Button>
                    <Button type="submit" form="expense-form" disabled={saving}>
                        {saving ? "Menyimpan..." : "Simpan Pengeluaran"}
                    </Button>
                </>
            }
        >
            <form id="expense-form" onSubmit={onSubmit}>
                <ExpenseForm form={form} />
            </form>
        </Modal>
    );
}

export function ExpenseDetailModal({ open, expense, onClose }) {
    return (
        <Modal open={open} title="Detail Pengeluaran" description={expense?.title || "Memuat detail"} onClose={onClose} size="max-w-xl">
            {!expense ? (
                <LoadingState text="Memuat detail pengeluaran..." />
            ) : (
                <div className="space-y-3 text-sm">
                    <InfoRow label="Tanggal" value={formatDate(expense.expense_date)} />
                    <InfoRow label="Kategori" value={formatCategoryLabel(expense.category)} />
                    <InfoRow label="Nominal" value={formatCurrency(expense.amount)} />
                    <InfoRow label="Deskripsi" value={expense.description || "-"} />
                </div>
            )}
        </Modal>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-2">
            <span className="text-gray-500">{label}</span>
            <span className="max-w-xs text-right font-medium text-gray-900">{value || "-"}</span>
        </div>
    );
}
