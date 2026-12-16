import Image from "next/image";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Markdown → React elements. Raw HTML in a post is NOT rendered (no rehype-raw),
// so a post can never inject scripts. Images must live in public/blog/.
const components: Components = {
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//.test(href);
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => {
    if (typeof src !== "string" || !src.startsWith("/blog/")) return null;
    return (
      <span className="my-10 block overflow-hidden rounded-2xl border border-line">
        <Image src={src} alt={alt ?? ""} width={1360} height={800} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full" />
      </span>
    );
  },
  table: ({ children }) => (
    <div className="my-8 overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

export function Markdown({ source }: { source: string }) {
  return (
    <div className="article">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
        {source}
      </ReactMarkdown>
    </div>
  );
}
