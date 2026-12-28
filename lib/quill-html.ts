/**
 * The Quill editor used here before stored every list as a flat <ol>: bullets are only marked
 * `data-list="bullet"` and nesting is a `ql-indent-N` class. Rebuild those as real <ul>/<ol>,
 * or bullets would open as numbers.
 */
export function fromQuillHtml(html: string): string {
  return html.replace(/<(ol|ul)\b[^>]*>((?:(?!<\/?[ou]l\b)[\s\S])*)<\/\1>/g, (whole, tag: string, inner: string) => {
    if (!/<li[^>]*(?:data-list=|ql-indent-)/.test(inner)) return whole;

    const open: { tag: string; level: number }[] = [];
    let out = "";
    const close = () => (out += `</li></${open.pop()!.tag}>`);

    for (const [, attrs, text] of inner.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)) {
      const level = Number(/ql-indent-(\d)/.exec(attrs)?.[1] ?? 0);
      const kind = /data-list="([^"]*)"/.exec(attrs)?.[1];
      const itemTag = kind ? (kind === "ordered" ? "ol" : "ul") : tag;

      while (open.length && open[open.length - 1].level > level) close();
      if (open.length && open[open.length - 1].level === level && open[open.length - 1].tag !== itemTag) close();

      if (open.length && open[open.length - 1].level === level) {
        out += "</li>";
      } else {
        out += `<${itemTag}>`;
        open.push({ tag: itemTag, level });
      }
      out += `<li>${text}`;
    }
    while (open.length) close();
    return out;
  });
}
