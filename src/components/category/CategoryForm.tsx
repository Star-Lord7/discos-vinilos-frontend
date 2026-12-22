import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";

import {
  createCategory,
  updateCategory,
  type CreateCategoryDto,
} from "../../services/category";

import type { Category } from "../../interface/category.interface";

interface CategoryFormProps {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CategoryForm({
  category,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const isEditing = Boolean(category);

  const [form, setForm] = useState(() => ({
    name: category?.name ?? "",
    description: category?.description ?? "",
  }));

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      setSaving(true);

      const categoryData: CreateCategoryDto = {
        name: form.name.trim(),
        description: form.description,
      };

      if (category) {
        await updateCategory(category.id, categoryData);
      } else {
        await createCategory(categoryData);
      }

      onSuccess();
    } catch (err) {
      console.error("Error guardando categoría:", err);

      if (isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          Array.isArray(message)
            ? message.join(" | ")
            : typeof message === "string"
              ? message
              : "No se pudo guardar la categoría.",
        );
      } else {
        setError("Ocurrió un error inesperado.");
      }
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-300 px-4 py-3 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100";

  const labelClass = "block text-sm font-medium text-zinc-700 mb-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Nombre */}
      <div>
        <label htmlFor="name" className={labelClass}>
          Nombre de la categoría
        </label>

        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Ej. Música latina"
          className={inputClass}
          required
        />
      </div>

      {/* Descripción */}
      <div>
        <label htmlFor="description" className={labelClass}>
          Descripción (opcional)
        </label>

        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Escribe una descripción de la categoría..."
          rows={4}
          className={`${inputClass} resize-y`}
        />
      </div>

      {/* Acciones */}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-zinc-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-zinc-300 px-5 py-3 text-zinc-700 hover:bg-zinc-100 transition disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-orange-600 px-5 py-3 font-medium text-white hover:bg-orange-700 transition disabled:opacity-60"
        >
          {saving
            ? isEditing
              ? "Actualizando..."
              : "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Guardar categoría"}
        </button>
      </div>
    </form>
  );
}
