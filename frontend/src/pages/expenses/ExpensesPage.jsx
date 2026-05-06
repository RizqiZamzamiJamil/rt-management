import { Banknote, Plus, ReceiptText, Tags, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { expensesApi } from "../../api/rtApi";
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
import { createExpensePayload, expenseInitialValues, mapExpenseToForm } from "../../utils/formTransforms";
import { validateExpense } from "../../utils/formValidators";
import { formatCategoryLabel } from "../../utils/formatCategory";
import { formatCurrency } from "../../utils/formatCurrency";
import { ExpenseDetailModal, ExpenseFormModal } from "./ExpenseModals";
import { getCategoryOptions, getExpenseColumns } from "./expenseTable";

const now = new Date();
const categoryColors = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0891b2"];
const initialFilters = { month: now.getMonth() + 1, year: now.getFullYear(), search: "", category: "" };

export default function ExpensesPage() {
    const form = useFormState(expenseInitialValues, validateExpense);
    const [filters, setFilters] = useState(initialFilters);
    const [expenses, setExpenses] = useState([]);
    const [categorySourceExpenses, setCategorySourceExpenses] = useState([]);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [detailExpense, setDetailExpense] = useState(null);
    const [modalMode, setModalMode] = useState("create");
    const [formOpen, setFormOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });

    const fetchExpenses = useCallback(
        async (nextFilters = filters) => {
            setLoading(true);

            try {
                const categoryParams = compactParams({ month: nextFilters.month, year: nextFilters.year });
                const [response, categoryResponse] = await Promise.all([
                    expensesApi.list(compactParams(nextFilters)),
                    expensesApi.list(categoryParams),
                ]);

                setExpenses(getApiData(response));
                setCategorySourceExpenses(getApiData(categoryResponse));
            } catch (error) {
                setNotice({ type: "error", message: getApiMessage(error, "Data pengeluaran gagal dimuat.") });
            } finally {
                setLoading(false);
                setHasLoaded(true);
            }
        },
        [filters],
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => fetchExpenses(filters), hasLoaded ? 300 : 0);

        return () => window.clearTimeout(timeoutId);
    }, [fetchExpenses, filters, hasLoaded]);

    const totalExpense = useMemo(() => expenses.reduce((total, item) => total + Number(item.amount || 0), 0), [expenses]);
    const categoryBreakdown = useMemo(() => getExpenseCategoryBreakdown(expenses), [expenses]);
    const topCategory = categoryBreakdown[0] || null;
    const topCategoryDescription = topCategory ? `${formatCurrency(topCategory.amount)} dari ${topCategory.count} transaksi` : "Belum ada data";
    const categoryOptions = useMemo(
        () => getCategoryOptions(categorySourceExpenses, filters.category),
        [categorySourceExpenses, filters.category],
    );
    const updateFilter = (name, value) => setFilterValue(setFilters, name, value, ["month", "year"]);
    const updateCategoryFilter = (value) => updateFilter("category", value);
    const tableFilters = [{ key: "category", label: "Kategori", value: filters.category, onChange: updateCategoryFilter, options: categoryOptions }];

    const summaryCards = [
        ["Total Pengeluaran", formatCurrency(totalExpense), `${expenses.length} transaksi sesuai filter aktif`, Banknote, "red"],
        ["Rata-rata Transaksi", formatCurrency(expenses.length ? totalExpense / expenses.length : 0), "Nominal rata-rata per catatan", ReceiptText, "cyan"],
        [
            "Kategori Terbesar",
            topCategory ? formatCategoryLabel(topCategory.category) : "-",
            topCategoryDescription,
            TrendingUp,
            "amber",
        ],
    ];

    const openForm = (mode, expense = null) => {
        setSelectedExpense(expense);
        form.reset(mode === "edit" ? mapExpenseToForm(expense) : expenseInitialValues);
        setModalMode(mode);
        setFormOpen(true);
    };
    const openCreate = () => openForm("create");
    const openEdit = (expense) => openForm("edit", expense);

    const openDetail = async (expense) => {
        setDetailExpense(null);
        setDetailOpen(true);

        try {
            const response = await expensesApi.show(expense.id);
            setDetailExpense(getApiData(response));
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Detail pengeluaran gagal dimuat.") });
            setDetailOpen(false);
        }
    };

    const runExpenseAction = async (setWorking, errorMessage, action) => {
        setWorking(true);
        setNotice({ type: "", message: "" });
        try {
            await action();
            await fetchExpenses(filters);
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, errorMessage) });
        } finally {
            setWorking(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.validateAll()) return;

        await runExpenseAction(setSaving, "Pengeluaran gagal disimpan.", async () => {
            const payload = createExpensePayload(form.values);
            if (modalMode === "edit") await expensesApi.update(selectedExpense.id, payload);
            else await expensesApi.create(payload);
            setNotice({
                type: "success",
                message: modalMode === "edit" ? "Pengeluaran berhasil diperbarui." : "Pengeluaran berhasil ditambahkan.",
            });
            setFormOpen(false);
        });
    };

    const handleDelete = async () => {
        if (!selectedExpense) return;

        await runExpenseAction(setDeleting, "Pengeluaran gagal dihapus.", async () => {
            await expensesApi.remove(selectedExpense.id);
            setNotice({ type: "success", message: "Pengeluaran berhasil dihapus." });
            setConfirmOpen(false);
        });
    };

    const columns = getExpenseColumns({
        onDetail: openDetail,
        onEdit: openEdit,
        onDelete: (expense) => {
            setSelectedExpense(expense);
            setConfirmOpen(true);
        },
    });

    if (loading && !hasLoaded) {
        return <LoadingState text="Memuat data pengeluaran..." />;
    }

    return (
        <div>
            <PageHeader
                title="Data Pengeluaran"
                description="Catat, filter, dan rapikan seluruh pengeluaran operasional RT."
                actions={<PeriodFilter month={filters.month} year={filters.year} onChange={updateFilter} includeAll />}
            />

            <div className="mb-4">
                <Alert type={notice.type || "info"}>{notice.message}</Alert>
            </div>

            <div className="mb-5 grid gap-3 md:grid-cols-3">
                {summaryCards.map(([title, value, description, icon, tone]) => (
                    <SummaryTile key={title} title={title} value={value} description={description} icon={icon} tone={tone} />
                ))}
            </div>

            <div className="mb-6">
                <CategoryBreakdownCard data={categoryBreakdown} totalExpense={totalExpense} />
            </div>

            <Table
                columns={columns}
                data={expenses}
                emptyText="Belum ada pengeluaran sesuai filter."
                serverSide
                searchValue={filters.search}
                onSearchChange={(value) => updateFilter("search", value)}
                actions={
                    <Button icon={Plus} onClick={openCreate}>
                        Tambah Pengeluaran
                    </Button>
                }
                filters={tableFilters}
                loading={loading && hasLoaded}
                loadingText="Memuat data pengeluaran..."
            />

            <ExpenseFormModal
                open={formOpen}
                mode={modalMode}
                form={form}
                saving={saving}
                onClose={() => setFormOpen(false)}
                onSubmit={handleSubmit}
            />
            <ExpenseDetailModal open={detailOpen} expense={detailExpense} onClose={() => setDetailOpen(false)} />

            <ConfirmDialog
                open={confirmOpen}
                title="Hapus pengeluaran?"
                message="Pengeluaran akan dihapus dari laporan periode terkait."
                loading={deleting}
                confirmLabel="Hapus Pengeluaran"
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
}

