import { Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { housesApi, residentsApi } from "../../api/rtApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LoadingState from "../../components/ui/LoadingState";
import PageHeader from "../../components/ui/PageHeader";
import Table from "../../components/ui/Table";
import { useFormState } from "../../hooks/useFormState";
import { getApiData, getApiMessage } from "../../utils/api";
import { compactParams, setFilterValue } from "../../utils/filters";
import { assignInitialValues, houseInitialValues, mapHouseToForm, vacateInitialValues } from "../../utils/formTransforms";
import { validateAssign, validateHouse, validateVacate } from "../../utils/formValidators";
import { getAvailableResidentOptions, getBlockOptions } from "../../utils/housing";
import HouseDetailModal from "./HouseDetailModal";
import { AssignResidentModal, HouseFormModal, VacateResidentModal } from "./HouseFlowModals";
import { getHouseColumns, getHouseFilters } from "./houseTable";

const initialFilters = { search: "", block: "", status: "" };

export default function HousesPage() {
    const houseForm = useFormState(houseInitialValues, validateHouse);
    const assignForm = useFormState(assignInitialValues, validateAssign);
    const vacateForm = useFormState(vacateInitialValues, validateVacate);

    const [filters, setFilters] = useState(initialFilters);
    const [houses, setHouses] = useState([]);
    const [allHouses, setAllHouses] = useState([]);
    const [residents, setResidents] = useState([]);
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [detailHouse, setDetailHouse] = useState(null);
    const [modalMode, setModalMode] = useState("create");
    const [open, setOpen] = useState({ form: false, detail: false, assign: false, vacate: false, confirm: false });
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });

    const setModal = (name, value) => setOpen((current) => ({ ...current, [name]: value }));

    const loadHouses = useCallback(async (nextFilters) => {
        const response = await housesApi.list(compactParams(nextFilters));
        setHouses(getApiData(response));
    }, []);

    const loadOptions = useCallback(async () => {
        const [housesResponse, residentsResponse] = await Promise.all([housesApi.list(), residentsApi.list()]);

        setAllHouses(getApiData(housesResponse));
        setResidents(getApiData(residentsResponse));
    }, []);

    const loadPageData = useCallback(
        async (nextFilters = filters, withOptions = false) => {
            setLoading(true);

            try {
                if (withOptions) {
                    await Promise.all([loadHouses(nextFilters), loadOptions()]);
                } else {
                    await loadHouses(nextFilters);
                }
            } catch (error) {
                setNotice({ type: "error", message: getApiMessage(error, "Data rumah gagal dimuat.") });
            } finally {
                setLoading(false);
                setHasLoaded(true);
            }
        },
        [filters, loadHouses, loadOptions],
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => loadPageData(filters, !hasLoaded), hasLoaded ? 300 : 0);

        return () => window.clearTimeout(timeoutId);
    }, [filters, hasLoaded, loadPageData]);

    const residentOptions = useMemo(() => getAvailableResidentOptions(residents, allHouses), [residents, allHouses]);
    const blockOptions = useMemo(() => getBlockOptions(allHouses), [allHouses]);
    const updateFilter = (name, value) => setFilterValue(setFilters, name, value);
    const refreshAfterAction = () => loadPageData(filters, true);
    const refreshHouseDetail = async (id) => {
        const response = await housesApi.show(id);
        setDetailHouse(getApiData(response));
    };

    const openForm = (mode, house = null) => {
        setSelectedHouse(house);
        houseForm.reset(mode === "edit" ? mapHouseToForm(house) : houseInitialValues);
        setModalMode(mode);
        setModal("form", true);
    };
    const openCreate = () => openForm("create");
    const openEdit = (house) => openForm("edit", house);

    const openResidentFlow = (modal, form, values, house) => {
        setSelectedHouse(house);
        form.reset(values);
        setModal(modal, true);
    };

    const openDetail = async (house) => {
        setSelectedHouse(house);
        setDetailHouse(null);
        setModal("detail", true);

        try {
            await refreshHouseDetail(house.id);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Detail rumah gagal dimuat.") });
            setModal("detail", false);
        }
    };

    const openAssign = (house) => openResidentFlow("assign", assignForm, assignInitialValues, house);
    const openVacate = (house) => openResidentFlow("vacate", vacateForm, vacateInitialValues, house);

    const handleHouseSubmit = async (event) => {
        event.preventDefault();
        if (!houseForm.validateAll()) return;

        setSaving(true);
        setNotice({ type: "", message: "" });

        try {
            if (modalMode === "edit") await housesApi.update(selectedHouse.id, houseForm.values);
            else await housesApi.create(houseForm.values);
            setNotice({
                type: "success",
                message: modalMode === "edit" ? "Data rumah berhasil diperbarui." : "Data rumah berhasil ditambahkan.",
            });
            setModal("form", false);
            await refreshAfterAction();
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Data rumah gagal disimpan.") });
        } finally {
            setSaving(false);
        }
    };

    const handleAssign = async (event) => {
        event.preventDefault();
        if (!assignForm.validateAll() || !selectedHouse) return;

        await runHouseAction("Penghuni berhasil ditambahkan ke rumah.", "Penghuni gagal ditambahkan.", async () => {
            await housesApi.assignResident(selectedHouse.id, {
                resident_id: Number(assignForm.values.resident_id),
                start_date: assignForm.values.start_date,
            });
            setModal("assign", false);
        });
    };

    const handleVacate = async (event) => {
        event.preventDefault();
        if (!vacateForm.validateAll() || !selectedHouse) return;

        await runHouseAction("Penghuni berhasil dikeluarkan dari rumah.", "Penghuni gagal dikeluarkan.", async () => {
            await housesApi.vacateResident(selectedHouse.id, vacateForm.values);
            setModal("vacate", false);
        });
    };

    const runHouseAction = async (successMessage, errorMessage, action) => {
        setActionLoading(true);
        setNotice({ type: "", message: "" });

        try {
            await action();
            setNotice({ type: "success", message: successMessage });
            await refreshAfterAction();
            if (open.detail) await refreshHouseDetail(selectedHouse.id);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, errorMessage) });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedHouse) return;

        await runHouseAction("Data rumah berhasil dihapus.", "Rumah tidak dapat dihapus.", async () => {
            await housesApi.remove(selectedHouse.id);
            setModal("confirm", false);
        });
    };

    const columns = getHouseColumns({
        onDetail: openDetail,
        onEdit: openEdit,
        onAssign: openAssign,
        onVacate: openVacate,
        onDelete: (house) => {
            setSelectedHouse(house);
            setModal("confirm", true);
        },
    });

    if (loading && !hasLoaded) {
        return <LoadingState text="Memuat data rumah..." />;
    }

    return (
        <div>
            <PageHeader title="Data Rumah" description="Pantau status hunian, penghuni aktif, dan seluruh history rumah." />

            <div className="mb-4">
                <Alert type={notice.type || "info"}>{notice.message}</Alert>
            </div>

            <Table
                columns={columns}
                data={houses}
                emptyText="Belum ada rumah terdaftar."
                serverSide
                searchValue={filters.search}
                onSearchChange={(value) => updateFilter("search", value)}
                actions={
                    <Button icon={Plus} onClick={openCreate}>
                        Tambah Rumah
                    </Button>
                }
                filters={getHouseFilters(filters, updateFilter, blockOptions)}
                loading={loading && hasLoaded}
                loadingText="Memuat data rumah..."
            />

            <HouseFormModal
                open={open.form}
                mode={modalMode}
                form={houseForm}
                saving={saving}
                onClose={() => setModal("form", false)}
                onSubmit={handleHouseSubmit}
            />
            <HouseDetailModal
                open={open.detail}
                house={detailHouse}
                residentOptions={residentOptions}
                onClose={() => setModal("detail", false)}
                onAssign={openAssign}
                onVacate={openVacate}
            />
            <AssignResidentModal
                open={open.assign}
                selectedHouse={selectedHouse}
                form={assignForm}
                residentOptions={residentOptions}
                loading={actionLoading}
                onClose={() => setModal("assign", false)}
                onSubmit={handleAssign}
            />
            <VacateResidentModal
                open={open.vacate}
                selectedHouse={selectedHouse}
                form={vacateForm}
                loading={actionLoading}
                onClose={() => setModal("vacate", false)}
                onSubmit={handleVacate}
            />

            <ConfirmDialog
                open={open.confirm}
                title="Hapus rumah?"
                message="Rumah hanya dapat dihapus jika belum punya penghuni, tagihan, atau pembayaran."
                loading={actionLoading}
                confirmLabel="Hapus Rumah"
                onClose={() => setModal("confirm", false)}
                onConfirm={handleDelete}
            />
        </div>
    );
}
