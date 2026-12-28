"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Bảng trượt từ đáy màn hình. Nút type="submit" bên trong tự đóng hộp thoại. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={label}
      className="sheet"
    >
      <form method="dialog" className="p-5 pb-8">
        {children}
      </form>
    </dialog>
  );
}
