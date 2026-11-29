import {
  lowStockProps,
  salesDayProps,
  summaryProps,
  topProductProps,
} from "@/types/dashboardTypes";
import { api } from "../api";

export async function GetSummary(from: string, to: string) {
  const response = await api.get<summaryProps>("/admin/dashboard/summary", {
    params: {
      from: from || undefined,
      to: to || undefined,
    },
  });

  return response.data;
}

export async function GetSalesByDay(from: string, to: string) {
  const response = await api.get<salesDayProps[]>(
    "/admin/dashboard/sales-by-day",
    {
      params: {
        from: from || undefined,
        to: to || undefined,
      },
    },
  );

  return response.data;
}

export async function GetTopProducts(from: string, to: string) {
  const response = await api.get<topProductProps[]>(
    "/admin/dashboard/top-products",
    {
      params: {
        from: from || undefined,
        to: to || undefined,
      },
    },
  );

  return response.data;
}

export async function GetLowStock() {
  const response = await api.get<lowStockProps>("/admin/dashboard/low-stock");

  return response.data;
}
