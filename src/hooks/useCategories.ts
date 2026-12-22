import { useCallback, useEffect, useState } from "react";

import { isAxiosError } from "axios";
import type { Category } from "../interface/category.interface";
import { getCategories } from "../services/category";

export default function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(() => {
    return getCategories()
      .then((data) => {
        setCategories(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error obteniendo categorías:", err);

        if (isAxiosError(err)) {
          const message = err.response?.data?.message;

          setError(
            Array.isArray(message)
              ? message.join(" | ")
              : typeof message === "string"
                ? message
                : "No se pudieron cargar las categorías.",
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
    void fetchCategories();
  }, [fetchCategories]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);

    return fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    reload,
  };
}
