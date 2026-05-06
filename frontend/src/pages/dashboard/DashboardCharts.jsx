import { Bar, CartesianGrid, Cell, ComposedChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MONTHS } from "../../constants/app";
import { formatCurrency } from "../../utils/formatCurrency";

const colors = { income: "#2563eb", expense: "#ef4444", paid: "#22c55e", unpaid: "#ef4444", occupied: "#2563eb", empty: "#d1d5db" };

export default function DashboardCharts({ dashboard, yearlyReport, bills }) {
    const monthlyData = getMonthlyChartData(yearlyReport);
    const billStatus = getBillStatusData(bills);
    const houseStatus = [
        { name: "Dihuni", value: Number(dashboard?.occupied_houses || 0), color: colors.occupied },
        { name: "Kosong", value: Number(dashboard?.empty_houses || 0), color: colors.empty },
    ];

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(15rem,0.8fr)_minmax(15rem,0.8fr)]">
            <CashFlowCard data={monthlyData} />
            <StatusCard
                title="Status Tagihan"
                total={billStatus.reduce((sum, item) => sum + item.value, 0)}
                totalLabel="Total Tagihan"
                data={billStatus}
            />
            <StatusCard title="Status Rumah" total={Number(dashboard?.total_houses || 0)} totalLabel="Total Rumah" data={houseStatus} />
        </div>
    );
}

function ChartCard({ title, description, children }) {
    return (
        <section className="rounded-base border border-default bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
                    {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
                </div>
            </div>
            {children}
        </section>
    );
}

function CashFlowCard({ data }) {
    return (
        <ChartCard title="Pemasukan vs Pengeluaran" description="Ringkasan arus kas bulanan tahun terpilih.">
            {data.length > 0 ? (
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                            <CartesianGrid stroke="#e5e7eb" vertical={false} />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} />
                            <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Bar dataKey="pemasukan" name="Pemasukan" fill={colors.income} radius={[6, 6, 0, 0]} barSize={16} />
                            <Bar dataKey="pengeluaran" name="Pengeluaran" fill={colors.expense} radius={[6, 6, 0, 0]} barSize={16} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyChart text="Belum ada arus kas tahun ini." />
            )}
        </ChartCard>
    );
}

function StatusCard({ title, total, totalLabel, data }) {
    const dataWithPercent = data.map((item) => ({ ...item, percent: total > 0 ? Math.round((item.value / total) * 100) : 0 }));

    return (
        <ChartCard title={title} description={totalLabel}>
            <div className="grid items-center gap-3 sm:grid-cols-[8rem_1fr] xl:grid-cols-1">
                <div className="relative mx-auto h-32 w-32">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={dataWithPercent}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={42}
                                outerRadius={60}
                                paddingAngle={3}
                                startAngle={90}
                                endAngle={-270}
                            >
                                {dataWithPercent.map((item) => (
                                    <Cell key={item.name} fill={item.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => value} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-gray-900">{total}</p>
                            <p className="text-[11px] text-gray-500">{totalLabel}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    {dataWithPercent.map((item) => (
                        <div key={item.name}>
                            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                                <span className="flex min-w-0 items-center gap-2 text-gray-600">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
                                    <span className="truncate">
                                        {item.name} ({item.percent}%)
                                    </span>
                                </span>
                                <span className="shrink-0 font-semibold text-gray-900">{item.value}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                <div className="h-full rounded-full" style={{ width: `${item.percent}%`, backgroundColor: item.color }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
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

function getMonthlyChartData(yearlyReport) {
    const data = (yearlyReport?.monthly_reports || [])
        .map((item) => ({
            month: MONTHS.find((month) => month.value === item.month)?.label.slice(0, 3),
            pemasukan: Number(item.income || 0),
            pengeluaran: Number(item.expense || 0),
        }))
        .filter((item) => item.pemasukan || item.pengeluaran);

    return data;
}

function getBillStatusData(bills) {
    return [
        { name: "Lunas", value: bills.filter((bill) => bill.status === "paid").length, color: colors.paid },
        { name: "Belum Lunas", value: bills.filter((bill) => bill.status === "unpaid").length, color: colors.unpaid },
    ];
}
