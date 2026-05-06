import { DoorOpen, Plus } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import Section from "../../components/ui/Section";
import { BILL_STATUS, HOUSE_STATUS } from "../../constants/app";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import { activeResident } from "../../utils/housing";

export default function HouseDetailModal({ open, house, onClose, onAssign, onVacate, residentOptions }) {
    return (
        <Modal
            open={open}
            title="Detail Rumah"
            description={house ? `Blok ${house.block || "-"} / ${house.house_number}` : "Memuat detail rumah"}
            onClose={onClose}
            size="max-w-6xl"
        >
            {!house ? (
                <LoadingState text="Memuat detail rumah..." />
            ) : (
                <HouseDetailContent house={house} onAssign={onAssign} onVacate={onVacate} residentOptions={residentOptions} />
            )}
        </Modal>
    );
}

function HouseDetailContent({ house, residentOptions, onAssign, onVacate }) {
    const resident = activeResident(house);
    const histories = sortByNewestId(house.house_residents || house.houseResidents || []);

    return (
        <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
                <InfoBox label="Nomor Rumah" value={house.house_number} />
                <InfoBox label="Blok" value={house.block || "-"} />
                <InfoBox label="Status" value={HOUSE_STATUS[house.status]} badgeColor={house.status === "occupied" ? "green" : "amber"} />
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-gray-500">Penghuni Aktif</p>
                    <p className="mt-1 font-semibold text-gray-900">{resident?.full_name || "Belum ada penghuni"}</p>
                </div>

                {house.status === "empty" ? (
                    <Button icon={Plus} onClick={() => onAssign(house)} disabled={residentOptions.length === 0}>
                        Tambah Penghuni ke Rumah
                    </Button>
                ) : (
                    <Button variant="warning" icon={DoorOpen} onClick={() => onVacate(house)}>
                        Keluarkan Penghuni
                    </Button>
                )}
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <ResidentHistory histories={histories} />
                <BillingHistory bills={sortByNewestId(house.bills || [])} payments={sortByNewestId(house.payments || [])} />
            </div>
        </div>
    );
}

function ResidentHistory({ histories }) {
    return (
        <Section title="History Penghuni">
            <div className="space-y-3">
                {histories.length === 0 ? (
                    <p className="text-sm text-gray-500">Belum ada history penghuni.</p>
                ) : (
                    histories.map((history) => (
                        <div key={history.id} className="rounded-lg border border-gray-200 p-4">
                            <p className="font-medium text-gray-900">{history.resident?.full_name || "-"}</p>
                            <p className="mt-1 text-sm text-gray-500">
                                {formatDate(history.start_date)} - {formatDate(history.end_date)}
                            </p>
                            {history.move_out_reason && <p className="mt-2 text-sm text-gray-600">{history.move_out_reason}</p>}
                        </div>
                    ))
                )}
            </div>
        </Section>
    );
}

function BillingHistory({ bills, payments }) {
    return (
        <Section title="History Tagihan & Pembayaran">
            <HistoryList
                title="Tagihan"
                items={bills}
                emptyText="Belum ada tagihan rumah."
                renderLeft={(bill) => (
                    <div>
                        <p>
                            {bill.fee_type?.name || "-"} {bill.month}/{bill.year}
                        </p>
                        <p className="text-xs text-gray-500">{bill.resident?.full_name || "-"}</p>
                    </div>
                )}
                renderRight={(bill) => (
                    <div className="text-right">
                        <p className="font-medium text-gray-900">{formatCurrency(bill.amount)}</p>
                        <Badge color={bill.status === "paid" ? "green" : "red"}>{BILL_STATUS[bill.status] || bill.status}</Badge>
                    </div>
                )}
            />
            <div className="mt-4">
                <HistoryList
                    title="Pembayaran"
                    items={payments}
                    emptyText="Belum ada pembayaran rumah."
                    renderLeft={(payment) => (
                        <div>
                            <p>{formatDate(payment.payment_date)}</p>
                            <p className="text-xs text-gray-500">{payment.resident?.full_name || "-"}</p>
                        </div>
                    )}
                    renderRight={(payment) => formatCurrency(payment.total_amount)}
                />
            </div>
        </Section>
    );
}

function HistoryList({ title, items, emptyText, renderLeft, renderRight }) {
    return (
        <div>
            <p className="mb-2 text-sm font-medium text-gray-900">{title}</p>
            <div className="space-y-2 text-sm">
                {items.slice(0, 6).map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 border-b border-gray-100 pb-2">
                        <div className="min-w-0">{renderLeft(item)}</div>
                        <div className="shrink-0 font-medium text-gray-900">{renderRight(item)}</div>
                    </div>
                ))}
                {items.length === 0 && <p className="text-gray-500">{emptyText}</p>}
            </div>
        </div>
    );
}

function sortByNewestId(items) {
    return [...items].sort((left, right) => Number(right.id || 0) - Number(left.id || 0));
}

function InfoBox({ label, value, badgeColor }) {
    return (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <div className="mt-2">
                {badgeColor ? (
                    <Badge color={badgeColor}>{value || "-"}</Badge>
                ) : (
                    <p className="font-semibold text-gray-900">{value || "-"}</p>
                )}
            </div>
        </div>
    );
}
