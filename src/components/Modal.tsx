import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="modal__header">
        <h2>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer">
          <X aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
