import { DoorOpen, Eye, Home, Pencil, Plus, Trash2 } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { HOUSE_STATUS } from "../../constants/app";
import { activeResident } from "../../utils/housing";

export function getHouseColumns({ onDetail, onEdit, onAssign, onVacate, onDelete }) {
    return [
        {
            key: "house",
            label: "Rumah",
            render: (house) => (
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Home className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">
                            Blok {house.block || "-"} / {house.house_number}
                        </p>
                        <p className="text-xs text-gray-500">{house.address || "-"}</p>
                    </div>
                </div>
            ),
        },
        {
            key: "status",
            label: "Status",
            render: (house) => (
                <Badge color={house.status === "occupied" ? "green" : "amber"}>{HOUSE_STATUS[house.status] || house.status}</Badge>
            ),
        },
        { key: "resident", label: "Penghuni Aktif", render: (house) => activeResident(house)?.full_name || "-" },
        {
            key: "actions",
            label: "Aksi",
            render: (house) => (
                <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="secondary" icon={Eye} onClick={() => onDetail(house)}>
                        Detail
                    </Button>
                    <Button size="sm" variant="secondary" icon={Pencil} onClick={() => onEdit(house)}>
                        Edit
                    </Button>
                    {house.status === "empty" ? (
                        <Button size="sm" variant="success" icon={Plus} onClick={() => onAssign(house)}>
                            Isi
                        </Button>
                    ) : (
                        <Button size="sm" variant="warning" icon={DoorOpen} onClick={() => onVacate(house)}>
                            Keluarkan
                        </Button>
                    )}
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(house)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];
}

export function getHouseFilters(filters, updateFilter, blockOptions) {
    return [
        { key: "block", label: "Blok", value: filters.block, onChange: (value) => updateFilter("block", value), options: blockOptions },
        {
            key: "status",
            label: "Status",
            value: filters.status,
            onChange: (value) => updateFilter("status", value),
            options: Object.entries(HOUSE_STATUS).map(([value, label]) => ({ value, label })),
        },
    ];
}
