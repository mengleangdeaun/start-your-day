import sanitizeHtml from "sanitize-html";

/** Job text is written by staff but shown to everyone: keep its formatting, drop code and pasted colours. */
export function cleanHtml(html?: string | null) {
  if (!html) return "";
  const clean = sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: { a: ["href", "target"], img: ["src", "alt"] },
    allowedSchemesByTag: { img: ["http", "https", "data"] },
  })
    // The CRM's editor joins words with these, so lines would break in the middle of a word
    .replace(/&nbsp;|\u00a0/g, " ");

  // The editor saves an empty field as "<p></p>"
  return clean.includes("<img") || clean.replace(/<[^>]*>/g, "").trim() ? clean : "";
}
