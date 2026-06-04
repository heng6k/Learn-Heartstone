import type { ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "./IconButton";

interface ModalProps {
  title: string;
  open: boolean;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, open, children, onClose }: ModalProps) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <section className="modal">
        <header className="modal-header">
          <h2>{title}</h2>
          <IconButton icon={<X size={16} />} label="关闭" onClick={onClose} />
        </header>
        {children}
      </section>
    </div>
  );
}
