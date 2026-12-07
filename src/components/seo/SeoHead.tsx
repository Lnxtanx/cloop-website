import { useEffect } from "react";

export const SITE_ORIGIN = (
  import.meta.env.VITE_PUBLIC_SITE_URL || "https://learn.cloopapp.com"
).replace(/\/+$/, "");

export function toAbsoluteSiteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${SITE_ORIGIN}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_ORIGIN}${cleanPath}`;
}

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: "website" | "article";
  ogImage?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMetaTag(
  selectorAttr: "name" | "property",
  key: string,
  content: string
): void {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${selectorAttr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(selectorAttr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === "undefined") return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function SeoHead({
  title,
  description,
  canonicalPath = "/",
  ogType = "website",
  ogImage = "/favicon.ico",
  noindex = false,
  structuredData,
}: SeoHeadProps): null {
  const canonicalUrl = toAbsoluteSiteUrl(canonicalPath);
  const absoluteImage = toAbsoluteSiteUrl(ogImage);
  const robotsValue = noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  const jsonLdPayload = structuredData ? JSON.stringify(structuredData) : null;

  useEffect(() => {
    if (typeof document === "undefined") return;

    document.title = title;
    upsertMetaTag("name", "description", description);
    upsertMetaTag("name", "robots", robotsValue);
    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag("property", "og:title", title);
    upsertMetaTag("property", "og:description", description);
    upsertMetaTag("property", "og:type", ogType);
    upsertMetaTag("property", "og:url", canonicalUrl);
    upsertMetaTag("property", "og:site_name", "Cloop");
    upsertMetaTag("property", "og:image", absoluteImage);

    upsertMetaTag("name", "twitter:card", "summary_large_image");
    upsertMetaTag("name", "twitter:title", title);
    upsertMetaTag("name", "twitter:description", description);
    upsertMetaTag("name", "twitter:image", absoluteImage);

    const existingScript = document.head.querySelector<HTMLScriptElement>(
      'script[data-cloop-seo-jsonld="true"]'
    );

    if (jsonLdPayload) {
      const script = existingScript || document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-cloop-seo-jsonld", "true");
      script.textContent = jsonLdPayload;
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const dynamicJsonLd = document.head.querySelector<HTMLScriptElement>(
        'script[data-cloop-seo-jsonld="true"]'
      );
      if (dynamicJsonLd && jsonLdPayload) {
        dynamicJsonLd.remove();
      }
    };
  }, [title, description, robotsValue, canonicalUrl, ogType, absoluteImage, jsonLdPayload]);

  return null;
}
