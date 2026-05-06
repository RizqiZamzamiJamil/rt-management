import { ArrowRightLeft } from "lucide-react";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";
import Modal from "../../components/ui/Modal";
import HouseForm from "./HouseForm";

export function HouseFormModal({ open, mode, form, saving, onClose, onSubmit }) {
    return (
        <Modal
            open={open}
            title={mode === "edit" ? "Edit Rumah" : "Tambah Rumah"}
            description="Isi identitas rumah dan status awalnya."
            onClose={onClose}
            footer={<ModalFooter onClose={onClose} loading={saving} form="house-form" />}
        >
            <form id="house-form" onSubmit={onSubmit}>
                <HouseForm form={form} />
            </form>
        </Modal>
    );
}

export function AssignResidentModal({ open, selectedHouse, form, residentOptions, loading, onClose, onSubmit }) {
    return (
        <Modal
            open={open}
            title="Tambah Penghuni ke Rumah"
            description={selectedHouse ? `Rumah ${selectedHouse.house_number} akan mulai dihuni.` : ""}
            onClose={onClose}
            size="max-w-lg"
            footer={<ModalFooter onClose={onClose} loading={loading} form="assign-form" />}
        >
            <form id="assign-form" onSubmit={onSubmit} className="space-y-3">
                <FormField
                    name="resident_id"
                    type="select"
                    label="Pilih Penghuni"
                    placeholder="Pilih penghuni yang belum aktif di rumah lain"
                    required
                    value={form.values.resident_id}
                    options={residentOptions}
                    error={form.getError("resident_id")}
                    onChange={(value) => form.updateField("resident_id", value)}
                />
                <FormField
                    name="start_date"
                    type="date"
                    label="Tanggal Mulai Tinggal"
                    required
                    value={form.values.start_date}
                    error={form.getError("start_date")}
                    onChange={(value) => form.updateField("start_date", value)}
                />
            </form>
        </Modal>
    );
}

export function VacateResidentModal({ open, selectedHouse, form, loading, onClose, onSubmit }) {
    return (
        <Modal
            open={open}
            title="Keluarkan Penghuni"
            description={selectedHouse ? `Rumah ${selectedHouse.house_number} akan diset kosong.` : ""}
            onClose={onClose}
            size="max-w-lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Batal
                    </Button>
                    <Button type="submit" form="vacate-form" variant="warning" icon={ArrowRightLeft} disabled={loading}>
                        {loading ? "Menyimpan..." : "Keluarkan"}
                    </Button>
                </>
            }
        >
            <form id="vacate-form" onSubmit={onSubmit} className="space-y-3">
                <FormField
                    name="end_date"
                    type="date"
                    label="Tanggal Keluar"
                    required
                    value={form.values.end_date}
                    error={form.getError("end_date")}
                    onChange={(value) => form.updateField("end_date", value)}
                />
                <FormField
                    name="move_out_reason"
                    type="textarea"
                    label="Alasan Keluar"
                    placeholder="Contoh: Masa kontrak selesai"
                    value={form.values.move_out_reason}
                    error={form.getError("move_out_reason")}
                    onChange={(value) => form.updateField("move_out_reason", value)}
                />
            </form>
        </Modal>
    );
}

function ModalFooter({ onClose, loading, form }) {
    return (
        <>
            <Button variant="secondary" onClick={onClose} disabled={loading}>
                Batal
            </Button>
            <Button type="submit" form={form} disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan"}
            </Button>
        </>
    );
}
