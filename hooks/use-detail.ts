"use client";

import { useState } from "react";

export type Detail<T> = {
  close: () => void;
  isOpen: boolean;
  open: (value: T) => void;
  value: T | null;
};

/** What a detail sheet shows. Keeps the value while the sheet animates out. */
export function useDetail<T>(): Detail<T> {
  const [value, setValue] = useState<T | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  return {
    close: () => setIsOpen(false),
    isOpen,
    open: (next) => {
      setValue(next);
      setIsOpen(true);
    },
    value,
  };
}
