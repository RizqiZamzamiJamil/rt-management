import FormField from "../../components/ui/FormField";
import { GENDER_LABELS, MARITAL_STATUS, RESIDENT_STATUS } from "../../constants/app";

const genderOptions = Object.entries(GENDER_LABELS).map(([value, label]) => ({ value, label }));

const residentStatusOptions = Object.entries(RESIDENT_STATUS).map(([value, label]) => ({ value, label }));

const maritalOptions = Object.entries(MARITAL_STATUS).map(([value, label]) => ({ value, label }));

export default function ResidentForm({ form, existingKtpUrl = "" }) {
    return (
        <div className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
                <FormField
                    name="full_name"
                    label="Nama Lengkap"
                    placeholder="Contoh: Budi Santoso"
                    required
                    value={form.values.full_name}
                    error={form.getError("full_name")}
                    onChange={(value) => form.updateField("full_name", value)}
                />
            </div>

            <FormField
                name="gender"
                type="select"
                label="Gender"
                placeholder="Pilih gender"
                required
                value={form.values.gender}
                options={genderOptions}
                error={form.getError("gender")}
                onChange={(value) => form.updateField("gender", value)}
            />

            <FormField
                name="resident_status"
                type="select"
                label="Status Penghuni"
                placeholder="Pilih status"
                required
                value={form.values.resident_status}
                options={residentStatusOptions}
                error={form.getError("resident_status")}
                onChange={(value) => form.updateField("resident_status", value)}
            />

            <FormField
                name="phone_number"
                type="tel"
                label="Nomor Telepon"
                placeholder="Contoh: 081234567890"
                required
                value={form.values.phone_number}
                error={form.getError("phone_number")}
                onChange={(value) => form.updateField("phone_number", value)}
            />

            <FormField
                name="marital_status"
                type="select"
                label="Status Nikah"
                placeholder="Pilih status nikah"
                required
                value={form.values.marital_status}
                options={maritalOptions}
                error={form.getError("marital_status")}
                onChange={(value) => form.updateField("marital_status", value)}
            />

            <div className="md:col-span-2">
                <FormField
                    name="occupation"
                    label="Pekerjaan"
                    placeholder="Contoh: Wiraswasta"
                    value={form.values.occupation}
                    error={form.getError("occupation")}
                    onChange={(value) => form.updateField("occupation", value)}
                />
            </div>

            <div className="md:col-span-2">
                <FormField
                    name="ktp_photo"
                    type="file"
                    label="Foto KTP"
                    accept="image/*"
                    helpText="Format gambar maksimal 2 MB."
                    previewUrl={existingKtpUrl}
                    previewAlt="Preview foto KTP"
                    error={form.getError("ktp_photo")}
                    onChange={(file) => form.updateField("ktp_photo", file)}
                />
            </div>
        </div>
    );
}
