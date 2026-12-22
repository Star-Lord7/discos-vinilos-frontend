export interface Genre {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  categoryId: string;

  category: {
    id: string;
    name: string;
  };
}
