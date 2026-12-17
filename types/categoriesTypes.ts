export type categoryProps = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  productCount: number;
  position: number;
  description: string | null;
};

export type categoriesResponseProps = {
  data: categoryProps[];
  meta: { total: number };
};
