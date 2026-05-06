import FormField from "../../components/ui/FormField";
import { MONTHS, YEARS } from "../../constants/app";
import { activeResident } from "../../utils/housing";

export default function BillForm({ form, houses, feeTypes, onHouseChange }) {
    const selectedHouse = houses.find((house) => String(house.id) === String(form.values.house_id));
    const selectedResident = activeResident(selectedHouse);
    const residentHelpText = selectedResident
        ? `Penghuni aktif: ${selectedResident.full_name}`
        : "Penghuni akan terisi otomatis dari rumah yang dipilih.";

    return (
        <div className="grid gap-3 md:grid-cols-2">
            <FormField
                name="house_id"
                type="select"
                label="Rumah"
                placeholder="Pilih rumah"
                required
                value={form.values.house_id}
                options={houses.map((house) => ({
                    value: house.id,
                    label: `Blok ${house.block || "-"} / ${house.house_number} - ${
                        activeResident(house)?.full_name || "Tanpa penghuni aktif"
                    }`,
                }))}
                helpText={residentHelpText}
                error={form.getError("house_id")}
                onChange={onHouseChange}
            />
            <FormField
                name="fee_type_id"
                type="select"
                label="Jenis Iuran"
                placeholder="Pilih jenis iuran"
                required
                value={form.values.fee_type_id}
                options={feeTypes.map((feeType) => ({
                    value: feeType.id,
                    label: `${feeType.name} - Rp${Number(feeType.amount).toLocaleString("id-ID")}`,
                }))}
                error={form.getError("fee_type_id")}
                onChange={(value) => form.updateField("fee_type_id", value)}
            />
            <FormField
                name="month"
                type="select"
                label="Bulan"
                placeholder="Pilih bulan"
                required
                value={form.values.month}
                options={MONTHS}
                error={form.getError("month")}
                onChange={(value) => form.updateField("month", value)}
            />
            <FormField
                name="year"
                type="select"
                label="Tahun"
                placeholder="Pilih tahun"
                required
                value={form.values.year}
                options={YEARS.map((year) => ({ value: year, label: String(year) }))}
                error={form.getError("year")}
                onChange={(value) => form.updateField("year", value)}
            />
            <FormField
                name="amount"
                type="number"
                label="Nominal"
                placeholder="Contoh: 100000"
                required
                value={form.values.amount}
                error={form.getError("amount")}
                onChange={(value) => form.updateField("amount", value)}
            />
            <div className="md:col-span-2">
                <FormField
                    name="notes"
                    type="textarea"
                    label="Catatan"
                    placeholder="Catatan tagihan"
                    value={form.values.notes}
                    error={form.getError("notes")}
                    onChange={(value) => form.updateField("notes", value)}
                />
            </div>
        </div>
    );
}
