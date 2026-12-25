import { Container } from "@repo/ui";

export function PageIntro({ title, lead, children }: { title: string; lead: string; children?: React.ReactNode }) {
  return (
    <Container className="pt-16 pb-12 md:pt-24">
      <h1 className="ui-display max-w-[16ch]">{title}</h1>
      <p className="ui-lead ui-muted mt-8">{lead}</p>
      {children}
    </Container>
  );
}
