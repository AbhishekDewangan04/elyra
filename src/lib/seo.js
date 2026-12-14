export function pageMeta({ title, description, path = "/" }) {
  const full = title.includes("Elyra") ? title : `${title} · Elyra`;
  return {
    meta: [
      { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Elyra" },
    { property: "og:url", content: path },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
    ],
  };
}