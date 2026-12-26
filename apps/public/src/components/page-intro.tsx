import { Container } from "@repo/ui";

/** Shared page opening: oversized title on the workshop grid, with optional art. */
export function PageIntro({ title, lead, art, children }:
  { title: string; lead: string; art?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="ui-dark ui-blueprint relative overflow-hidden">
      <Container className="ui-grid items-end pt-16 pb-14 md:pt-28 md:pb-20">
        <div className={`col-span-4 ${art ? "md:col-span-7" : "md:col-span-11"}`}>
          <h1 className="ui-display">{title}</h1>
          <p className="ui-lead ui-muted mt-8">{lead}</p>
          {children}
        </div>
        {art && <div className="col-span-4 md:col-span-5">{art}</div>}
      </Container>
      <div aria-hidden="true" className="ui-swatch flex h-2"><span className="w-1/2 bg-cobalt" /><span className="w-1/6 bg-signal" /></div>
    </div>
  );
}
