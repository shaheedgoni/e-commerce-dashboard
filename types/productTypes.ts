export type productsProps = {
  id: string;
  name: string;
  slug: string;
  status: string;
  primaryImageUrl: string | null;
  variantCount: number;
  priceFromMinor: number | null;
  totalStock: number;
  updatedAt: string;
};

export type productsResponseProps = {
  data: productsProps[];
  meta: { total: number };
};

export type productDetailProps = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  primaryAssetId: string | null; // which image is "Main"
  images: productImageProps[];
  variants: variantProps[];
  categories: {
    id: string;
    name: string;
  }[];
};

export type productImageProps = {
  assetId: string;
  url: string;
  position: number;
};

export type variantProps = {
  id: string;
  sku: string;
  name: string;
  priceMinor: number;
  stockQuantity: number;
  status: string;
};
