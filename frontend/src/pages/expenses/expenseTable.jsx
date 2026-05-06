import { Eye, Pencil, Trash2, WalletCards } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { EXPENSE_CATEGORY_OPTIONS } from "../../constants/app";
import { formatCategoryLabel } from "../../utils/formatCategory";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export function getExpenseColumns({ onDetail, onEdit, onDelete }) {
    return [
        {
            key: "expense",
            label: "Pengeluaran",
            render: (expense) => (
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                        <WalletCards className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{expense.title}</p>
                        <p className="text-xs text-gray-500">{formatDate(expense.expense_date)}</p>
                    </div>
                </div>
            ),
        },
        { key: "category", label: "Kategori", render: (expense) => <Badge color="amber">{formatCategoryLabel(expense.category)}</Badge> },
        { key: "amount", label: "Nominal", render: (expense) => formatCurrency(expense.amount) },
        {
            key: "actions",
            label: "Aksi",
            render: (expense) => (
                <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="secondary" icon={Eye} onClick={() => onDetail(expense)}>
                        Detail
                    </Button>
                    <Button size="sm" variant="secondary" icon={Pencil} onClick={() => onEdit(expense)}>
                        Edit
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(expense)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];
}

export function getCategoryOptions(expenses, selectedCategory) {
    const enumValues = new Set(EXPENSE_CATEGORY_OPTIONS.map((option) => option.value));
    const dynamicOptions = [...new Set([selectedCategory, ...expenses.map((expense) => expense.category)].filter(Boolean))]
        .filter((category) => !enumValues.has(category))
        .sort()
        .map((category) => ({ value: category, label: formatCategoryLabel(category) }));

    return [...EXPENSE_CATEGORY_OPTIONS, ...dynamicOptions];
}
