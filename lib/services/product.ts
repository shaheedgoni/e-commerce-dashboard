import {
  productDetailProps,
  productsResponseProps,
} from "@/types/productTypes";
import { api } from "../api";

export async function GetProducts(
  page: number,
  q: string,
  status: string,
  categoryId: string,
) {
  const response = await api.get<productsResponseProps>("/admin/products", {
    params: {
      page: page,
      q: q || undefined,
      status: status || undefined,
      categoryId: categoryId || undefined,
    },
  });

  return response.data;
}

export async function GetProduct(id: string) {
  const response = await api.get<productDetailProps>(`/admin/products/${id}`);

  return response.data;
}

export async function UpdateProduct(
  id: string,
  name: string,
  slug: string,
  description: string,
  status: string,
  categoryIds: string[],
) {
  const response = await api.patch<productDetailProps>(
    `/admin/products/${id}`,
    {
      name,
      slug,
      description: description || null,
      status,
      categoryIds,
    },
  );

  return response.data;
}

export async function UpdateVariantPrice(
  variantId: string,
  priceMinor: number,
) {
  const response = await api.patch<productDetailProps>(
    `/admin/variants/${variantId}`,
    { priceMinor },
  );

  return response.data;
}

export async function SetVariantStock(variantId: string, quantity: number) {
  const response = await api.post(`/admin/variants/${variantId}/stock`, {
    mode: "set",
    quantity,
    note: "Edited on product page",
  });

  return response.data;
}

export async function AddVariant(
  productId: string,
  sku: string,
  name: string,
  priceMinor: number,
  stockQuantity: number,
) {
  const response = await api.post<productDetailProps>(
    `/admin/products/${productId}/variants`,
    {
      sku,
      name: name || undefined,
      priceMinor,
      stockQuantity,
    },
  );

  return response.data;
}

export async function CreateProduct(name: string) {
  const response = await api.post<productDetailProps>("/admin/products", {
    name,
  });

  return response.data;
}

export async function DeleteProduct(id: string) {
  await api.delete(`/admin/products/${id}`); // 204: nothing comes back
}

// Step 1 of adding an image: upload the file on its own.
// Response: { id, url, mimeType, sizeBytes }
export async function UploadImage(file: File) {
  const form = new FormData(); // files can't go in JSON, so we send a form
  form.append("file", file); // the API wants the field called "file"

  const response = await api.post<{ id: string; url: string }>(
    "/admin/assets",
    form,
  );

  return response.data;
}

// Step 2: attach images to the product.
// imageAssetIds REPLACES the whole list, so always send every id you want to keep.
export async function SetProductImages(
  id: string,
  imageAssetIds: string[],
  primaryAssetId: string | null,
) {
  const response = await api.patch<productDetailProps>(
    `/admin/products/${id}`,
    { imageAssetIds, primaryAssetId },
  );

  return response.data;
}
