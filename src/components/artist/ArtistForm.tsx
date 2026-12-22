import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { UserRound } from "lucide-react";

import {
  createArtist,
  updateArtist,
  type CreateArtistDto,
} from "../../services/artist";

import type { Artist } from "../../interface/artist.interface";

interface ArtistFormProps {
  artist?: Artist;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ArtistForm({
  artist,
  onSuccess,
  onCancel,
}: ArtistFormProps) {
  const isEditing = Boolean(artist);

  const [form, setForm] = useState(() => ({
    name: artist?.name ?? "",
    country: artist?.country ?? "",
    photo: artist?.photo ?? "",
  }));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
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

      const artistData: CreateArtistDto = {
        name: form.name.trim(),
        country: form.country,
        photo: form.photo,
      };

      if (artist) {
        await updateArtist(artist.id, artistData);
      } else {
        await createArtist(artistData);
      }

      onSuccess();
    } catch (err) {
      if (isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          Array.isArray(message)
            ? message.join(" | ")
            : typeof message === "string"
              ? message
              : "No se pudo guardar el artista.",
        );
      } else {
        setError("Ocurrió un error inesperado.");
      }

      console.error("Error guardando artista:", err);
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nombre */}
        <div>
          <label htmlFor="name" className={labelClass}>
            Nombre del artista
          </label>

          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ej. Michael Jackson"
            className={inputClass}
            required
          />
        </div>

        {/* País */}
        <div>
          <label htmlFor="country" className={labelClass}>
            País de origen
          </label>

          <input
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            placeholder="Ej. Estados Unidos"
            className={inputClass}
          />
        </div>

        {/* Fotografía */}
        <div className="md:col-span-2">
          <label htmlFor="photo" className={labelClass}>
            URL de la fotografía
          </label>

          <input
            id="photo"
            name="photo"
            value={form.photo}
            onChange={handleChange}
            placeholder="https://..."
            className={inputClass}
          />

          <p className="text-xs text-zinc-500 mt-2">Campo opcional.</p>
        </div>
      </div>

      {/* Vista previa */}
      <div className="border-t border-zinc-200 pt-6">
        <p className={labelClass}>Vista previa de la fotografía</p>

        <div className="w-44 h-44 rounded-xl border-2 border-dashed border-zinc-300 overflow-hidden bg-zinc-50 flex items-center justify-center">
          {form.photo.trim() ? (
            <img
              key={form.photo}
              src={form.photo}
              alt="Fotografía del artista"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-zinc-400">
              <UserRound size={40} />

              <span className="text-sm">Sin fotografía</span>
            </div>
          )}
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
          disabled={saving}
          className="rounded-lg bg-orange-600 px-5 py-3 font-medium text-white hover:bg-orange-700 transition disabled:opacity-60"
        >
          {saving
            ? isEditing
              ? "Actualizando..."
              : "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Guardar artista"}
        </button>
      </div>
    </form>
  );
}
