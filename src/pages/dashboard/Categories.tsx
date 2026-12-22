import { useRef, useState } from "react";

import { Pencil, Trash2, Layers3, Search } from "lucide-react";

import CategoryForm from "../../components/category/CategoryForm";
import DeleteCategoryModal from "../../components/category/DeleteCategoryModal";

import useCategories from "../../hooks/useCategories";

import type { Category } from "../../interface/category.interface";

export default function Categories() {
  const { categories, loading, error, reload } = useCategories();

  const [showForm, setShowForm] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );

  const [search, setSearch] = useState("");

  const formRef = useRef<HTMLDivElement>(null);

  // Filtrar categorías
  const filteredCategories = categories.filter((category) => {
    const query = search.trim().toLowerCase();

    return (
      category.name.toLowerCase().includes(query) ||
      (category.description ?? "").toLowerCase().includes(query)
    );
  });

  // Desplazarse al formulario
  function scrollToForm() {
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  // Crear categoría
  function handleCreate() {
    setEditingCategory(null);
    setShowForm(true);
    scrollToForm();
  }

  // Editar categoría
  function handleEdit(category: Category) {
    setEditingCategory(category);
    setShowForm(true);
    scrollToForm();
  }

  // Eliminar categoría
  function handleDelete(category: Category) {
    setDeletingCategory(category);
  }

  // Cerrar formulario
  function handleCloseForm() {
    setShowForm(false);
    setEditingCategory(null);
  }

  // Creación o edición exitosa
  function handleFormSuccess() {
    handleCloseForm();
    void reload();
  }

  // Eliminación exitosa
  function handleDeleteSuccess() {
    if (editingCategory?.id === deletingCategory?.id) {
      handleCloseForm();
    }

    setDeletingCategory(null);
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
            Gestión de categorías
          </h1>

          <p className="text-zinc-500 mt-3">
            Consulta y administra las categorías de Vinyl Store.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="bg-orange-600 text-white px-5 py-3 rounded-lg hover:bg-orange-700 transition"
        >
          + Agregar categoría
        </button>
      </div>

      {/* Resumen */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 mb-6">
        <p className="text-sm text-zinc-500">Categorías registradas</p>

        <p className="text-3xl font-semibold text-zinc-900 mt-2">
          {loading ? "..." : categories.length}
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
              {editingCategory
                ? "Editar categoría"
                : "Registrar nueva categoría"}
            </h2>

            <p className="text-zinc-500 mt-2">
              {editingCategory
                ? `Modifica la información de ${editingCategory.name}.`
                : "Completa la información de la categoría."}
            </p>
          </div>

          <CategoryForm
            key={editingCategory?.id ?? "create"}
            {...(editingCategory ? { category: editingCategory } : {})}
            onCancel={handleCloseForm}
            onSuccess={handleFormSuccess}
          />
        </div>
      )}

      {/* Estado de carga */}
      {loading && (
        <div className="bg-white rounded-xl p-8 text-center text-zinc-500">
          Cargando categorías desde la base de datos...
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700">
          <p className="font-semibold">No se pudieron cargar las categorías.</p>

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

      {/* Sin categorías */}
      {!loading && !error && categories.length === 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center">
          <Layers3 size={40} className="mx-auto text-zinc-300 mb-4" />

          <p className="text-lg font-medium text-zinc-800">
            No hay categorías registradas
          </p>

          <p className="text-zinc-500 mt-2">
            Cuando registres una categoría, aparecerá aquí.
          </p>
        </div>
      )}

      {/* Tabla de categorías */}
      {!loading && !error && categories.length > 0 && (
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
                placeholder="Buscar categoría..."
                aria-label="Buscar categorías"
                className="w-full rounded-lg border border-zinc-300 pl-11 pr-4 py-3 text-sm outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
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
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-zinc-50 transition-colors"
                  >
                    {/* Categoría */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                          <Layers3 size={24} className="text-orange-600" />
                        </div>

                        <span className="font-medium text-zinc-900">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    {/* Descripción */}
                    <td className="px-5 py-4 text-zinc-600">
                      <p className="max-w-sm line-clamp-2">
                        {category.description || "—"}
                      </p>
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm ${
                          category.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {category.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          title="Editar categoría"
                          aria-label={`Editar ${category.name}`}
                          className="p-2.5 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          title="Eliminar categoría"
                          aria-label={`Eliminar ${category.name}`}
                          className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Sin resultados */}
                {filteredCategories.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-zinc-500"
                    >
                      No se encontraron categorías para esta búsqueda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Total de registros */}
          <div className="border-t border-zinc-200 px-5 py-4 text-sm text-zinc-500">
            Mostrando {filteredCategories.length} de {categories.length}{" "}
            categorías
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {deletingCategory && (
        <DeleteCategoryModal
          categoryId={deletingCategory.id}
          categoryName={deletingCategory.name}
          onCancel={() => setDeletingCategory(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}
