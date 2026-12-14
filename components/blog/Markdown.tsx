import { Fragment, type ReactNode } from "react";

/** Only these link targets are allowed; anything else (javascript:, data:...) is shown as plain text. */
const safeUrl = (u: string) => (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u.trim()) ? u.trim() : null);

const INLINE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|!\[[^\]\n]*\]\([^)\n]+\)|\[[^\]\n]+\]\([^)\n]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    let m: RegExpMatchArray | null;
    if ((m = part.match(/^\*\*([^*]+)\*\*$/))) return <strong key={i}>{m[1]}</strong>;
    if ((m = part.match(/^\*([^*]+)\*$/)) || (m = part.match(/^_([^_]+)_$/))) return <em key={i}>{m[1]}</em>;
    if ((m = part.match(/^`([^`]+)`$/))) return <code key={i} className="rounded bg-soft px-1.5 py-0.5 text-[0.9em]">{m[1]}</code>;
    if ((m = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) {
      const src = safeUrl(m[2]);
      // eslint-disable-next-line @next/next/no-img-element
      return src ? <img key={i} src={src} alt={m[1]} loading="lazy" className="my-4 h-auto max-w-full rounded-xl" /> : m[1];
    }
    if ((m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/))) {
      const href = safeUrl(m[2]);
      if (!href) return m[1];
      const external = /^https?:\/\//i.test(href);
      return (
        <a key={i} href={href} className="font-semibold text-accent-700 underline underline-offset-2 hover:text-brand" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m[1]}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0, key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    let m: RegExpMatchArray | null;
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      out.push(<pre key={key++} className="my-4 overflow-x-auto rounded-xl bg-brand-950 p-4 text-sm text-white"><code>{code.join("\n")}</code></pre>);
    } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const level = m[1].length;
      const cls = level === 1 ? "mt-10 text-2xl font-bold text-brand" : level === 2 ? "mt-8 text-xl font-bold text-brand" : "mt-6 text-lg font-bold text-brand";
      const Tag = (level === 1 ? "h2" : level === 2 ? "h3" : "h4") as "h2" | "h3" | "h4";
      out.push(<Tag key={key++} className={cls}>{inline(m[2])}</Tag>);
      i++;
    } else if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      out.push(<hr key={key++} className="my-8 border-line" />); i++;
    } else if (line.startsWith(">")) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) q.push(lines[i++].replace(/^>\s?/, ""));
      out.push(<blockquote key={key++} className="my-4 border-l-4 border-accent pl-4 italic text-ink/80">{inline(q.join(" "))}</blockquote>);
    } else if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^[-*]\s+/, ""));
      out.push(<ul key={key++} className="my-4 list-disc space-y-1.5 pl-6">{items.map((t, n) => <li key={n}>{inline(t)}</li>)}</ul>);
    } else if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s+/, ""));
      out.push(<ol key={key++} className="my-4 list-decimal space-y-1.5 pl-6">{items.map((t, n) => <li key={n}>{inline(t)}</li>)}</ol>);
    } else {
      const p: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|[-*]\s+|\d+\.\s+)/.test(lines[i])) p.push(lines[i++]);
      out.push(<p key={key++} className="my-4 leading-relaxed">{inline(p.join(" "))}</p>);
    }
  }
  return <div className="text-ink/90">{out}</div>;
}
