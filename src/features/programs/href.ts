export function programHref(slug: string) {
  return slug.startsWith("cms-")
    ? "/programs/detail/?slug=" + encodeURIComponent(slug)
    : "/programs/" + slug;
}
