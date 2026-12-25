import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Base = { id: string; label: string; hint?: string };

/** Form foundations only: no submission logic. */
export function Field({ id, label, hint, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="ui-field" htmlFor={id}>
      {label}
      <input id={id} className="ui-input" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <span id={`${id}-hint`} className="ui-hint">{hint}</span>}
    </label>
  );
}

export function TextArea({ id, label, hint, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="ui-field" htmlFor={id}>
      {label}
      <textarea id={id} className="ui-input" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <span id={`${id}-hint`} className="ui-hint">{hint}</span>}
    </label>
  );
}
