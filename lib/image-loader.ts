export default function imageLoader({ src }: { src: string }) {
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("blob:")
  ) {
    return src;
  }
  if (prefix && !src.startsWith(prefix)) {
    return `${prefix}${src.startsWith("/") ? src : `/${src}`}`;
  }
  return src;
}
