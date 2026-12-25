import type { HTMLAttributes } from "react";

const join = (a: string, b?: string) => (b ? `${a} ${b}` : a);

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={join("ui-container", className)} {...props} />;
}

export function Section({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={join("ui-section", className)} {...props} />;
}
