/** Remounts on navigation, so each page fades in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="ui-page">{children}</div>;
}
