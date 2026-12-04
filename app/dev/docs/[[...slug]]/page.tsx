import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const DOCS = {
  api: { title: "Server API", file: "API.md", description: "Routes, signing, payloads, and responses." },
  deploy: { title: "Deployment", file: "DEPLOY.md", description: "Deploy the database and website." },
  plugin: { title: "Minecraft plugin", file: "PLUGIN.md", description: "Build, install, and configure the plugin." },
} as const;

type DocSlug = keyof typeof DOCS;
type PageProps = { params: Promise<{ slug?: string[] }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const selected = slug?.[0];
  const title = selected && selected in DOCS
    ? DOCS[selected as DocSlug].title
    : "Developer documentation";

  return {
    title,
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export function generateStaticParams() {
  return [
    { slug: [] },
    ...Object.keys(DOCS).map((slug) => ({ slug: [slug] })),
  ];
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]}>{link[1]}</a>;
    }
    return part;
  });
}

function renderMarkdown(markdown: string): ReactNode[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const elements: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").startsWith("```")) {
        codeLines.push(lines[index] ?? "");
        index += 1;
      }
      index += 1;
      elements.push(<pre key={`code-${index}`}><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = (heading[1] ?? "").length;
      const content = renderInline(heading[2] ?? "");
      if (level === 1) elements.push(<h1 key={`h-${index}`}>{content}</h1>);
      if (level === 2) elements.push(<h2 key={`h-${index}`}>{content}</h2>);
      if (level === 3) elements.push(<h3 key={`h-${index}`}>{content}</h3>);
      index += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (index < lines.length && (lines[index] ?? "").startsWith("> ")) {
        quoteLines.push((lines[index] ?? "").slice(2));
        index += 1;
      }
      elements.push(<blockquote key={`quote-${index}`}>{renderInline(quoteLines.join(" "))}</blockquote>);
      continue;
    }

    if (/^\|/.test(line) && /^\|/.test(lines[index + 1] ?? "")) {
      const separator = lines[index + 1] ?? "";
      if (separator.includes("---")) {
        const headers = line.split("|").slice(1, -1).map((value) => value.trim());
        const rows: string[][] = [];
        index += 2;
        while (index < lines.length && /^\|/.test(lines[index] ?? "")) {
          rows.push((lines[index] ?? "").split("|").slice(1, -1).map((value) => value.trim()));
          index += 1;
        }
        elements.push(
          <div className="table-wrap" key={`table-${index}`}>
            <table>
              <thead><tr>{headers.map((header, i) => <th key={i}>{renderInline(header)}</th>)}</tr></thead>
              <tbody>{rows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>,
        );
        continue;
      }
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      elements.push(<ul key={`ul-${index}`}>{items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      elements.push(<ol key={`ol-${index}`}>{items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>);
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() &&
      !/^(#{1,3})\s|^```|^>\s|^\s*[-*]\s+|^\d+\.\s+/.test(lines[index] ?? "") &&
      !/^\|/.test(lines[index] ?? "")
    ) {
      paragraph.push(lines[index] ?? "");
      index += 1;
    }
    elements.push(<p key={`p-${index}`}>{renderInline(paragraph.join(" "))}</p>);
  }

  return elements;
}

export default async function DocsPage({ params }: PageProps) {
  const { slug } = await params;
  const selected = slug?.[0];

  if (selected && !(selected in DOCS)) notFound();

  if (!selected) {
    return (
      <main className="docs-shell">
        <header className="docs-header">
          <div className="docs-brand">TokenStore <span>Developer Docs</span></div>
        </header>
        <section className="docs-index">
          <div className="docs-eyebrow">Documentation</div>
          <h1>Build and operate TokenStore</h1>
          <p className="docs-lead">Everything you need to deploy the website, connect a Minecraft server, and integrate the signed API.</p>
          <div className="doc-card-grid">
            {Object.entries(DOCS).map(([slug, doc]) => (
              <Link className="doc-card" href={`/dev/docs/${slug}`} key={slug}>
                <span className="doc-card-number">{String(Object.keys(DOCS).indexOf(slug) + 1).padStart(2, "0")}</span>
                <h2>{doc.title}</h2>
                <p>{doc.description}</p>
                <span className="doc-card-link">Read guide <span aria-hidden="true">-&gt;</span></span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    );
  }

  const doc = DOCS[selected as DocSlug];
  const markdown = await fs.readFile(path.join(process.cwd(), "docs", doc.file), "utf8");

  return (
    <main className="docs-shell">
      <header className="docs-header">
        <div className="docs-brand">TokenStore <span>Developer Docs</span></div>
      </header>
      <div className="docs-layout">
        <aside className="docs-sidebar">
          <div className="sidebar-label">Guides</div>
          <nav>
            {Object.entries(DOCS).map(([slug, item]) => (
              <Link className={slug === selected ? "active" : ""} href={`/dev/docs/${slug}`} key={slug}>
                {item.title}
              </Link>
            ))}
          </nav>
        </aside>
        <article className="docs-content">
          {renderMarkdown(markdown)}
        </article>
      </div>
    </main>
  );
}
