import { CreditCard, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { billsApi, feeTypesApi, housesApi, paymentsApi } from "../../api/rtApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LoadingState from "../../components/ui/LoadingState";
import PageHeader from "../../components/ui/PageHeader";
import PeriodFilter from "../../components/ui/PeriodFilter";
import Table from "../../components/ui/Table";
import { useFormState } from "../../hooks/useFormState";
import { getApiData, getApiMessage } from "../../utils/api";
import { compactParams, setFilterValue } from "../../utils/filters";
import { createBillPayload, createPaymentPayload, getBillInitialValues, getPaymentInitialValues, mapBillToForm } from "../../utils/formTransforms";
import { validateBill, validatePayment } from "../../utils/formValidators";
import { activeResident, getOccupiedHouses } from "../../utils/housing";
import { BillDetailModal, BillFormModal, PaymentDetailModal, PaymentFormModal } from "./BillingModals";
import { getBillColumns, getBillFilters, getPaymentColumns } from "./billingTable";

const now = new Date();
const initialFilters = { month: now.getMonth() + 1, year: now.getFullYear(), search: "", status: "", billing_type: "", fee_type_id: "" };
const initialBillValues = getBillInitialValues(initialFilters);
const initialPaymentValues = getPaymentInitialValues();
const billingTabs = [["bills", "Tagihan"], ["payments", "Riwayat Pembayaran"]];

export default function BillingPage() {
    const billForm = useFormState(initialBillValues, validateBill);
    const paymentForm = useFormState(initialPaymentValues, validatePayment);
    const [activeTab, setActiveTab] = useState("bills");
    const [filters, setFilters] = useState(initialFilters);
    const [bills, setBills] = useState([]);
    const [payments, setPayments] = useState([]);
    const [houses, setHouses] = useState([]);
    const [feeTypes, setFeeTypes] = useState([]);
    const [paymentBills, setPaymentBills] = useState([]);
    const [selectedBillIds, setSelectedBillIds] = useState([]);
    const [selectedBill, setSelectedBill] = useState(null);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [detailBill, setDetailBill] = useState(null);
    const [detailPayment, setDetailPayment] = useState(null);
    const [billModalMode, setBillModalMode] = useState("create");
    const [open, setOpen] = useState({ billForm: false, payment: false, billDetail: false, paymentDetail: false, confirm: false });
    const [confirmType, setConfirmType] = useState("");
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });

    const setModal = (name, value) => setOpen((current) => ({ ...current, [name]: value }));

    const fetchData = useCallback(
        async (nextFilters = filters, withOptions = false) => {
            setLoading(true);
            const billParams = compactParams(nextFilters);
            const paymentParams = compactParams({ month: nextFilters.month, year: nextFilters.year, search: nextFilters.search });

            try {
                const requests = [billsApi.list(billParams), paymentsApi.list(paymentParams)];
                if (withOptions) requests.push(housesApi.list(), feeTypesApi.list());

                const [billResponse, paymentResponse, houseResponse, feeResponse] = await Promise.all(requests);

                setBills(getApiData(billResponse));
                setPayments(getApiData(paymentResponse));
                if (houseResponse) setHouses(getApiData(houseResponse));
                if (feeResponse) setFeeTypes(getApiData(feeResponse));
            } catch (error) {
                setNotice({ type: "error", message: getApiMessage(error, "Data tagihan gagal dimuat.") });
            } finally {
                setLoading(false);
                setHasLoaded(true);
            }
        },
        [filters],
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => fetchData(filters, !hasLoaded), hasLoaded ? 300 : 0);

        return () => window.clearTimeout(timeoutId);
    }, [fetchData, filters, hasLoaded]);

    const occupiedHouses = useMemo(() => getOccupiedHouses(houses), [houses]);
    const selectedTotal = useMemo(() => paymentBills.reduce((total, bill) => total + Number(bill.amount || 0), 0), [paymentBills]);
    const selectedBills = useMemo(() => bills.filter((bill) => selectedBillIds.includes(bill.id)), [bills, selectedBillIds]);
    const isPaymentConfirm = confirmType === "payment";
    const updateFilter = (name, value) => setFilterValue(setFilters, name, value, ["month", "year"]);
    const tableProps = {
        serverSide: true,
        searchValue: filters.search,
        onSearchChange: (value) => updateFilter("search", value),
        loading: loading && hasLoaded,
    };

    const handleHouseChange = (value) => {
        const house = occupiedHouses.find((item) => String(item.id) === String(value));
        const resident = activeResident(house);
        const nextValues = { ...billForm.values, house_id: value, resident_id: resident ? String(resident.id) : "" };

        billForm.setValues(nextValues);
        billForm.setTouched((current) => ({ ...current, house_id: true, resident_id: true }));
        billForm.setErrors(validateBill(nextValues));
    };

    const openBillForm = (mode, bill = null) => {
        setSelectedBill(bill);
        billForm.reset(mode === "edit" ? mapBillToForm(bill) : getBillInitialValues(filters));
        setBillModalMode(mode);
        setModal("billForm", true);
    };
    const openCreateBill = () => openBillForm("create");
    const openEditBill = (bill) => openBillForm("edit", bill);

    const handleBillSubmit = async (event) => {
        event.preventDefault();
        if (!billForm.validateAll()) return;

        setSaving(true);
        setNotice({ type: "", message: "" });

        try {
            const payload = createBillPayload(billForm.values);
            if (billModalMode === "edit") await billsApi.update(selectedBill.id, payload);
            else await billsApi.create(payload);
            setNotice({
                type: "success",
                message: billModalMode === "edit" ? "Tagihan berhasil diperbarui." : "Tagihan manual berhasil dibuat.",
            });
            setModal("billForm", false);
            await fetchData(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Tagihan gagal disimpan.") });
        } finally {
            setSaving(false);
        }
    };

    const handleGenerate = async () => {
        if (filters.month === "" || filters.year === "") {
            setNotice({ type: "warning", message: "Pilih bulan dan tahun sebelum generate otomatis." });
            return;
        }

        await runAction("Generate tagihan gagal.", async () => {
            const response = await billsApi.generateAuto({ month: Number(filters.month), year: Number(filters.year) });
            const result = getApiData(response);
            setNotice({
                type: "success",
                message: `Generate selesai. Dibuat ${result.created_count} tagihan, dilewati ${result.skipped_count} duplikat.`,
            });
        });
    };

    const openDetail = async (item, modalName, setter, request, message) => {
        setter(null);
        setModal(modalName, true);
        try {
            const response = await request(item.id);
            setter(getApiData(response));
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, message) });
            setModal(modalName, false);
        }
    };
    const openBillDetail = (bill) => openDetail(bill, "billDetail", setDetailBill, billsApi.show, "Detail tagihan gagal dimuat.");
    const openPaymentDetail = (payment) =>
        openDetail(payment, "paymentDetail", setDetailPayment, paymentsApi.show, "Detail pembayaran gagal dimuat.");

    const openPayment = (bill) => openPaymentForBills([bill]);
    const openSelectedPayment = () => openPaymentForBills(selectedBills);

    const openPaymentForBills = (nextBills) => {
        const unpaidBills = nextBills.filter((bill) => bill.status === "unpaid");

        if (unpaidBills.length === 0) {
            setNotice({ type: "warning", message: "Pilih tagihan belum lunas terlebih dahulu." });
            return;
        }

        const firstBill = unpaidBills[0];
        const hasDifferentHouse = unpaidBills.some((bill) => bill.house_id !== firstBill.house_id);
        const hasDifferentResident = unpaidBills.some((bill) => bill.resident_id !== firstBill.resident_id);

        if (hasDifferentHouse || hasDifferentResident) {
            setNotice({ type: "warning", message: "Pembayaran terpilih harus berasal dari rumah dan penghuni yang sama." });
            return;
        }

        setPaymentBills(unpaidBills);
        paymentForm.reset(getPaymentInitialValues());
        setModal("payment", true);
    };

    const toggleBillSelection = (bill, checked) => {
        setSelectedBillIds((current) => {
            if (checked) return [...new Set([...current, bill.id])];
            return current.filter((id) => id !== bill.id);
        });
    };

    const handlePaymentSubmit = async (event) => {
        event.preventDefault();
        if (!paymentForm.validateAll()) return;

        setSaving(true);
        setNotice({ type: "", message: "" });

        try {
            await paymentsApi.create(createPaymentPayload(paymentForm.values, paymentBills.map((bill) => bill.id)));
            setNotice({ type: "success", message: "Pembayaran berhasil disimpan dan tagihan menjadi lunas." });
            setModal("payment", false);
            setPaymentBills([]);
            setSelectedBillIds([]);
            await fetchData(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Pembayaran gagal disimpan.") });
        } finally {
            setSaving(false);
        }
    };

    const openConfirmDelete = (type, item) => {
        setConfirmType(type);
        (type === "payment" ? setSelectedPayment : setSelectedBill)(item);
        setModal("confirm", true);
    };

    const handleConfirmDelete = async () => {
        await runAction("Data gagal dihapus.", async () => {
            await (isPaymentConfirm ? paymentsApi.remove(selectedPayment.id) : billsApi.remove(selectedBill.id));
            setNotice({
                type: "success",
                message: isPaymentConfirm ? "Pembayaran dihapus dan tagihan kembali belum lunas." : "Tagihan berhasil dihapus.",
            });
            setModal("confirm", false);
        });
    };

    const runAction = async (errorMessage, action) => {
        setActionLoading(true);
        setNotice({ type: "", message: "" });

        try {
            await action();
            await fetchData(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, errorMessage) });
        } finally {
            setActionLoading(false);
        }
    };

    if (loading && !hasLoaded) {
        return <LoadingState text="Memuat tagihan dan pembayaran..." />;
    }

    const billActions = { generate: handleGenerate, pay: openSelectedPayment, create: openCreateBill, count: selectedBills.length, loading: actionLoading };
    const tableConfig =
        activeTab === "bills"
            ? {
                  columns: getBillColumns({
                      selectedBillIds,
                      onToggleSelect: toggleBillSelection,
                      onDetail: openBillDetail,
                      onEdit: openEditBill,
                      onPayment: openPayment,
                      onDelete: (bill) => openConfirmDelete("bill", bill),
                  }),
                  data: bills,
                  emptyText: "Tidak ada tagihan sesuai filter.",
                  actions: <BillActions {...billActions} />,
                  filters: getBillFilters(filters, updateFilter, feeTypes),
                  loadingText: "Memuat tagihan...",
              }
            : {
                  columns: getPaymentColumns({
                      onDetail: openPaymentDetail,
                      onDelete: (payment) => openConfirmDelete("payment", payment),
                  }),
                  data: payments,
                  emptyText: "Belum ada pembayaran pada periode ini.",
                  loadingText: "Memuat riwayat pembayaran...",
              };

    return (
        <div>
            <PageHeader
                title="Tagihan & Pembayaran"
                description="Generate tagihan otomatis, buat tagihan manual, dan catat pembayaran warga."
                actions={<PeriodFilter month={filters.month} year={filters.year} onChange={updateFilter} includeAll />}
            />

            <div className="mb-4">
                <Alert type={notice.type || "info"}>{notice.message}</Alert>
            </div>

            <Tabs activeTab={activeTab} onChange={setActiveTab} />

            <Table {...tableConfig} {...tableProps} />

            <BillFormModal
                open={open.billForm}
                mode={billModalMode}
                form={billForm}
                houses={occupiedHouses}
                feeTypes={feeTypes}
                saving={saving}
                onClose={() => setModal("billForm", false)}
                onSubmit={handleBillSubmit}
                onHouseChange={handleHouseChange}
            />
            <PaymentFormModal
                open={open.payment}
                form={paymentForm}
                bills={paymentBills}
                total={selectedTotal}
                saving={saving}
                onClose={() => setModal("payment", false)}
                onSubmit={handlePaymentSubmit}
            />
            <BillDetailModal open={open.billDetail} bill={detailBill} onClose={() => setModal("billDetail", false)} />
            <PaymentDetailModal open={open.paymentDetail} payment={detailPayment} onClose={() => setModal("paymentDetail", false)} />

            <ConfirmDialog
                open={open.confirm}
                title={isPaymentConfirm ? "Hapus pembayaran?" : "Hapus tagihan?"}
                message={isPaymentConfirm ? "Payment akan dihapus dan tagihan terkait kembali belum lunas." : "Tagihan belum lunas akan dihapus dari daftar."}
                loading={actionLoading}
                confirmLabel={isPaymentConfirm ? "Hapus Pembayaran" : "Hapus Tagihan"}
                onClose={() => setModal("confirm", false)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

function BillActions({ generate, pay, create, count, loading }) {
    return (
        <>
            <Button variant="secondary" icon={RefreshCw} onClick={generate} disabled={loading}>Generate Otomatis</Button>
            <Button variant="success" icon={CreditCard} onClick={pay} disabled={count === 0}>Bayar Terpilih ({count})</Button>
            <Button icon={Plus} onClick={create}>Tambah Tagihan Manual</Button>
        </>
    );
}

function Tabs({ activeTab, onChange }) {
    return (
        <div className="mb-4">
            <div className="inline-flex w-full rounded-base border border-default-medium bg-neutral-primary-soft p-1 shadow-xs sm:w-auto">
                {billingTabs.map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => onChange(value)}
                        className={`flex-1 rounded-base px-4 py-2 text-sm font-medium sm:flex-none ${
                            activeTab === value ? "bg-brand text-white" : "text-body hover:bg-neutral-tertiary-medium hover:text-heading"
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    );
}
