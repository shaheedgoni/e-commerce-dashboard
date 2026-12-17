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

export async function SetCategoryActive(id: string, isActive: boolean) {
  const response = await api.patch(`/admin/categories/${id}`, {
    isActive,
  });

  return response.data;
}

export async function SaveCategory(
  id: string,
  name: string,
  slug: string,
  description: string,
  parentId: string,
  position: number,
  isActive: boolean,
) {
  const body = {
    name,
    slug: slug || undefined,
    description: description || null,
    parentId: parentId || null,
    position,
    isActive,
  };

  if (id === "") {
    const response = await api.post("/admin/categories", body);
    return response.data;
  } else {
    const response = await api.patch(`/admin/categories/${id}`, body);
    return response.data;
  }
}

export async function DeleteCategory(id: string) {
  await api.delete(`/admin/categories/${id}`); // 204: nothing comes back
}
