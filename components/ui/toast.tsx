"use client";

import { ToastContext } from "@/lib/toastContext";
import { Check, CircleAlert, X } from "lucide-react";
import { useRef, useState } from "react";

type toastProps = {
  id: number;
  message: string;
  type: "success" | "error";
};

// Wraps the whole app (see app/layout.tsx).
// Holds the list of toasts and draws them in the bottom-right corner.
export default function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<toastProps[]>([]);
  const nextId = useRef(1); // gives every toast its own number

  function removeToast(id: number) {
    // "old" is the list as it is RIGHT NOW (the timer below runs 4s later,
    // so we can't trust the toasts variable from when it was created)
    setToasts((old) => {
      const newList: toastProps[] = [];
      for (let i = 0; i < old.length; i++) {
        if (old[i].id !== id) {
          newList.push(old[i]);
        }
      }
      return newList;
    });
  }

  function showToast(message: string, type: "success" | "error" = "success") {
    const id = nextId.current;
    nextId.current = nextId.current + 1;

    setToasts((old) => {
      const newList: toastProps[] = [];
      for (let i = 0; i < old.length; i++) {
        newList.push(old[i]);
      }
      newList.push({ id, message, type });
      return newList;
    });

    // auto-dismiss after 4 seconds
    setTimeout(() => removeToast(id), 4000);
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end">
        {toasts.map((toast) =>
          toast.type === "success" ? (
            <div
              key={toast.id}
              className="flex items-center gap-3 bg-stone-900 text-white text-sm rounded-lg pl-4 pr-3 py-3 shadow-lg min-w-72"
            >
              <Check size={16} className="text-emerald-400" />
              <span className="flex-1">{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-stone-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div
              key={toast.id}
              className="flex items-center gap-3 bg-surface border border-red-200 text-ink text-sm rounded-lg pl-4 pr-3 py-3 shadow-lg min-w-72"
            >
              <CircleAlert size={16} className="text-danger" />
              <span className="flex-1">{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-ink-muted hover:text-ink cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          ),
        )}
      </div>
    </ToastContext.Provider>
  );
}
