export default function LoadingState({ text = "Memuat data..." }) {
    return (
        <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white">
            <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-cyan-700" />
                <p className="mt-3 text-sm text-gray-500">{text}</p>
            </div>
        </div>
    );
}
