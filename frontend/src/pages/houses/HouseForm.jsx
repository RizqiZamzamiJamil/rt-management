import FormField from "../../components/ui/FormField";

const statusOptions = [{ value: "empty", label: "Kosong" }, { value: "occupied", label: "Dihuni" }];

export default function HouseForm({ form }) {
    return (
        <div className="grid gap-3 md:grid-cols-2">
            <FormField
                name="house_number"
                label="Nomor Rumah"
                placeholder="Contoh: A-01"
                required
                value={form.values.house_number}
                error={form.getError("house_number")}
                onChange={(value) => form.updateField("house_number", value)}
            />
            <FormField
                name="block"
                label="Blok"
                placeholder="Contoh: A"
                value={form.values.block}
                error={form.getError("block")}
                onChange={(value) => form.updateField("block", value)}
            />
            <FormField
                name="status"
                type="select"
                label="Status Rumah"
                placeholder="Pilih status rumah"
                required
                value={form.values.status}
                options={statusOptions}
                error={form.getError("status")}
                onChange={(value) => form.updateField("status", value)}
            />
            <div className="md:col-span-2">
                <FormField
                    name="address"
                    type="textarea"
                    label="Alamat"
                    placeholder="Masukkan alamat lengkap rumah"
                    value={form.values.address}
                    error={form.getError("address")}
                    onChange={(value) => form.updateField("address", value)}
                />
            </div>
        </div>
    );
}
