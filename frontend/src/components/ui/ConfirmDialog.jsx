import { AlertTriangle } from "lucide-react";
import Button from "./Button";
import Modal from "./Modal";

export default function ConfirmDialog({
    open,
    title = "Konfirmasi tindakan",
    message,
    loading = false,
    confirmLabel = "Ya, lanjutkan",
    onConfirm,
    onClose,
}) {
    return (
        <Modal
            open={open}
            title={title}
            description={message}
            size="max-w-md"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Batal
                    </Button>
                    <Button
                        variant="danger"
                        icon={AlertTriangle}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Memproses..." : confirmLabel}
                    </Button>
                </>
            }
        >
            <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                Pastikan data yang dipilih benar sebelum melanjutkan.
            </div>
        </Modal>
    );
}
