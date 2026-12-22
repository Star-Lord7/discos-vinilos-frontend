import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";

import { getGenres } from "../services/genre";
import type { Genre } from "../interface/genre.interface";

export default function useGenres() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGenres = useCallback(() => {
    return getGenres()
      .then((data) => {
        setGenres(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error obteniendo géneros:", err);

        if (isAxiosError(err)) {
          const message = err.response?.data?.message;

          setError(
            Array.isArray(message)
              ? message.join(" | ")
              : typeof message === "string"
                ? message
                : "No se pudieron cargar los géneros.",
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
    void fetchGenres();
  }, [fetchGenres]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);

    return fetchGenres();
  }, [fetchGenres]);

  return {
    genres,
    loading,
    error,
    reload,
  };
}
