import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { residentsApi } from "../../api/rtApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import Table from "../../components/ui/Table";
import { useFormState } from "../../hooks/useFormState";
import { getApiData, getApiMessage } from "../../utils/api";
import { getStorageUrl } from "../../utils/assets";
import { compactParams, setFilterValue } from "../../utils/filters";
import { createResidentPayload, mapResidentToForm, residentInitialValues } from "../../utils/formTransforms";
import { validateResident } from "../../utils/formValidators";
import ResidentDetailModal from "./ResidentDetailModal";
import ResidentForm from "./ResidentForm";
import { getResidentColumns, getResidentFilters } from "./residentTable";

const initialFilters = { search: "", resident_status: "", gender: "", marital_status: "" };

export default function ResidentsPage() {
    const form = useFormState(residentInitialValues, validateResident);
    const [filters, setFilters] = useState(initialFilters);
    const [residents, setResidents] = useState([]);
    const [selectedResident, setSelectedResident] = useState(null);
    const [detailResident, setDetailResident] = useState(null);
    const [modalMode, setModalMode] = useState("create");
    const [formOpen, setFormOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });

    const fetchResidents = useCallback(
        async (nextFilters = filters) => {
            setLoading(true);

            try {
                const response = await residentsApi.list(compactParams(nextFilters));
                setResidents(getApiData(response));
            } catch (error) {
                setNotice({ type: "error", message: getApiMessage(error, "Data penghuni gagal dimuat.") });
            } finally {
                setLoading(false);
                setHasLoaded(true);
            }
        },
        [filters],
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => fetchResidents(filters), hasLoaded ? 300 : 0);

        return () => window.clearTimeout(timeoutId);
    }, [filters, fetchResidents, hasLoaded]);

    const updateFilter = (name, value) => setFilterValue(setFilters, name, value);

    const openCreate = () => {
        setSelectedResident(null);
        form.reset(residentInitialValues);
        setModalMode("create");
        setFormOpen(true);
    };

    const openEdit = (resident) => {
        setSelectedResident(resident);
        form.reset(mapResidentToForm(resident));
        setModalMode("edit");
        setFormOpen(true);
    };

    const openDetail = async (resident) => {
        setSelectedResident(resident);
        setDetailResident(null);
        setDetailOpen(true);

        try {
            const response = await residentsApi.show(resident.id);
            setDetailResident(getApiData(response));
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Detail penghuni gagal dimuat.") });
            setDetailOpen(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.validateAll()) return;

        setSaving(true);
        setNotice({ type: "", message: "" });

        try {
            const payload = createResidentPayload(form.values, modalMode);

            if (modalMode === "edit") {
                await residentsApi.update(selectedResident.id, payload);
            } else {
                await residentsApi.create(payload);
            }

            setNotice({
                type: "success",
                message: modalMode === "edit" ? "Data penghuni berhasil diperbarui." : "Data penghuni berhasil ditambahkan.",
            });
            setFormOpen(false);
            await fetchResidents(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Data penghuni gagal disimpan.") });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedResident) return;

        setDeleting(true);
        setNotice({ type: "", message: "" });

        try {
            await residentsApi.remove(selectedResident.id);
            setNotice({ type: "success", message: "Data penghuni berhasil dihapus." });
            setConfirmOpen(false);
            await fetchResidents(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Penghuni tidak dapat dihapus karena sudah memiliki relasi.") });
        } finally {
            setDeleting(false);
        }
    };

    const columns = getResidentColumns({
        onDetail: openDetail,
        onEdit: openEdit,
        onDelete: (resident) => {
            setSelectedResident(resident);
            setConfirmOpen(true);
        },
    });
    const existingKtpUrl = modalMode === "edit" && selectedResident?.ktp_photo ? getStorageUrl(selectedResident.ktp_photo) : "";

    if (loading && !hasLoaded) {
        return <LoadingState text="Memuat data penghuni..." />;
    }

    return (
        <div>
            <PageHeader title="Data Penghuni" description="Kelola identitas penghuni, foto KTP, dan riwayat hunian warga." />

            <div className="mb-4">
                <Alert type={notice.type || "info"}>{notice.message}</Alert>
            </div>

            <Table
                columns={columns}
                data={residents}
                emptyText="Belum ada penghuni terdaftar."
                serverSide
                searchValue={filters.search}
                onSearchChange={(value) => updateFilter("search", value)}
                actions={
                    <Button icon={Plus} onClick={openCreate}>
                        Tambah Penghuni
                    </Button>
                }
                filters={getResidentFilters(filters, updateFilter)}
                loading={loading && hasLoaded}
                loadingText="Memuat data penghuni..."
            />

            <Modal
                open={formOpen}
                title={modalMode === "edit" ? "Edit Penghuni" : "Tambah Penghuni"}
                description="Isi data sesuai identitas warga. Field bertanda bintang wajib diisi."
                onClose={() => setFormOpen(false)}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>
                            Batal
                        </Button>
                        <Button type="submit" form="resident-form" disabled={saving}>
                            {saving ? "Menyimpan..." : "Simpan"}
                        </Button>
                    </>
                }
            >
                <form id="resident-form" onSubmit={handleSubmit}>
                    <ResidentForm form={form} existingKtpUrl={existingKtpUrl} />
                </form>
            </Modal>

            <ResidentDetailModal
                open={detailOpen}
                resident={detailResident}
                selectedResident={selectedResident}
                onClose={() => setDetailOpen(false)}
            />

            <ConfirmDialog
                open={confirmOpen}
                title="Hapus penghuni?"
                message="Penghuni hanya bisa dihapus jika belum punya relasi atau history."
                loading={deleting}
                confirmLabel="Hapus Penghuni"
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
}
