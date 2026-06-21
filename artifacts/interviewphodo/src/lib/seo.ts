import { useEffect } from "react";

interface SEOOptions {
  title: string;
  description?: string;
  canonical?: string;
  noIndex?: boolean;
}

const BASE_TITLE = "InterviewPhodo";
const DEFAULT_DESC =
  "AI-powered mock interviews for Indian BTech placement prep. Practice for TCS, Infosys, Wipro, Zoho and more — real-time AI feedback, score reports, and filler detection.";

export function useSEO({ title, description, canonical, noIndex = false }: SEOOptions) {
  useEffect(() => {
    // title
    document.title = title.includes(BASE_TITLE) ? title : `${title} | ${BASE_TITLE}`;

    // description
    const desc = description ?? DEFAULT_DESC;
    setMeta("name", "description", desc);
    setMeta("property", "og:description", desc);
    setMeta("name", "twitter:description", desc);

    // og:title / twitter:title
    setMeta("property", "og:title", document.title);
    setMeta("name", "twitter:title", document.title);

    // canonical
    if (canonical) setLink("canonical", canonical);

    // robots
    setMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large");

    return () => {
      document.title = `${BASE_TITLE} — AI Mock Interviews for BTech Placement`;
    };
  }, [title, description, canonical, noIndex]);
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function setLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}
