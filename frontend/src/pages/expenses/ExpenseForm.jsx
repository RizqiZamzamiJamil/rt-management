import FormField from "../../components/ui/FormField";
import { EXPENSE_CATEGORY_OPTIONS } from "../../constants/app";

export default function ExpenseForm({ form }) {
    return (
        <div className="grid gap-3 md:grid-cols-2">
            <FormField
                name="title"
                label="Judul Pengeluaran"
                placeholder="Contoh: Perbaikan portal"
                required
                value={form.values.title}
                error={form.getError("title")}
                onChange={(value) => form.updateField("title", value)}
            />
            <FormField
                name="category"
                type="select"
                label="Kategori"
                placeholder="Pilih kategori"
                required
                value={form.values.category}
                options={EXPENSE_CATEGORY_OPTIONS}
                error={form.getError("category")}
                onChange={(value) => form.updateField("category", value)}
            />
            <FormField
                name="expense_date"
                type="date"
                label="Tanggal"
                required
                value={form.values.expense_date}
                error={form.getError("expense_date")}
                onChange={(value) => form.updateField("expense_date", value)}
            />
            <FormField
                name="amount"
                type="number"
                label="Nominal"
                placeholder="Contoh: 250000"
                required
                value={form.values.amount}
                error={form.getError("amount")}
                onChange={(value) => form.updateField("amount", value)}
            />
            <div className="md:col-span-2">
                <FormField
                    name="description"
                    type="textarea"
                    label="Deskripsi"
                    placeholder="Deskripsi singkat pengeluaran"
                    value={form.values.description}
                    error={form.getError("description")}
                    onChange={(value) => form.updateField("description", value)}
                />
            </div>
        </div>
    );
}
