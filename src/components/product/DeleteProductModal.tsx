import { useState } from "react";
import { Trash2, X, AlertTriangle } from "lucide-react";
import { deleteProduct } from "../../services/product";

interface DeleteProductModalProps {
  productId: string;
  productName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function DeleteProductModal({
  productId,
  productName,
  onSuccess,
  onCancel,
}: DeleteProductModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    try {
      setDeleting(true);
      setError(null);

      await deleteProduct(productId);

      onSuccess();
    } catch (err) {
      console.error("Error eliminando el disco:", err);

      setError("No se pudo eliminar el disco. Inténtalo nuevamente.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-product-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        {/* Encabezado */}
        <div className="flex items-start justify-between mb-5">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
            <Trash2 size={26} className="text-red-600" />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Cerrar"
            className="text-zinc-400 hover:text-zinc-700 disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </div>

        <h2
          id="delete-product-title"
          className="text-xl font-bold text-zinc-900"
        >
          Eliminar disco
        </h2>

        <p className="text-zinc-600 mt-3">
          ¿Estás seguro de que deseas eliminar el disco{" "}
          <span className="font-semibold text-zinc-900">{productName}</span> del
          catálogo?
        </p>

        {/* Advertencia */}
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-lg p-4 mt-5">
          <AlertTriangle size={20} className="text-red-600 shrink-0" />

          <p className="text-sm text-red-700">
            Esta acción es permanente y no se puede deshacer.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-lg border border-zinc-300 px-5 py-3 text-zinc-700 hover:bg-zinc-100 transition disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 transition disabled:opacity-60"
          >
            {deleting ? "Eliminando..." : "Eliminar disco"}
          </button>
        </div>
      </div>
    </div>
  );
}
