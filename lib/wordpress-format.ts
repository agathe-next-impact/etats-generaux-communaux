/**
 * Mise en forme des contenus WordPress, sans dépendance serveur : utilisable dans les composants client.
 */

export function stripHtml(html: string): string {
  const stripped = html.replace(/<[^>]*>/g, "");
  return decodeHtmlEntities(stripped);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function transformWordPressUrls(html: string): string {
  if (!html) return html;

  // Get WordPress domain from API URL
  const wpApiUrl = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "";
  const wpDomain = wpApiUrl.replace("/wp-json/wp/v2", "").replace(/\/$/, "");

  if (!wpDomain) return html;

  // Replace WordPress domain URLs with relative paths
  // Match href="https://wordpress-domain.com/page-slug" or href="https://wordpress-domain.com/page-slug/"
  const domainRegex = new RegExp(
    `href="${wpDomain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(/[^"]*)"`,
    "gi",
  );

  return html.replace(domainRegex, 'href="$1"');
}

export function decodeHtmlEntities(text: string): string {
  if (!text) return text;

  // Create a temporary element to decode HTML entities
  if (typeof document !== "undefined") {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
  }

  // Server-side fallback: decode common HTML entities manually
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&rsquo;/g, "\u2019")
    .replace(/&lsquo;/g, "\u2018")
    .replace(/&rdquo;/g, "\u201D")
    .replace(/&ldquo;/g, "\u201C")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&ndash;/g, "\u2013")
    .replace(/&hellip;/g, "\u2026")
    .replace(/&#8217;/g, "\u2019")
    .replace(/&#8216;/g, "\u2018")
    .replace(/&#8220;/g, "\u201C")
    .replace(/&#8221;/g, "\u201D")
    .replace(/&eacute;/g, "é")
    .replace(/&egrave;/g, "è")
    .replace(/&ecirc;/g, "ê")
    .replace(/&agrave;/g, "à")
    .replace(/&acirc;/g, "â")
    .replace(/&ocirc;/g, "ô")
    .replace(/&ucirc;/g, "û")
    .replace(/&ccedil;/g, "ç")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (match, dec) => String.fromCharCode(dec));
}
