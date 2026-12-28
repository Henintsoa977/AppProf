import { useState, type FormEvent } from 'react';
import { toFrenchDbError } from '../utils/dbErrors';
import { parseNumber } from '../utils/format';
import Modal from './Modal';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select';
  required?: boolean;
  options?: { value: string; label: string }[];
  /** Pour les nombres : valeur maximale. */
  max?: number;
  pattern?: RegExp;
  patternMessage?: string;
}

export type FormValues = Record<string, string>;

interface FormModalProps {
  title: string;
  fields: Field[];
  initial: FormValues;
  onSubmit: (values: FormValues) => Promise<void>;
  onClose: () => void;
}

function validate(fields: Field[], values: FormValues): string {
  for (const field of fields) {
    const value = (values[field.name] ?? '').trim();
    if (!value) {
      if (field.required) return `Le champ « ${field.label} » est obligatoire.`;
      continue;
    }
    if (field.type === 'number') {
      const n = parseNumber(value);
      if (!(n > 0) || (field.max !== undefined && n > field.max)) {
        return `« ${field.label} » doit être un nombre supérieur à 0 et au maximum égal à ${field.max}.`;
      }
    }
    if (field.pattern && !field.pattern.test(value)) return field.patternMessage ?? 'Format invalide.';
  }
  return '';
}

export default function FormModal({ title, fields, initial, onSubmit, onClose }: FormModalProps) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = validate(fields, values);
    setError(problem);
    if (problem) return;
    setSaving(true);
    try {
      await onSubmit(Object.fromEntries(fields.map((f) => [f.name, (values[f.name] ?? '').trim()])));
      onClose();
    } catch (err) {
      setError(toFrenchDbError(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {fields.map((field) => {
          const props = {
            name: field.name,
            value: values[field.name] ?? '',
            onChange: (e: { target: { value: string } }) =>
              setValues((v) => ({ ...v, [field.name]: e.target.value })),
          };
          return (
            <label className="field" key={field.name}>
              {field.label}
              {field.type === 'select' ? (
                <select {...props}>
                  <option value="">{field.required ? 'Choisir...' : 'Aucun'}</option>
                  {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input {...props} type={field.type === 'date' ? 'date' : 'text'} inputMode={field.type === 'number' ? 'decimal' : undefined} />
              )}
            </label>
          );
        })}
        {error && <p className="alert alert--error" role="alert">{error}</p>}
        <div className="actions actions--end">
          <button type="button" className="button button--secondary" onClick={onClose}>Annuler</button>
          <button className="button" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
        </div>
      </form>
    </Modal>
  );
}
