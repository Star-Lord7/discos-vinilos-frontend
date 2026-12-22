import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { getArtists } from "../services/artist";
import type { Artist } from "../interface/artist.interface";

export default function useArtists() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArtists = useCallback(() => {
    return getArtists()
      .then((data) => {
        setArtists(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error obteniendo artistas:", err);

        if (isAxiosError(err)) {
          const message = err.response?.data?.message;

          setError(
            Array.isArray(message)
              ? message.join(" | ")
              : typeof message === "string"
                ? message
                : "No se pudieron cargar los artistas.",
          );
        } else {
          setError("Ocurrió un error inesperado.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    void fetchArtists();
  }, [fetchArtists]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);

    return fetchArtists();
  }, [fetchArtists]);

  return {
    artists,
    loading,
    error,
    reload,
  };
}
