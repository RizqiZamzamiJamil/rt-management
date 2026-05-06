import { Banknote, Building2, CalendarDays, Home, ReceiptText, TrendingDown, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { billsApi, expensesApi, reportsApi } from "../../api/rtApi";
import LoadingState from "../../components/ui/LoadingState";
import PageHeader from "../../components/ui/PageHeader";
import PeriodFilter from "../../components/ui/PeriodFilter";
import Section from "../../components/ui/Section";
import StatCard from "../../components/ui/StatCard";
import Table from "../../components/ui/Table";
import { MONTHS } from "../../constants/app";
import { getApiData, getApiMessage } from "../../utils/api";
import { formatCategoryLabel } from "../../utils/formatCategory";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import DashboardCharts from "./DashboardCharts";

const currentDate = new Date();
const periodParamsFrom = (period) => Object.fromEntries(Object.entries(period).filter(([, value]) => value !== "").map(([key, value]) => [key, Number(value)]));

export default function DashboardPage() {
    const [period, setPeriod] = useState({ month: currentDate.getMonth() + 1, year: currentDate.getFullYear() });
    const [dashboard, setDashboard] = useState(null);
    const [unpaidBills, setUnpaidBills] = useState([]);
    const [periodBills, setPeriodBills] = useState([]);
    const [recentExpenses, setRecentExpenses] = useState([]);
    const [yearlyReport, setYearlyReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchDashboard() {
            setLoading(true);
            const periodParams = periodParamsFrom(period);
            const unpaidParams = { ...periodParams, status: "unpaid" };
            const chartYear = period.year === "" ? currentDate.getFullYear() : Number(period.year);

            try {
                const [dashboardResponse, unpaidBillsResponse, periodBillsResponse, expensesResponse, yearlyResponse] = await Promise.all([
                    reportsApi.dashboard(periodParams),
                    billsApi.list(unpaidParams),
                    billsApi.list(periodParams),
                    expensesApi.list(periodParams),
                    reportsApi.yearly({ year: chartYear }),
                ]);

                if (active) {
                    setDashboard(getApiData(dashboardResponse));
                    setUnpaidBills(getApiData(unpaidBillsResponse).slice(0, 6));
                    setPeriodBills(getApiData(periodBillsResponse));
                    setRecentExpenses(getApiData(expensesResponse).slice(0, 6));
                    setYearlyReport(getApiData(yearlyResponse));
                    setErrorMessage("");
                }
            } catch (error) {
                if (active) {
                    setErrorMessage(getApiMessage(error, "Dashboard gagal dimuat."));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchDashboard();

        return () => {
            active = false;
        };
    }, [period]);

    const updatePeriod = (name, value) => {
        setPeriod((current) => ({ ...current, [name]: value === "" ? "" : Number(value) }));
    };

    if (loading && !dashboard) {
        return <LoadingState text="Memuat dashboard RT..." />;
    }

    const monthLabel = period.month === "" ? "Semua bulan" : MONTHS.find((month) => month.value === Number(period.month))?.label || "-";
    const yearLabel = period.year === "" ? "Semua tahun" : period.year;
    const periodBalanceLabel = getPeriodBalanceLabel(period);
    const periodBalance = dashboard?.period_balance ?? dashboard?.monthly_balance;
    const periodText = `${monthLabel} ${yearLabel}`;
    const residentSummary = `${dashboard?.permanent_residents || 0} tetap, ${dashboard?.contract_residents || 0} kontrak`;

    const cards = [
        ["Total Rumah", dashboard?.total_houses || 0, "Semua unit terdaftar", Building2, "cyan"],
        ["Rumah Dihuni", dashboard?.occupied_houses || 0, "Unit dengan penghuni aktif", Home, "emerald"],
        ["Rumah Kosong", dashboard?.empty_houses || 0, "Siap ditempati", CalendarDays, "amber"],
        ["Total Penghuni", dashboard?.total_residents || 0, residentSummary, Users, "indigo"],
        ["Tagihan Belum Lunas", dashboard?.unpaid_bills || 0, formatCurrency(dashboard?.unpaid_amount), ReceiptText, "red"],
        ["Pemasukan", formatCurrency(dashboard?.period_income ?? dashboard?.monthly_income), periodText, TrendingUp, "emerald"],
        ["Pengeluaran", formatCurrency(dashboard?.period_expense ?? dashboard?.monthly_expense), periodText, TrendingDown, "amber"],
        ["Saldo Kumulatif", formatCurrency(dashboard?.cumulative_balance ?? periodBalance), `${periodBalanceLabel} ${formatCurrency(periodBalance)}`, Banknote, "cyan"],
    ];

    const billColumns = [
        {
            key: "house",
            label: "Rumah",
            render: (bill) => <TwoLine title={<>Blok {bill.house?.block || "-"} / {bill.house?.house_number}</>} subtitle={bill.resident?.full_name || "-"} />,
        },
        { key: "fee", label: "Jenis", render: (bill) => bill.fee_type?.name || bill.feeType?.name || "-" },
        { key: "amount", label: "Nominal", render: (bill) => formatCurrency(bill.amount) },
    ];
    const expenseColumns = [
        { key: "date", label: "Tanggal", render: (expense) => formatDate(expense.expense_date) },
        {
            key: "expense",
            label: "Pengeluaran",
            render: (expense) => <TwoLine title={expense.title} subtitle={formatCategoryLabel(expense.category)} />,
        },
        { key: "amount", label: "Nominal", render: (expense) => formatCurrency(expense.amount) },
    ];

    return (
        <div>
            <PageHeader
                title="Dashboard"
                description={`Ringkasan administrasi ${monthLabel} ${yearLabel}.`}
                actions={<PeriodFilter month={period.month} year={period.year} onChange={updatePeriod} includeAll />}
            />

            {errorMessage && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{errorMessage}</div>}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {cards.map(([title, value, description, icon, tone]) => (
                    <StatCard key={title} title={title} value={value} description={description} icon={icon} tone={tone} />
                ))}
            </div>

            <div className="mt-6">
                <DashboardCharts dashboard={dashboard} yearlyReport={yearlyReport} bills={periodBills} />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <Section title="Tagihan Belum Lunas" description={`Daftar teratas untuk periode ${monthLabel} ${yearLabel}.`}>
                    <Table
                        columns={billColumns}
                        data={unpaidBills}
                        emptyText="Tidak ada tagihan belum lunas pada periode ini."
                        loading={loading}
                        loadingText="Memuat tagihan..."
                        getSearchText={(bill) =>
                            [bill.house?.block, bill.house?.house_number, bill.resident?.full_name, bill.fee_type?.name, bill.amount].join(
                                " ",
                            )
                        }
                    />
                </Section>

                <Section title="Pengeluaran Terbaru" description={`Pengeluaran terakhir untuk periode ${monthLabel} ${yearLabel}.`}>
                    <Table
                        columns={expenseColumns}
                        data={recentExpenses}
                        emptyText="Belum ada pengeluaran pada periode ini."
                        loading={loading}
                        loadingText="Memuat pengeluaran..."
                        getSearchText={(expense) =>
                            [expense.expense_date, expense.title, formatCategoryLabel(expense.category), expense.amount].join(" ")
                        }
                    />
                </Section>
            </div>
        </div>
    );
}

function TwoLine({ title, subtitle }) {
    return <div><p className="font-medium text-gray-900">{title}</p><p className="text-xs text-gray-500">{subtitle}</p></div>;
}

function getPeriodBalanceLabel(period) {
    if (period.month !== "" && period.year !== "") {
        return "Saldo bulan ini";
    }

    if (period.month === "" && period.year !== "") {
        return "Saldo tahun ini";
    }

    if (period.month !== "" && period.year === "") {
        return "Saldo bulan terpilih";
    }

    return "Saldo semua periode";
}
