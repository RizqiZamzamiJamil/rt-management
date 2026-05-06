import { CreditCard } from "lucide-react";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import Section from "../../components/ui/Section";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import BillForm from "./BillForm";

export function BillFormModal({ open, mode, form, houses, feeTypes, saving, onClose, onSubmit, onHouseChange }) {
    return (
        <Modal
            open={open}
            title={mode === "edit" ? "Edit Tagihan" : "Tambah Tagihan Manual"}
            description="Tagihan manual hanya bisa dibuat untuk penghuni aktif pada rumah terkait."
            onClose={onClose}
            size="max-w-3xl"
            footer={<SaveFooter onClose={onClose} saving={saving} form="bill-form" label="Simpan Tagihan" />}
        >
            <form id="bill-form" onSubmit={onSubmit}>
                <BillForm form={form} houses={houses} feeTypes={feeTypes} onHouseChange={onHouseChange} />
            </form>
        </Modal>
    );
}

export function PaymentFormModal({ open, form, bills, total, saving, onClose, onSubmit }) {
    return (
        <Modal
            open={open}
            title="Catat Pembayaran"
            description="Backend akan menghitung total berdasarkan tagihan terpilih."
            onClose={onClose}
            size="max-w-2xl"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={saving}>
                        Batal
                    </Button>
                    <Button type="submit" form="payment-form" icon={CreditCard} disabled={saving}>
                        {saving ? "Menyimpan..." : "Simpan Pembayaran"}
                    </Button>
                </>
            }
        >
            <form id="payment-form" onSubmit={onSubmit} className="space-y-3">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-gray-900">{bills.length} tagihan dipilih</p>
                        <p className="text-sm font-semibold text-cyan-800">{formatCurrency(total)}</p>
                    </div>
                </div>
                <FormField
                    name="payment_date"
                    type="date"
                    label="Tanggal Pembayaran"
                    required
                    value={form.values.payment_date}
                    error={form.getError("payment_date")}
                    onChange={(value) => form.updateField("payment_date", value)}
                />
                <FormField
                    name="payment_notes"
                    type="textarea"
                    label="Catatan"
                    placeholder="Catatan pembayaran"
                    value={form.values.notes}
                    error={form.getError("notes")}
                    onChange={(value) => form.updateField("notes", value)}
                />
            </form>
        </Modal>
    );
}

export function BillDetailModal({ open, bill, onClose }) {
    return (
        <Modal
            open={open}
            title="Detail Tagihan"
            description={bill ? `Tagihan #${bill.id}` : "Memuat detail"}
            onClose={onClose}
            size="max-w-2xl"
        >
            {!bill ? (
                <LoadingState text="Memuat detail tagihan..." />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    <InfoBox label="Rumah" value={bill.house?.house_number} />
                    <InfoBox label="Penghuni" value={bill.resident?.full_name} />
                    <InfoBox label="Jenis Iuran" value={bill.fee_type?.name} />
                    <InfoBox label="Periode" value={`${bill.month}/${bill.year}`} />
                    <InfoBox label="Nominal" value={formatCurrency(bill.amount)} />
                    <InfoBox label="Catatan" value={bill.notes || "-"} />
                </div>
            )}
        </Modal>
    );
}

export function PaymentDetailModal({ open, payment, onClose }) {
    return (
        <Modal
            open={open}
            title="Detail Pembayaran"
            description={payment ? `Pembayaran #${payment.id}` : "Memuat detail"}
            onClose={onClose}
            size="max-w-3xl"
        >
            {!payment ? (
                <LoadingState text="Memuat detail pembayaran..." />
            ) : (
                <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <InfoBox label="Tanggal" value={formatDate(payment.payment_date)} />
                        <InfoBox label="Total" value={formatCurrency(payment.total_amount)} />
                        <InfoBox label="Penghuni" value={payment.resident?.full_name} />
                    </div>
                    <Section title="Rincian Tagihan">
                        <div className="space-y-3">
                            {(payment.payment_details || []).map((detail) => (
                                <div
                                    key={detail.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm"
                                >
                                    <span>
                                        {detail.bill?.fee_type?.name || "-"} {detail.bill?.month}/{detail.bill?.year}
                                    </span>
                                    <span className="font-semibold text-gray-900">{formatCurrency(detail.amount)}</span>
                                </div>
                            ))}
                        </div>
                    </Section>
                </div>
            )}
        </Modal>
    );
}

function SaveFooter({ onClose, saving, form, label }) {
    return (
        <>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
                Batal
            </Button>
            <Button type="submit" form={form} disabled={saving}>
                {saving ? "Menyimpan..." : label}
            </Button>
        </>
    );
}

function InfoBox({ label, value }) {
    return (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-medium uppercase text-gray-500">{label}</p>
            <p className="mt-2 text-sm font-semibold text-gray-900">{value || "-"}</p>
        </div>
    );
}
