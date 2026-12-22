import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";

import {
  createGenre,
  updateGenre,
  type CreateGenreDto,
} from "../../services/genre";

import type { Genre } from "../../interface/genre.interface";

import useCategories from "../../hooks/useCategories";
import FormSelect from "../ui/FormSelect";

interface GenreFormProps {
  genre?: Genre;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function GenreForm({
  genre,
  onSuccess,
  onCancel,
}: GenreFormProps) {
  const isEditing = Boolean(genre);

  const {
    categories,
    loading: loadingCategories,
    error: categoriesError,
    reload: reloadCategories,
  } = useCategories();

  const [form, setForm] = useState(() => ({
    name: genre?.name ?? "",
    description: genre?.description ?? "",
    categoryId: genre?.categoryId ?? "",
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

      const genreData: CreateGenreDto = {
        name: form.name.trim(),
        description: form.description,
        categoryId: form.categoryId,
      };

      if (genre) {
        await updateGenre(genre.id, genreData);
      } else {
        await createGenre(genreData);
      }

      onSuccess();
    } catch (err) {
      console.error("Error guardando género:", err);

      if (isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          Array.isArray(message)
            ? message.join(" | ")
            : typeof message === "string"
              ? message
              : "No se pudo guardar el género.",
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
      {/* Errores del backend */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Error cargando categorías */}
      {categoriesError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{categoriesError}</p>

          <button
            type="button"
            onClick={() => void reloadCategories()}
            className="mt-2 underline font-medium"
          >
            Volver a intentar
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nombre */}
        <div>
          <label htmlFor="name" className={labelClass}>
            Nombre del género
          </label>

          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ej. Hard Rock"
            className={inputClass}
            required
          />
        </div>

        {/* Categoría */}
        <div>
          <label htmlFor="categoryId" className={labelClass}>
            Categoría
          </label>

          <FormSelect
            name="categoryId"
            value={form.categoryId}
            options={categories}
            placeholder={
              loadingCategories
                ? "Cargando categorías..."
                : "Selecciona una categoría"
            }
            disabled={
              loadingCategories ||
              Boolean(categoriesError) ||
              categories.length === 0
            }
            onChange={(value) =>
              setForm((previous) => ({
                ...previous,
                categoryId: value,
              }))
            }
          />

          {!loadingCategories &&
            !categoriesError &&
            categories.length === 0 && (
              <p className="text-sm text-orange-600 mt-2">
                Primero debes registrar una categoría.
              </p>
            )}
        </div>

        {/* Descripción */}
        <div className="md:col-span-2">
          <label htmlFor="description" className={labelClass}>
            Descripción (opcional)
          </label>

          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Escribe una descripción del género musical..."
            rows={4}
            className={`${inputClass} resize-y`}
          />
        </div>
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
          disabled={
            saving ||
            loadingCategories ||
            Boolean(categoriesError) ||
            categories.length === 0
          }
          className="rounded-lg bg-orange-600 px-5 py-3 font-medium text-white hover:bg-orange-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving
            ? isEditing
              ? "Actualizando..."
              : "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Guardar género"}
        </button>
      </div>
    </form>
  );
}
