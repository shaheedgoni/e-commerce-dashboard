"use client";

import { createContext } from "react";

// Same idea as TitleContext: any page can grab showToast and call it.
//   const { showToast } = useContext(ToastContext);
//   showToast("Order marked as shipped");            -> dark success toast
//   showToast("Couldn't save stock. Try again.", "error"); -> red error toast
export const ToastContext = createContext<{
  showToast: (message: string, type?: "success" | "error") => void;
}>({ showToast: () => {} });
