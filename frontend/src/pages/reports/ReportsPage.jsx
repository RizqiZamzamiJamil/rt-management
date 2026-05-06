import * as Icons from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import * as Chart from "recharts";
import { reportsApi } from "../../api/rtApi";
import Alert from "../../components/ui/Alert";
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

const now = new Date();
const chartColors = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0891b2"];
const reportTabs = [["monthly", "Bulanan"], ["yearly", "Tahunan"]];
const monthLabel = (value) => MONTHS.find((month) => month.value === Number(value))?.label || "-";
const categoryName = (item) => formatCategoryLabel(item.category);
const barChart = (title, description, data, emptyText) => ({ variant: "bar", title, description, data, emptyText });

export default function ReportsPage() {
    const [activeTab, setActiveTab] = useState("monthly");
    const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
    const [reports, setReports] = useState({ monthly: null, yearly: null });
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });
    const ActiveReport = activeTab === "monthly" ? MonthlyReport : YearlyReport;

    const fetchReports = useCallback(async () => {
        setLoading(true);

        try {
            const params = { year: Number(period.year) };
            const response = await reportsApi[activeTab](activeTab === "monthly" ? { ...params, month: Number(period.month) } : params);
            setReports((current) => ({ ...current, [activeTab]: getApiData(response) }));
        } catch (error) {
            setNotice({ type: "error", message: getApiMessage(error, "Laporan gagal dimuat.") });
        } finally {
            setLoading(false);
            setHasLoaded(true);
        }
    }, [activeTab, period.month, period.year]);

    useEffect(() => {
        const timeoutId = window.setTimeout(fetchReports, 0);
        return () => window.clearTimeout(timeoutId);
    }, [fetchReports]);

    const updatePeriod = (name, value) => setPeriod((current) => ({ ...current, [name]: Number(value) }));

    return (
        <div>
            <PageHeader
                title="Laporan"
                description="Rekap pemasukan, pengeluaran, saldo bulanan, dan grafik tahunan."
                actions={
                    <PeriodFilter month={period.month} year={period.year} showMonth={activeTab === "monthly"} onChange={updatePeriod} />
                }
            />

            <div className="mb-4">
                <Alert type={notice.type || "info"}>{notice.message}</Alert>
            </div>

            <ReportTabs active={activeTab} onChange={setActiveTab} />

            {loading && !hasLoaded ? (
                <LoadingState text="Memuat laporan..." />
            ) : (
                <ActiveReport report={reports[activeTab]} period={period} loading={loading} />
            )}
        </div>
    );
}

