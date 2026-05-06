import { Eye, Pencil, Trash2, UserRound } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { GENDER_LABELS, MARITAL_STATUS, RESIDENT_STATUS } from "../../constants/app";

export function getResidentColumns({ onDetail, onEdit, onDelete }) {
    return [
        {
            key: "resident",
            label: "Penghuni",
            render: (resident) => (
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                        <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{resident.full_name}</p>
                        <p className="text-xs text-gray-500">{resident.phone_number}</p>
                    </div>
                </div>
            ),
        },
        {
            key: "profile",
            label: "Profil",
            render: (resident) => (
                <div className="space-y-1">
                    <p>{GENDER_LABELS[resident.gender] || "-"}</p>
                    <p className="text-xs text-gray-500">{MARITAL_STATUS[resident.marital_status] || "-"}</p>
                </div>
            ),
        },
        {
            key: "status",
            label: "Status",
            render: (resident) => (
                <Badge color={resident.resident_status === "permanent" ? "green" : "amber"}>
                    {RESIDENT_STATUS[resident.resident_status] || resident.resident_status}
                </Badge>
            ),
        },
        {
            key: "ktp",
            label: "KTP",
            render: (resident) => (resident.ktp_photo ? <Badge color="cyan">Tersedia</Badge> : <Badge>Tidak ada</Badge>),
        },
        {
            key: "actions",
            label: "Aksi",
            render: (resident) => (
                <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="secondary" icon={Eye} onClick={() => onDetail(resident)}>
                        Detail
                    </Button>
                    <Button size="sm" variant="secondary" icon={Pencil} onClick={() => onEdit(resident)}>
                        Edit
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(resident)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];
}

export function getResidentFilters(filters, updateFilter) {
    return [
        ["resident_status", "Status", RESIDENT_STATUS],
        ["gender", "Gender", GENDER_LABELS],
        ["marital_status", "Status Nikah", MARITAL_STATUS],
    ].map(([key, label, source]) => ({
        key,
        label,
        value: filters[key],
        onChange: (value) => updateFilter(key, value),
        options: Object.entries(source).map(([value, optionLabel]) => ({ value, label: optionLabel })),
    }));
}
