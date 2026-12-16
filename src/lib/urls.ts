export function mediaUrl(key: string): string {
  const clean = key.replace(/^\/+/, "");
  return `/media/${clean}`;
}

export function clippingPngUrl(editionDate: string, slug: string): string {
  return `/clippings/${editionDate}/${slug}.png`;
}

export function epubUrl(editionDate: string): string {
  return `/downloads/${editionDate}/edition.epub`;
}

export function editionPdfUrl(_editionDate: string): string | null {
  return null;
}

export function pagePdfUrl(
  _editionDate: string,
  _pageNumber: number
): string | null {
  return null;
}

export function clippingPdfUrl(
  _editionDate: string,
  _slug: string
): string | null {
  return null;
}
