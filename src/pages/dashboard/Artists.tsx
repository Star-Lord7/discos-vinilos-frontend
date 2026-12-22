import { useRef, useState } from "react";
import { Pencil, Trash2, UserRound, Search } from "lucide-react";

import ArtistForm from "../../components/artist/ArtistForm";
import DeleteArtistModal from "../../components/artist/DeleteArtistModal";

import useArtists from "../../hooks/useArtists";
import type { Artist } from "../../interface/artist.interface";

export default function Artists() {
  const { artists, loading, error, reload } = useArtists();

  const [showForm, setShowForm] = useState(false);

  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);

  const [deletingArtist, setDeletingArtist] = useState<Artist | null>(null);

  const [search, setSearch] = useState("");

  const formRef = useRef<HTMLDivElement>(null);

  // Filtrar artistas por nombre o país
  const filteredArtists = artists.filter((artist) => {
    const query = search.trim().toLowerCase();

    return (
      artist.name.toLowerCase().includes(query) ||
      (artist.country ?? "").toLowerCase().includes(query)
    );
  });

  // Desplazarse hasta el formulario
  function scrollToForm() {
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  // Abrir formulario de creación
  function handleCreate() {
    setEditingArtist(null);
    setShowForm(true);
    scrollToForm();
  }

  // Abrir formulario de edición
  function handleEdit(artist: Artist) {
    setEditingArtist(artist);
    setShowForm(true);
    scrollToForm();
  }

  // Abrir modal de eliminación
  function handleDelete(artist: Artist) {
    setDeletingArtist(artist);
  }

  // Cerrar formulario
  function handleCloseForm() {
    setShowForm(false);
    setEditingArtist(null);
  }

  // Creación o edición exitosa
  function handleFormSuccess() {
    handleCloseForm();
    void reload();
  }

  // Eliminación exitosa
  function handleDeleteSuccess() {
    if (editingArtist?.id === deletingArtist?.id) {
      handleCloseForm();
    }

    setDeletingArtist(null);
    void reload();
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm uppercase tracking-widest text-orange-600">
            Administración
          </p>

          <h1 className="text-4xl font-serif text-zinc-900 mt-2">
            Gestión de artistas
          </h1>

          <p className="text-zinc-500 mt-3">
            Consulta y administra los artistas de Vinyl Store.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="bg-orange-600 text-white px-5 py-3 rounded-lg hover:bg-orange-700 transition"
        >
          + Agregar artista
        </button>
      </div>

      {/* Resumen */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 mb-6">
        <p className="text-sm text-zinc-500">Artistas registrados</p>

        <p className="text-3xl font-semibold text-zinc-900 mt-2">
          {loading ? "..." : artists.length}
        </p>
      </div>

      {/* Formulario de creación y edición */}
      {showForm && (
        <div
          ref={formRef}
          className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 mb-8 scroll-mt-6"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-serif text-zinc-900">
              {editingArtist ? "Editar artista" : "Registrar nuevo artista"}
            </h2>

            <p className="text-zinc-500 mt-2">
              {editingArtist
                ? `Modifica la información de ${editingArtist.name}.`
                : "Completa la información del artista."}
            </p>
          </div>

          <ArtistForm
            key={editingArtist?.id ?? "create"}
            {...(editingArtist ? { artist: editingArtist } : {})}
            onCancel={handleCloseForm}
            onSuccess={handleFormSuccess}
          />
        </div>
      )}

      {/* Estado de carga */}
      {loading && (
        <div className="bg-white rounded-xl p-8 text-center text-zinc-500">
          Cargando artistas desde la base de datos...
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700">
          <p className="font-semibold">No se pudieron cargar los artistas.</p>

          <p className="text-sm mt-2">{error}</p>

          <button
            type="button"
            onClick={() => void reload()}
            className="mt-4 text-sm font-medium underline"
          >
            Volver a intentar
          </button>
        </div>
      )}

      {/* Sin artistas registrados */}
      {!loading && !error && artists.length === 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center">
          <UserRound size={40} className="mx-auto text-zinc-300 mb-4" />

          <p className="text-lg font-medium text-zinc-800">
            No hay artistas registrados
          </p>

          <p className="text-zinc-500 mt-2">
            Cuando registres un artista, aparecerá aquí.
          </p>
        </div>
      )}

      {/* Tabla de artistas */}
      {!loading && !error && artists.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {/* Buscador */}
          <div className="p-5 border-b border-zinc-200">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar artista por nombre o país..."
                aria-label="Buscar artistas"
                className="w-full rounded-lg border border-zinc-300 pl-11 pr-4 py-3 text-sm outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    Artista
                  </th>

                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    País de origen
                  </th>

                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    Estado
                  </th>

                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600 text-center">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredArtists.map((artist) => (
                  <tr
                    key={artist.id}
                    className="hover:bg-zinc-50 transition-colors"
                  >
                    {/* Fotografía y nombre */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <ArtistAvatar
                          key={`${artist.id}-${artist.photo}`}
                          artist={artist}
                        />

                        <span className="font-medium text-zinc-900">
                          {artist.name}
                        </span>
                      </div>
                    </td>

                    {/* País */}
                    <td className="px-5 py-4 text-zinc-600">
                      {artist.country || "—"}
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm ${
                          artist.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {artist.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(artist)}
                          title="Editar artista"
                          aria-label={`Editar ${artist.name}`}
                          className="p-2.5 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(artist)}
                          title="Eliminar artista"
                          aria-label={`Eliminar ${artist.name}`}
                          className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Sin resultados de búsqueda */}
                {filteredArtists.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-zinc-500"
                    >
                      No se encontraron artistas para esta búsqueda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Total de registros */}
          <div className="border-t border-zinc-200 px-5 py-4 text-sm text-zinc-500">
            Mostrando {filteredArtists.length} de {artists.length} artistas
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {deletingArtist && (
        <DeleteArtistModal
          artistId={deletingArtist.id}
          artistName={deletingArtist.name}
          onCancel={() => setDeletingArtist(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

// Fotografía del artista con icono predeterminado
function ArtistAvatar({ artist }: { artist: Artist }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="w-14 h-14 rounded-lg overflow-hidden bg-zinc-100 shrink-0 flex items-center justify-center">
      {artist.photo && !imageError ? (
        <img
          src={artist.photo}
          alt={artist.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => setImageError(true)}
        />
      ) : (
        <UserRound size={26} className="text-zinc-400" />
      )}
    </div>
  );
}