function ReportTabs({ active, onChange }) {
    return (
        <div className="mb-6 inline-flex rounded-base border border-default-medium bg-neutral-primary-soft p-1 shadow-xs">
            {reportTabs.map(([value, label]) => (
                <button
                    key={value}
                    type="button"
                    onClick={() => onChange(value)}
                    className={`rounded-base px-4 py-2 text-sm font-medium ${
                        active === value ? "bg-brand text-white" : "text-body hover:bg-neutral-tertiary-medium hover:text-heading"
                    }`}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

function MonthlyReport({ report, period, loading }) {
    const summary = report?.summary || {};
    const label = monthLabel(period.month);
    const balance = summary.period_balance ?? summary.balance;
    const incomes = report?.incomes || [];
    const expenses = report?.expenses || [];
    const expenseChart = groupBy(expenses, categoryName, "amount");
    const charts = [
        {
            variant: "pie",
            title: "Pemasukan vs Pengeluaran",
            description: `${label} ${period.year}`,
            data: cashFlowData(summary),
            emptyText: "Belum ada arus kas bulan ini.",
        },
        barChart("Pemasukan per Jenis Iuran", "Nominal pemasukan dari rincian pembayaran.", groupIncome(incomes), "Belum ada rincian pemasukan."),
        barChart("Pengeluaran per Kategori", "Kategori pengeluaran paling besar bulan ini.", expenseChart, "Belum ada pengeluaran bulan ini."),
    ];

    return (
        <div className="space-y-6">
            <StatGrid
                stats={[
                    ["Pemasukan", summary.total_income, `${label} ${period.year}`, Icons.TrendingUp, "emerald"],
                    ["Pengeluaran", summary.total_expense, `${label} ${period.year}`, Icons.TrendingDown, "amber"],
                    ["Saldo Kumulatif", summary.ending_balance ?? balance, `Saldo bulan ini ${formatCurrency(balance)}`, Icons.Banknote, "cyan"],
                ]}
            />

            <div className="grid gap-4 xl:grid-cols-3">
                {charts.map((item) => (
                    <BreakdownChart key={item.title} {...item} />
                ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                {[
                    ["Detail Pemasukan", incomeColumns, incomes, "Belum ada pemasukan bulan ini.", "Memuat pemasukan..."],
                    ["Detail Pengeluaran", expenseColumns, expenses, "Belum ada pengeluaran bulan ini.", "Memuat pengeluaran..."],
                ].map(([title, columns, data, emptyText, loadingText]) => (
                    <ReportTable key={title} title={title} columns={columns} data={data} emptyText={emptyText} loading={loading} loadingText={loadingText} />
                ))}
            </div>
        </div>
    );
}

function YearlyReport({ report, period, loading }) {
    const summary = report?.summary || {};
    const rows = getYearRows(report);
    const nonZeroRows = rows.filter((item) => item.pendapatan || item.pengeluaran || item.saldo);
    const yearBalance = summary.year_balance ?? Number(summary.total_income || 0) - Number(summary.total_expense || 0);

    return (
        <div className="space-y-6">
            <StatGrid
                stats={[
                    ["Total Pemasukan", summary.total_income, `Tahun ${period.year}`, Icons.TrendingUp, "emerald"],
                    ["Total Pengeluaran", summary.total_expense, `Tahun ${period.year}`, Icons.TrendingDown, "amber"],
                    ["Saldo Kumulatif", summary.ending_balance, `Saldo tahun ini ${formatCurrency(yearBalance)}`, Icons.CalendarRange, "cyan"],
                ]}
            />

            <ChartCard title="Arus Kas Bulanan" description={`Pendapatan, pengeluaran, dan saldo kumulatif sepanjang ${period.year}.`}>
                {rows.length ? (
                    <YearlyChart data={nonZeroRows.length ? nonZeroRows : rows} />
                ) : (
                    <EmptyChart text="Belum ada data tahunan." />
                )}
            </ChartCard>

            <Section title="Rekap Bulanan" description={`Pendapatan dan pengeluaran setiap bulan pada tahun ${period.year}.`}>
                <Table
                    columns={yearColumns}
                    data={rows}
                    emptyText="Belum ada rekap bulanan tahun ini."
                    loading={loading}
                    loadingText="Memuat rekap bulanan..."
                    rowsPerPage={12}
                    getSearchText={(item) => [item.monthLabel, item.pendapatan, item.pengeluaran, item.saldo, item.saldoKumulatif].join(" ")}
                />
            </Section>
        </div>
    );
}

function StatGrid({ stats }) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            {stats.map(([title, value, description, icon, tone]) => (
                <StatCard key={title} title={title} value={formatCurrency(value)} description={description} icon={icon} tone={tone} />
            ))}
        </div>
    );
}

function ReportTable({ title, ...tableProps }) {
    return <Section title={title}><Table {...tableProps} /></Section>;
}

function ChartCard({ title, description, children }) {
    return (
        <section className="rounded-base border border-default bg-white p-5 shadow-sm">
            <div className="mb-4">
                <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
                {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
            </div>
            {children}
        </section>
    );
}

function BreakdownChart({ variant, title, description, data, emptyText }) {
    const valueKey = variant === "pie" ? "value" : "amount";
    const rows = data.filter((item) => Number(item[valueKey] || 0) > 0);

    return (
        <ChartCard title={title} description={description}>
            {rows.length ? (
                variant === "pie" ? (
                    <>
                        <div className="h-64">
                            <Chart.ResponsiveContainer width="100%" height="100%">
                                <Chart.PieChart>
                                    <Chart.Pie data={rows} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                                        {rows.map((item, index) => (
                                            <Chart.Cell key={item.name} fill={item.color || chartColors[index % chartColors.length]} />
                                        ))}
                                    </Chart.Pie>
                                    <Chart.Tooltip formatter={(value) => formatCurrency(value)} />
                                </Chart.PieChart>
                            </Chart.ResponsiveContainer>
                        </div>
                        <ChartLegend rows={rows} valueKey="value" />
                    </>
                ) : (
                    <div style={{ height: Math.max(240, rows.length * 56) }}>
                        <Chart.ResponsiveContainer width="100%" height="100%">
                            <Chart.BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
                                <Chart.CartesianGrid stroke="#e5e7eb" horizontal={false} />
                                <Chart.XAxis type="number" tickFormatter={(value) => `${Number(value) / 1000}k`} />
                                <Chart.YAxis type="category" dataKey="name" width={112} tick={{ fontSize: 12 }} />
                                <Chart.Tooltip formatter={(value) => formatCurrency(value)} />
                                <Chart.Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                                    {rows.map((item, index) => (
                                        <Chart.Cell key={item.name} fill={chartColors[index % chartColors.length]} />
                                    ))}
                                </Chart.Bar>
                            </Chart.BarChart>
                        </Chart.ResponsiveContainer>
                    </div>
                )
            ) : (
                <EmptyChart text={emptyText} />
            )}
        </ChartCard>
    );
}

function YearlyChart({ data }) {
    return (
        <div className="h-96">
            <Chart.ResponsiveContainer width="100%" height="100%">
                <Chart.ComposedChart data={data} margin={{ left: 8, right: 16, top: 12, bottom: 8 }}>
                    <Chart.CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <Chart.XAxis dataKey="monthShort" />
                    <Chart.YAxis tickFormatter={(value) => `${Number(value) / 1000}k`} />
                    <Chart.Tooltip formatter={(value) => formatCurrency(value)} />
                    <Chart.Legend />
                    <Chart.Bar dataKey="pendapatan" name="Pendapatan" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Chart.Bar dataKey="pengeluaran" name="Pengeluaran" fill="#d97706" radius={[4, 4, 0, 0]} />
                    <Chart.Line type="monotone" dataKey="saldoKumulatif" name="Saldo Kumulatif" stroke="#2563eb" strokeWidth={3} dot={{ r: 3 }} />
                </Chart.ComposedChart>
            </Chart.ResponsiveContainer>
        </div>
    );
}

function ChartLegend({ rows, valueKey }) {
    return (
        <div className="space-y-2">
            {rows.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between gap-3 text-sm text-gray-600">
                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color || chartColors[index % chartColors.length] }} />
                        {item.name}
                    </span>
                    <span className="text-xs font-medium text-gray-500">{formatCurrency(item[valueKey])}</span>
                </div>
            ))}
        </div>
    );
}

function EmptyChart({ text }) {
    return (
        <div className="flex h-64 items-center justify-center rounded-base border border-dashed border-default-medium bg-neutral-secondary-medium text-sm text-gray-500">
            {text}
        </div>
    );
}

function TwoLine({ title, subtitle }) {
    return <div><p className="font-medium text-gray-900">{title}</p><p className="text-xs text-gray-500">{subtitle}</p></div>;
}

const incomeColumns = [
    { key: "date", label: "Tanggal", render: (item) => formatDate(item.payment_date) },
    {
        key: "house",
        label: "Rumah & Penghuni",
        render: (item) => <TwoLine title={item.house?.house_number || "-"} subtitle={item.resident?.full_name || "-"} />,
    },
    { key: "total_amount", label: "Nominal", render: (item) => formatCurrency(item.total_amount) },
];

const expenseColumns = [
    { key: "expense_date", label: "Tanggal", render: (item) => formatDate(item.expense_date) },
    { key: "title", label: "Pengeluaran", render: (item) => <TwoLine title={item.title} subtitle={formatCategoryLabel(item.category)} /> },
    { key: "amount", label: "Nominal", render: (item) => formatCurrency(item.amount) },
];

const yearColumns = [
    { key: "monthLabel", label: "Bulan", render: (item) => item.monthLabel },
    { key: "pendapatan", label: "Pendapatan", render: (item) => formatCurrency(item.pendapatan) },
    { key: "pengeluaran", label: "Pengeluaran", render: (item) => formatCurrency(item.pengeluaran) },
    {
        key: "saldo",
        label: "Saldo Bulan Ini",
        render: (item) => <span className={item.saldo < 0 ? "text-red-600" : "text-emerald-700"}>{formatCurrency(item.saldo)}</span>,
    },
    { key: "saldoKumulatif", label: "Saldo Kumulatif", render: (item) => formatCurrency(item.saldoKumulatif) },
];

function getYearRows(report) {
    return report?.monthly_reports?.map((item) => ({
        monthLabel: monthLabel(item.month),
        monthShort: monthLabel(item.month).slice(0, 3),
        pendapatan: Number(item.income || 0),
        pengeluaran: Number(item.expense || 0),
        saldo: Number(item.monthly_balance || 0),
        saldoKumulatif: Number(item.ending_balance || 0),
    })) || [];
}

function cashFlowData(summary) {
    return [
        { name: "Pemasukan", value: Number(summary.total_income || 0), color: "#059669" },
        { name: "Pengeluaran", value: Number(summary.total_expense || 0), color: "#d97706" },
    ];
}

function groupBy(items, getName, amountKey) {
    const result = new Map();
    items.forEach((item) => addBreakdown(result, getName(item), Number(item[amountKey] || 0)));
    return sortBreakdown(result);
}

function groupIncome(incomes) {
    const result = new Map();

    incomes.forEach((payment) => {
        const details = payment.payment_details || payment.paymentDetails || [];
        if (details.length === 0) addBreakdown(result, "Pembayaran", Number(payment.total_amount || 0));
        details.forEach((detail) => addBreakdown(result, detail.bill?.fee_type?.name || detail.bill?.feeType?.name || "Iuran", Number(detail.amount || 0)));
    });

    return sortBreakdown(result);
}

function addBreakdown(collection, name, amount) {
    const current = collection.get(name) || { name, amount: 0, count: 0 };
    collection.set(name, { ...current, amount: current.amount + amount, count: current.count + 1 });
}

function sortBreakdown(collection) {
    return [...collection.values()].sort((left, right) => right.amount - left.amount);
}
