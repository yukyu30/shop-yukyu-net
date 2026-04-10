export type Product = {
  id: number;
  title: string;
  published: boolean;
  sampleImageUrl: string;
  sampleUrl: string;
  priceWithTax: number;
  discountedPriceWithTax: number;
  item: {
    id: number;
    humanizeName: string;
  };
  material: {
    id: number;
    title: string;
  };
};

export type ProductsResponse = {
  products: Product[];
  meta: {
    hasNext: boolean;
  };
};

export type MaterialGroup = {
  materialId: number;
  materialTitle: string;
  products: Product[];
};
