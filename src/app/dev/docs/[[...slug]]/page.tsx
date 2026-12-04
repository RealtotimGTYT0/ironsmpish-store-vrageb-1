import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const DOCS = {
  api: {
    title: "Server API",
    file: "API.md",
    description: "Signed requests, API routes, and response formats.",
  },
  deploy: {
    title: "Deployment",
    file: "DEPLOY.md",
    description: "Configure the database and deploy your fork.",
  },
  plugin: {
    title: "Minecraft plugin",
    file: "PLUGIN.md",
    description: "Connect a Paper server and request the plugin jar.",
  },
} as const;

type DocSlug = keyof typeof DOCS;
type PageProps = { params: Promise<{ slug?: string[] }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const selected = slug?.[0];
  const title = selected && Object.hasOwn(DOCS, selected)
    ? DOCS[selected as DocSlug].title
    : "Developer documentation";

  return {
    title,
    robots: { index: false, follow: false, nocache: true },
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
      return <code className="rounded bg-zinc-950 px-1.5 py-0.5 text-amber-300" key={index}>{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return <a className="underline underline-offset-4" href={link[2]} key={index}>{link[1]}</a>;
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
      elements.push(
        <pre className="overflow-x-auto rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-sm leading-6" key={`code-${index}`}>
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = (heading[1] ?? "").length;
      const content = renderInline(heading[2] ?? "");
      if (level === 1) elements.push(<h1 className="mb-6 text-4xl font-bold tracking-tight text-zinc-100" key={`h-${index}`}>{content}</h1>);
      if (level === 2) elements.push(<h2 className="mb-3 mt-10 border-b border-zinc-800 pb-2 text-2xl font-semibold text-zinc-100" key={`h-${index}`}>{content}</h2>);
      if (level === 3) elements.push(<h3 className="mb-2 mt-7 text-lg font-semibold text-zinc-100" key={`h-${index}`}>{content}</h3>);
      index += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (index < lines.length && (lines[index] ?? "").startsWith("> ")) {
        quoteLines.push((lines[index] ?? "").slice(2));
        index += 1;
      }
      elements.push(
        <blockquote className="my-5 border-l-2 border-amber-400 pl-4 text-zinc-400" key={`quote-${index}`}>
          {renderInline(quoteLines.join(" "))}
        </blockquote>,
      );
      continue;
    }

    if (/^\|/.test(line) && /^\|/.test(lines[index + 1] ?? "") && (lines[index + 1] ?? "").includes("---")) {
      const headers = line.split("|").slice(1, -1).map((value) => value.trim());
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && /^\|/.test(lines[index] ?? "")) {
        rows.push((lines[index] ?? "").split("|").slice(1, -1).map((value) => value.trim()));
        index += 1;
      }
      elements.push(
        <div className="my-5 overflow-x-auto rounded-lg border border-zinc-700" key={`table-${index}`}>
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-zinc-800 text-zinc-100">
              <tr>{headers.map((header, i) => <th className="px-3 py-2 font-semibold" key={i}>{renderInline(header)}</th>)}</tr>
            </thead>
            <tbody>{rows.map((row, rowIndex) => (
              <tr className="border-t border-zinc-800" key={rowIndex}>
                {row.map((cell, cellIndex) => <td className="px-3 py-2 align-top text-zinc-300" key={cellIndex}>{renderInline(cell)}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      elements.push(<ul className="my-4 list-disc space-y-2 pl-6" key={`ul-${index}`}>{items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      elements.push(<ol className="my-4 list-decimal space-y-2 pl-6" key={`ol-${index}`}>{items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>);
      continue;
    }

    const paragraph = [line];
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
    elements.push(<p className="my-4 leading-7 text-zinc-300" key={`p-${index}`}>{renderInline(paragraph.join(" "))}</p>);
  }

  return elements;
}

function DocsHeader() {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
      <Link className="font-bold text-zinc-100 no-underline" href="/dev/docs">
        TokenStore <span className="font-normal text-zinc-400">/ Developer docs</span>
      </Link>
      <div className="flex flex-wrap gap-2">
        <Link className="btn-ghost" href="/">Website</Link>
        <a className="btn-ghost" href="/discord">Join Discord</a>
        <a className="btn" href="/discord">Request plugin jar</a>
      </div>
    </header>
  );
}

export default async function DocsPage({ params }: PageProps) {
  const { slug } = await params;
  const selected = slug?.[0];

  if ((slug && slug.length > 1) || (selected && !Object.hasOwn(DOCS, selected))) notFound();

  if (!selected) {
    return (
      <div className="space-y-8">
        <DocsHeader />
        <section className="py-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">TokenStore documentation</p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl">Build, connect, and run your store.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-7 text-zinc-400">
            Guides for the website, Minecraft server integration, and signed plugin API.
            These pages use the same themes as the rest of the website.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn" href="/discord">Join Realtotim&apos;s Discord</a>
            <a className="btn-ghost" href="/discord">Get the plugin jar</a>
          </div>
          <p className="mt-3 text-sm text-zinc-500">
            Join the Discord server, then DM <strong className="text-zinc-300">@yt_realtotim</strong> to request the plugin jar.
          </p>
        </section>
        <section className="grid gap-4 sm:grid-cols-3">
          {Object.entries(DOCS).map(([docSlug, doc], index) => (
            <Link className="card group no-underline transition hover:border-amber-400" href={`/dev/docs/${docSlug}`} key={docSlug}>
              <span className="text-xs font-mono text-amber-400">{String(index + 1).padStart(2, "0")}</span>
              <h2 className="mt-8 text-xl font-semibold text-zinc-100 group-hover:text-amber-300">{doc.title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{doc.description}</p>
              <span className="mt-5 inline-block text-sm font-semibold text-amber-400">Read guide →</span>
            </Link>
          ))}
        </section>
        <p className="border-t border-zinc-800 pt-5 text-sm text-zinc-500">
          Created by <strong className="text-zinc-300">Realtotim (Realtotim +YT)</strong>. If you fork or use this project, please credit Realtotim on your website.
        </p>
      </div>
    );
  }

  const doc = DOCS[selected as DocSlug];
  const markdown = await fs.readFile(path.join(process.cwd(), "docs", doc.file), "utf8");

  return (
    <div>
      <DocsHeader />
      <div className="grid gap-8 md:grid-cols-[190px_minmax(0,1fr)]">
        <aside className="self-start md:sticky md:top-6">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">Guides</p>
          <nav className="flex flex-wrap gap-2 md:flex-col">
            {Object.entries(DOCS).map(([docSlug, item]) => (
              <Link
                className={`rounded-lg px-3 py-2 text-sm no-underline ${docSlug === selected ? "bg-zinc-800 text-amber-300" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"}`}
                href={`/dev/docs/${docSlug}`}
                key={docSlug}
              >
                {item.title}
              </Link>
            ))}
          </nav>
          <div className="card mt-5 hidden space-y-2 p-4 md:block">
            <p className="text-sm font-semibold text-zinc-100">Need the plugin?</p>
            <p className="text-xs leading-5 text-zinc-400">Join the Discord and DM @yt_realtotim for the jar.</p>
            <a className="btn-ghost inline-block text-center no-underline" href="/discord">Join Discord</a>
          </div>
        </aside>
        <article className="min-w-0">
          {renderMarkdown(markdown)}
          <section className="card mt-10">
            <h2 className="text-lg font-semibold text-zinc-100">Get the Minecraft plugin</h2>
            <p className="my-2 text-sm leading-6 text-zinc-400">
              Join Realtotim&apos;s Discord server, then DM <strong className="text-zinc-200">@yt_realtotim</strong> to request the plugin jar.
            </p>
            <a className="btn inline-block no-underline" href="/discord">Join Discord and request the jar</a>
          </section>
          <p className="mt-8 border-t border-zinc-800 pt-4 text-sm text-zinc-500">
            Created by <strong className="text-zinc-300">Realtotim (Realtotim +YT)</strong>. Please credit Realtotim if you use this project.
          </p>
        </article>
      </div>
    </div>
  );
}
