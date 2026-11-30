import { productsResponseProps } from "@/types/productTypes";
import { api } from "../api";

export async function GetProducts(page: number, q: string, status: string) {
  const response = await api.get<productsResponseProps>("/admin/products", {
    params: {
      page: page,
      q: q || undefined,
      status: status || undefined,
    },
  });

  return response.data;
}
