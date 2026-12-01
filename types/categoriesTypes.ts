export type categoryProps = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  productCount: number;
};

export type categoriesResponseProps = {
  data: categoryProps[];
  meta: { total: number };
};
