import { api } from "../api/axios";
import type { Category } from "../interface/category.interface";
import type { Product } from "../interface/product.interface";

export interface CreateCategoryDto {
  name: string;
  description?: string | null;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;

// Obtener todas las categorías
export const getCategories = async (): Promise<Category[]> => {
  const { data } = await api.get("/categories");

  return data;
};

// Obtener discos por categoría
export const getProductsByCategory = async (
  categoryId: string,
): Promise<Product[]> => {
  const { data } = await api.get(`/categories/${categoryId}/discos`);

  return data;
};

// Obtener géneros por categoría
export const getGenresByCategory = async (categoryId: string) => {
  const { data } = await api.get(`/categories/${categoryId}/genres`);

  return data;
};

// Crear categoría
export async function createCategory(category: CreateCategoryDto) {
  const response = await api.post("/categories", category);

  return response.data;
}

// Actualizar categoría
export async function updateCategory(id: string, category: UpdateCategoryDto) {
  const response = await api.patch(`/categories/${id}`, category);

  return response.data;
}

// Eliminar categoría
export async function deleteCategory(id: string) {
  const response = await api.delete(`/categories/${id}`);

  return response.data;
}
