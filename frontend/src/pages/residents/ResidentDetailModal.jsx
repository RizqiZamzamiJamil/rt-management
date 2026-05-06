import { IdCard } from "lucide-react";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import Section from "../../components/ui/Section";
import { GENDER_LABELS, MARITAL_STATUS, RESIDENT_STATUS } from "../../constants/app";
import { getStorageUrl } from "../../utils/assets";
import { formatDate } from "../../utils/formatDate";
import Badge from "../../components/ui/Badge";

export default function ResidentDetailModal({ open, resident, selectedResident, onClose }) {
    return (
        <Modal
            open={open}
            title="Detail Penghuni"
            description={resident?.full_name || selectedResident?.full_name}
            onClose={onClose}
            size="max-w-4xl"
        >
            {!resident ? (
                <LoadingState text="Memuat detail penghuni..." />
            ) : (
                <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                    <ResidentProfile resident={resident} />
                    <ResidentHistories resident={resident} />
                </div>
            )}
        </Modal>
    );
}

function ResidentProfile({ resident }) {
    return (
        <div>
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                {resident.ktp_photo ? (
                    <img
                        src={getStorageUrl(resident.ktp_photo)}
                        alt={`KTP ${resident.full_name}`}
                        className="aspect-video w-full object-cover"
                    />
                ) : (
                    <div className="flex aspect-video items-center justify-center text-gray-400">
                        <IdCard className="h-12 w-12" />
                    </div>
                )}
            </div>

            <div className="mt-4 space-y-2 text-sm">
                <InfoRow label="Telepon" value={resident.phone_number} />
                <InfoRow label="Gender" value={GENDER_LABELS[resident.gender]} />
                <InfoRow label="Status" value={RESIDENT_STATUS[resident.resident_status]} />
                <InfoRow label="Status Nikah" value={MARITAL_STATUS[resident.marital_status]} />
                <InfoRow label="Pekerjaan" value={resident.occupation || "-"} />
            </div>
        </div>
    );
}

function ResidentHistories({ resident }) {
    const histories = sortByNewestId(resident.house_residents || []);
    const bills = sortByNewestId(resident.bills || []);

    return (
        <div className="space-y-5">
            <Section title="History Hunian">
                <div className="space-y-3">
                    {histories.length === 0 ? (
                        <p className="text-sm text-gray-500">Belum ada history hunian.</p>
                    ) : (
                        histories.map((history) => (
                            <div key={history.id} className="rounded-lg border border-gray-200 p-4">
                                <p className="font-medium text-gray-900">
                                    Blok {history.house?.block || "-"} / {history.house?.house_number || "-"}
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    {formatDate(history.start_date)} - {formatDate(history.end_date)}
                                </p>
                                {history.move_out_reason && <p className="mt-2 text-sm text-gray-600">{history.move_out_reason}</p>}
                            </div>
                        ))
                    )}
                </div>
            </Section>

            <Section title="Riwayat Tagihan">
                <div className="space-y-2 text-sm">
                    {bills.slice(0, 6).map((bill) => (
                        <div key={bill.id} className="flex items-center justify-between gap-3 border-b border-gray-100 pb-2">
                            <span>
                                {bill.fee_type?.name || "-"} {bill.month}/{bill.year}
                            </span>
                            <Badge color={bill.status === "paid" ? "green" : "red"}>
                                {bill.status === "paid" ? "Lunas" : "Belum lunas"}
                            </Badge>
                        </div>
                    ))}

                    {bills.length === 0 && <p className="text-gray-500">Belum ada tagihan.</p>}
                </div>
            </Section>
        </div>
    );
}

function sortByNewestId(items) {
    return [...items].sort((left, right) => Number(right.id || 0) - Number(left.id || 0));
}

function InfoRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-2">
            <span className="text-gray-500">{label}</span>
            <span className="text-right font-medium text-gray-900">{value || "-"}</span>
        </div>
    );
}
