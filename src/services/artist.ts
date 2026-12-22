import { api } from "../api/axios";
import type { Artist } from "../interface/artist.interface";
import type { Product } from "../interface/product.interface";

export interface CreateArtistDto {
  name: string;
  country?: string | null;
  photo?: string | null;
}

export type UpdateArtistDto = Partial<CreateArtistDto>;

export const getProductsByArtist = async (
  artistId: string,
): Promise<Product[]> => {
  const { data } = await api.get(`/artists/${artistId}/discos`);

  return data;
};

export const getArtists = async (): Promise<Artist[]> => {
  const { data } = await api.get("/artists");

  return data;
};

export async function createArtist(artist: CreateArtistDto) {
  const response = await api.post("/artists", artist);

  return response.data;
}

export async function updateArtist(id: string, artist: UpdateArtistDto) {
  const response = await api.patch(`/artists/${id}`, artist);

  return response.data;
}

export async function deleteArtist(id: string) {
  const response = await api.delete(`/artists/${id}`);

  return response.data;
}
