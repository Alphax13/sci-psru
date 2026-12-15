"use client";
import { useState, type ReactNode } from "react";
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className="cms-menu"
      aria-controls="cms-navigation"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
    >
      {children}
    </button>
  );
}
