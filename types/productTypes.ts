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
  categories: {
    id: string;
    name: string;
  }[];
};
