import { EXPENSE_CATEGORY_LABELS } from "../constants/app";

const knownLabels = {
    security_salary: "Gaji Keamanan",
    electricity: "Listrik",
    Operasional: "Operasional",
};

export function formatCategoryLabel(category) {
    if (!category) return EXPENSE_CATEGORY_LABELS.other;
    if (EXPENSE_CATEGORY_LABELS[category]) return EXPENSE_CATEGORY_LABELS[category];
    if (knownLabels[category]) return knownLabels[category];

    return String(category)
        .replaceAll("_", " ")
        .replaceAll("-", " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
