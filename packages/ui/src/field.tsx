import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type Base = { id: string; label: string; hint?: string; error?: string };

/** Form foundations only: no submission logic. */
function Frame({ id, label, hint, error, children }: Base & { children: ReactNode }) {
  return (
    <div className="ui-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <span id={`${id}-hint`} className="ui-hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="ui-error">{error}</span>}
    </div>
  );
}

const control = ({ id, hint, error }: Base) => ({
  id,
  className: "ui-input",
  "aria-invalid": error ? true : undefined,
  "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
});

export function Field({ id, label, hint, error, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const base = { id, label, hint, error };
  return <Frame {...base}><input {...control(base)} {...props} /></Frame>;
}

export function TextArea({ id, label, hint, error, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const base = { id, label, hint, error };
  return <Frame {...base}><textarea {...control(base)} {...props} /></Frame>;
}

export function Select({ id, label, hint, error, ...props }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const base = { id, label, hint, error };
  return <Frame {...base}><select {...control(base)} {...props} /></Frame>;
}
