export type summaryProps = {
  from: string;
  to: string;
  revenueMinor: number;
  orderCount: number;
  averageOrderValueMinor: number;
  byChannel: {
    web: channelTotalProps;
    pos: channelTotalProps;
  };
};

export type channelTotalProps = {
  revenueMinor: number;
  orderCount: number;
};

export type salesDayProps = {
  date: string;
  revenueMinor: number;
  orderCount: number;
};

export type topProductProps = {
  productId: string;
  productName: string;
  quantity: number;
  revenueMinor: number;
};

export type lowStockItemProps = {
  variantId: string;
  sku: string;
  productName: string;
  variantName: string;
  stockQuantity: number;
};

export type lowStockProps = {
  threshold: number;
  items: lowStockItemProps[];
};
