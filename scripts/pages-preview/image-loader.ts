// GitHub Pages preview only (see next.config.ts). Static hosting can't resize
// images, so this serves the original file, prefixed with the site's base path
// (/<repo-name>), which next/image doesn't add on its own.
export default function previewImageLoader({ src, width }: { src: string; width: number }) {
  if (/^https?:\/\//.test(src)) return src;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}?w=${width}`;
}