function SummaryTile({ title, value, description, icon: Icon, tone }) {
    const tones = { red: "bg-red-50 text-red-700", cyan: "bg-cyan-50 text-cyan-700", amber: "bg-amber-50 text-amber-700" };

    return (
        <section className="rounded-base border border-default bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-1 break-words text-2xl font-semibold text-gray-900">{value}</p>
                    <p className="mt-1 text-xs text-gray-500">{description}</p>
                </div>
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
                    <Icon className="h-5 w-5" />
                </span>
            </div>
        </section>
    );
}

function ChartCard({ title, description, children, icon: Icon }) {
    return (
        <section className="rounded-base border border-default bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-start gap-3">
                {Icon && (
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                        <Icon className="h-4 w-4" />
                    </span>
                )}
                <div>
                    <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
                    {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
                </div>
            </div>
            {children}
        </section>
    );
}

function CategoryBreakdownCard({ data, totalExpense }) {
    const chartSize = Math.min(220, Math.max(164, 140 + data.length * 12));
    const outerRadius = Math.min(92, Math.max(72, 58 + data.length * 5));
    const innerRadius = Math.max(48, outerRadius - 36);

    return (
        <ChartCard
            title="Breakdown Kategori Pengeluaran"
            description="Komposisi, nominal, persentase, dan jumlah transaksi kategori."
            icon={Tags}
        >
            {data.length > 0 ? (
                <div className="grid items-center gap-5 lg:grid-cols-[minmax(12rem,15rem)_1fr]">
                    <div className="relative mx-auto w-full max-w-56" style={{ height: chartSize }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={data} dataKey="amount" nameKey="category" innerRadius={innerRadius} outerRadius={outerRadius} paddingAngle={2}>
                                    {data.map((item, index) => (
                                        <Cell key={item.category} fill={categoryColors[index % categoryColors.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value, name) => [formatCurrency(value), formatCategoryLabel(name)]} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-lg font-semibold text-gray-900">{data.length}</p>
                                <p className="text-xs text-gray-500">kategori</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {data.map((item, index) => (
                            <div key={item.category} className="rounded-base border border-default bg-neutral-primary-soft p-3">
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />
                                    <p className="min-w-0 truncate text-sm font-semibold text-gray-900">{formatCategoryLabel(item.category)}</p>
                                </div>
                                <p className="mt-2 text-base font-semibold text-gray-900">{formatCurrency(item.amount)}</p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {item.count} transaksi, {getPercent(item.amount, totalExpense)}%
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <EmptyChart text="Belum ada pengeluaran sesuai filter." />
            )}
        </ChartCard>
    );
}

function EmptyChart({ text }) {
    return (
        <div className="flex h-56 items-center justify-center rounded-base border border-dashed border-default-medium bg-neutral-secondary-medium text-sm text-gray-500">
            {text}
        </div>
    );
}

function getExpenseCategoryBreakdown(expenses) {
    const categories = new Map();

    expenses.forEach((expense) => {
        const category = expense.category || "other";
        const current = categories.get(category) || { category, amount: 0, count: 0 };

        categories.set(category, { ...current, amount: current.amount + Number(expense.amount || 0), count: current.count + 1 });
    });

    return [...categories.values()].sort((left, right) => right.amount - left.amount);
}

function getPercent(amount, total) {
    return total ? Math.round((Number(amount || 0) / total) * 100) : 0;
}
