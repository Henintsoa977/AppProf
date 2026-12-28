import { useState } from 'react';

/** Etat commun : élément en cours d'édition, de suppression, et message de succès. */
export function useCrud<T>() {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [success, setSuccess] = useState('');

  return { editing, setEditing, deleting, setDeleting, success, setSuccess };
}
