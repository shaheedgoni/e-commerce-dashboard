import { badgeVariant } from "@/components/ui/badge";

type statusInfo = {
  label: string;
  variant: badgeVariant;
};

export const orderStateMap: Record<string, statusInfo> = {
  Open: {
    label: "Open",
    variant: "neutral",
  },
  pending_payment: {
    label: "Pending payment",
    variant: "warning",
  },
  paid: {
    label: "Paid",
    variant: "info",
  },
  shipped: {
    label: "Shipped",
    variant: "purple",
  },
  delivered: {
    label: "Delivered",
    variant: "success",
  },
  cancelled: {
    label: "Cancelled",
    variant: "neutral",
  },
};

export const channelMap: Record<string, statusInfo> = {
  web: {
    label: "Web",
    variant: "outline",
  },
  pos: {
    label: "POS",
    variant: "outline",
  },
};

export const productStatusMap: Record<string, statusInfo> = {
  active: {
    label: "Active",
    variant: "success",
  },
  draft: {
    label: "Draft",
    variant: "neutral",
  },
  archived: {
    label: "Archived",
    variant: "outline",
  },
};

export const variantStatusMap: Record<string, statusInfo> = {
  active: {
    label: "Active",
    variant: "success",
  },
  inactive: {
    label: "Inactive",
    variant: "neutral",
  },
};
