import { Fragment, type ReactNode } from 'react';

// Light formatting an admin can use inside any text:  **bold**  *italic*  `code`  [link text](https://example.com)
// The text is turned into React elements (never into raw HTML), and a link may only be http(s), mailto, a page of this site or an anchor.
const TOKEN = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\))/g;
export const safeHref = (u: string) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(u.trim()) ? u.trim() : '');

export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = []; let last = 0, k = 0, m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('**')) out.push(<strong key={k++}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith('`')) out.push(<code key={k++}>{t.slice(1, -1)}</code>);
    else if (t.startsWith('[')) {
      const c = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(t), href = c ? safeHref(c[2]) : '';
      if (c && href) { const ext = /^https?:/i.test(href); out.push(<a key={k++} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{c[1]}</a>); } else out.push(t);
    } else out.push(<em key={k++}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

// Blank line = new paragraph, single line break = <br>.
export function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>
          {para.split('\n').map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={l} /></Fragment>)}
        </p>
      ))}
    </>
  );
}
