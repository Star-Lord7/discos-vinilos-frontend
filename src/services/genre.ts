import { api } from "../api/axios";
import type { Genre } from "../interface/genre.interface";

export interface CreateGenreDto {
  name: string;
  description?: string | null;
  categoryId: string;
}

export type UpdateGenreDto = Partial<CreateGenreDto>;

export const getGenres = async (): Promise<Genre[]> => {
  const { data } = await api.get("/genres");

  return data;
};

export async function createGenre(genre: CreateGenreDto) {
  const response = await api.post("/genres", genre);

  return response.data;
}

export async function updateGenre(id: string, genre: UpdateGenreDto) {
  const response = await api.patch(`/genres/${id}`, genre);

  return response.data;
}

export async function deleteGenre(id: string) {
  const response = await api.delete(`/genres/${id}`);

  return response.data;
}
