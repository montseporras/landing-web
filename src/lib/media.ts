/**
 * Reglas compartidas para archivos subidos desde el panel.
 *
 * Se validan DOS veces: en el navegador (feedback inmediato) y en la server
 * action (seguridad real). Los SVG quedan excluidos porque pueden contener
 * scripts (XSS almacenado).
 */

export const MAX_IMAGE_MB = 8;
/**
 * 50 MB es el máximo por archivo del plan gratuito de Supabase. Los archivos
 * suben directo del navegador a Supabase (ver adminCreateUpload), así que el
 * tope de 4,5 MB por request de Vercel ya no aplica.
 */
export const MAX_FILE_MB = 50;

export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif", "gif"];

export const FILE_EXTENSIONS = [
  ...IMAGE_EXTENSIONS,
  "pdf",
  "mp3",
  "m4a",
  "wav",
  "ogg",
  "mp4",
  "webm",
  "zip",
  "epub",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
];

export function fileExtension(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

export const AUDIO_EXTENSIONS = ["mp3", "m4a", "wav", "ogg"];

/**
 * ¿La URL apunta a un audio? Se mira la extensión del path (ignorando el
 * `?token=…` de las URLs firmadas) para mostrar un reproductor en vez de
 * abrir el archivo en otra pestaña.
 */
export function isAudioUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    // no es una URL absoluta: se usa tal cual
  }
  return AUDIO_EXTENSIONS.includes(fileExtension(path));
}

/**
 * Valida extensión y tamaño. Devuelve un mensaje de error amigable o null.
 * `kind` decide la lista de extensiones y el peso máximo permitido.
 */
export function validateUpload(
  file: { name: string; size: number },
  kind: "image" | "file",
): string | null {
  const allowed = kind === "image" ? IMAGE_EXTENSIONS : FILE_EXTENSIONS;
  const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_FILE_MB;

  const ext = fileExtension(file.name);
  if (!allowed.includes(ext)) {
    return kind === "image"
      ? `Formato no permitido. Usá JPG, PNG o WebP.`
      : `Formato no permitido (.${ext || "?"}). Formatos aceptados: PDF, audio, video, imágenes, ZIP u Office.`;
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `El archivo pesa más de ${maxMb} MB. Comprimilo e intentá de nuevo.`;
  }
  if (file.size === 0) {
    return "El archivo está vacío.";
  }
  return null;
}

/** Especificaciones recomendadas por tipo de imagen, para mostrar en el panel. */
export const IMAGE_SPECS = {
  hero: `Recomendado: 1000×1150 px (vertical 7:8) · JPG, PNG o WebP · máx. ${MAX_IMAGE_MB} MB`,
  aboutPhoto: `Recomendado: 800×1000 px (vertical 4:5) · JPG, PNG o WebP · máx. ${MAX_IMAGE_MB} MB`,
  gallery: `Recomendado: 800×800 px (cuadrada) · JPG, PNG o WebP · máx. ${MAX_IMAGE_MB} MB`,
  /** Regalos → "Imagen de tarjeta": usada en /regalos y listados horizontales. */
  giftCover: `Recomendado: 1280×720 px (horizontal 16:9) · JPG, PNG o WebP · máx. ${MAX_IMAGE_MB} MB`,
  /**
   * Regalos → "Imagen para regalo destacado" (campo `featured_image`,
   * opcional): coincide con el contenedor VERTICAL 4:5 del bloque destacado
   * del Home (ver src/components/sections/featured-gift.tsx). Es un campo
   * aparte de `giftCover` — cada uno se usa en su propio contenedor, así que
   * ninguna de las dos imágenes se recorta por una proporción ajena.
   */
  ebookCover: `Recomendado: 1000×1250 px (vertical 4:5, como la portada de un ebook) · JPG, PNG o WebP · máx. ${MAX_IMAGE_MB} MB`,
  downloadFile: `PDF, audio, video, ZIP u Office · máx. ${MAX_FILE_MB} MB`,
} as const;
