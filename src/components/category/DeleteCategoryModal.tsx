import { useState } from "react";
import { isAxiosError } from "axios";
import { Trash2, X, AlertTriangle } from "lucide-react";

import { deleteCategory } from "../../services/category";

interface DeleteCategoryModalProps {
  categoryId: string;
  categoryName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function DeleteCategoryModal({
  categoryId,
  categoryName,
  onSuccess,
  onCancel,
}: DeleteCategoryModalProps) {
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    try {
      setDeleting(true);
      setError(null);

      await deleteCategory(categoryId);

      onSuccess();
    } catch (err) {
      console.error("Error eliminando categoría:", err);

      if (isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          Array.isArray(message)
            ? message.join(" | ")
            : typeof message === "string"
              ? message
              : "No se pudo eliminar la categoría.",
        );
      } else {
        setError("Ocurrió un error inesperado.");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-category-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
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
          id="delete-category-title"
          className="text-xl font-bold text-zinc-900"
        >
          Eliminar categoría
        </h2>

        <p className="text-zinc-600 mt-3">
          ¿Estás seguro de que deseas eliminar la categoría{" "}
          <span className="font-semibold text-zinc-900">{categoryName}</span>?
        </p>

        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-lg p-4 mt-5">
          <AlertTriangle size={20} className="text-red-600 shrink-0" />

          <p className="text-sm text-red-700">
            Esta acción es permanente y no se puede deshacer.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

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
            {deleting ? "Eliminando..." : "Eliminar categoría"}
          </button>
        </div>
      </div>
    </div>
  );
}
