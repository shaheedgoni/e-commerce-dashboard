import { categoriesResponseProps } from "@/types/categoriesTypes";
import { api } from "../api";

export async function GetCategories() {
  const response = await api.get<categoriesResponseProps>("/admin/categories", {
    params: {
      limit: 100,
    },
  });

  return response.data;
}
