import { useRef, useState } from "react";

import { Pencil, Trash2, Music, Search } from "lucide-react";

import GenreForm from "../../components/genre/GenreForm";
import DeleteGenreModal from "../../components/genre/DeleteGenreModal";
import FormSelect from "../../components/ui/FormSelect";

import useGenres from "../../hooks/useGenres";
import useCategories from "../../hooks/useCategories";

import type { Genre } from "../../interface/genre.interface";

export default function Genres() {
  const { genres, loading, error, reload } = useGenres();

  const {
    categories,
    loading: loadingCategories,
    error: categoriesError,
  } = useCategories();

  const [showForm, setShowForm] = useState(false);

  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);

  const [deletingGenre, setDeletingGenre] = useState<Genre | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const formRef = useRef<HTMLDivElement>(null);

  // Opciones del filtro
  const categoryOptions = [
    {
      id: "all",
      name: "Todas las categorías",
    },
    ...categories,
  ];

  // Filtrar géneros
  const filteredGenres = genres.filter((genre) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      genre.name.toLowerCase().includes(query) ||
      (genre.description ?? "").toLowerCase().includes(query) ||
      genre.category.name.toLowerCase().includes(query);

    const matchesCategory =
      categoryFilter === "all" || genre.categoryId === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  function scrollToForm() {
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function handleCreate() {
    setEditingGenre(null);
    setShowForm(true);
    scrollToForm();
  }

  function handleEdit(genre: Genre) {
    setEditingGenre(genre);
    setShowForm(true);
    scrollToForm();
  }

  function handleDelete(genre: Genre) {
    setDeletingGenre(genre);
  }

  function handleCloseForm() {
    setShowForm(false);
    setEditingGenre(null);
  }

  function handleFormSuccess() {
    handleCloseForm();
    void reload();
  }

  function handleDeleteSuccess() {
    if (editingGenre?.id === deletingGenre?.id) {
      handleCloseForm();
    }

    setDeletingGenre(null);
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
            Gestión de géneros
          </h1>

          <p className="text-zinc-500 mt-3">
            Consulta y administra los géneros de Vinyl Store.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="bg-orange-600 text-white px-5 py-3 rounded-lg hover:bg-orange-700 transition"
        >
          + Agregar género
        </button>
      </div>

      {/* Resumen */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 mb-6">
        <p className="text-sm text-zinc-500">Géneros registrados</p>

        <p className="text-3xl font-semibold text-zinc-900 mt-2">
          {loading ? "..." : genres.length}
        </p>
      </div>

      {/* Formulario */}
      {showForm && (
        <div
          ref={formRef}
          className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 mb-8 scroll-mt-6"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-serif text-zinc-900">
              {editingGenre ? "Editar género" : "Registrar nuevo género"}
            </h2>

            <p className="text-zinc-500 mt-2">
              {editingGenre
                ? `Modifica la información de ${editingGenre.name}.`
                : "Completa la información del género musical."}
            </p>
          </div>

          <GenreForm
            key={editingGenre?.id ?? "create"}
            {...(editingGenre ? { genre: editingGenre } : {})}
            onCancel={handleCloseForm}
            onSuccess={handleFormSuccess}
          />
        </div>
      )}

      {/* Cargando */}
      {loading && (
        <div className="bg-white rounded-xl p-8 text-center text-zinc-500">
          Cargando géneros desde la base de datos...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700">
          <p className="font-semibold">No se pudieron cargar los géneros.</p>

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

      {/* Sin géneros */}
      {!loading && !error && genres.length === 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center">
          <Music size={40} className="mx-auto text-zinc-300 mb-4" />

          <p className="text-lg font-medium text-zinc-800">
            No hay géneros registrados
          </p>

          <p className="text-zinc-500 mt-2">
            Cuando registres un género, aparecerá aquí.
          </p>
        </div>
      )}

      {/* Tabla */}
      {!loading && !error && genres.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl">
          {/* Buscador y filtro */}
          <div className="p-5 border-b border-zinc-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Buscador */}
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar género..."
                  aria-label="Buscar géneros"
                  className="w-full rounded-lg border border-zinc-300 pl-11 pr-4 py-3 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              {/* Filtro por categoría */}
              <FormSelect
                name="categoryFilter"
                value={categoryFilter}
                options={categoryOptions}
                placeholder="Todas las categorías"
                disabled={loadingCategories || Boolean(categoriesError)}
                onChange={setCategoryFilter}
              />
            </div>

            {categoriesError && (
              <p className="text-sm text-red-600 mt-3">
                No se pudieron cargar las categorías del filtro.
              </p>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    Género
                  </th>

                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    Categoría
                  </th>

                  <th className="px-5 py-4 text-sm font-semibold text-zinc-600">
                    Descripción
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
                {filteredGenres.map((genre) => (
                  <tr
                    key={genre.id}
                    className="hover:bg-zinc-50 transition-colors"
                  >
                    {/* Género */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                          <Music size={24} className="text-orange-600" />
                        </div>

                        <span className="font-medium text-zinc-900">
                          {genre.name}
                        </span>
                      </div>
                    </td>

                    {/* Categoría */}
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700">
                        {genre.category.name}
                      </span>
                    </td>

                    {/* Descripción */}
                    <td className="px-5 py-4 text-zinc-600">
                      <p className="max-w-xs line-clamp-2">
                        {genre.description || "—"}
                      </p>
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm ${
                          genre.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {genre.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(genre)}
                          title="Editar género"
                          aria-label={`Editar ${genre.name}`}
                          className="p-2.5 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(genre)}
                          title="Eliminar género"
                          aria-label={`Eliminar ${genre.name}`}
                          className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Sin resultados */}
                {filteredGenres.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-zinc-500"
                    >
                      No se encontraron géneros para esta búsqueda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="border-t border-zinc-200 px-5 py-4 text-sm text-zinc-500">
            Mostrando {filteredGenres.length} de {genres.length} géneros
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {deletingGenre && (
        <DeleteGenreModal
          genreId={deletingGenre.id}
          genreName={deletingGenre.name}
          onCancel={() => setDeletingGenre(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}
