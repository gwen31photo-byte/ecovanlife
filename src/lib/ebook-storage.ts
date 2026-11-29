import { access, readFile, stat } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path from "node:path";
import { getPaidEbookBySlug, type EbookSlug } from "@/content/ebooks";

export type PdfReadResult =
  | {
      ok: true;
      buffer: Buffer;
      size: number;
      fileName: string;
    }
  | {
      ok: false;
      code:
        | "storage_not_configured"
        | "unsafe_storage_dir"
        | "unknown_ebook"
        | "file_missing";
      message: string;
    };

function resolveSafeStorageDir():
  | { ok: true; dir: string }
  | {
      ok: false;
      code: "storage_not_configured" | "unsafe_storage_dir";
      message: string;
    } {
  const rawDir = process.env.EBOOKS_STORAGE_DIR?.trim();
  if (!rawDir) {
    return {
      ok: false,
      code: "storage_not_configured",
      message:
        "EBOOKS_STORAGE_DIR n’est pas configuré sur le serveur. Les PDF payants doivent être stockés dans un dossier privé hors du dépôt Git et hors de public/.",
    };
  }

  const resolvedDir = path.resolve(rawDir);
  const publicDir = path.resolve(process.cwd(), "public");
  const relativeToPublic = path.relative(publicDir, resolvedDir);

  if (
    relativeToPublic === "" ||
    (!relativeToPublic.startsWith("..") && !path.isAbsolute(relativeToPublic))
  ) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message:
        "Configuration refusée : EBOOKS_STORAGE_DIR ne doit jamais pointer vers le dossier public/.",
    };
  }

  return { ok: true, dir: resolvedDir };
}

export async function readPaidEbookPdf(slug: string): Promise<PdfReadResult> {
  const ebook = getPaidEbookBySlug(slug);
  if (!ebook) {
    return {
      ok: false,
      code: "unknown_ebook",
      message: "Guide introuvable.",
    };
  }

  const storage = resolveSafeStorageDir();
  if (!storage.ok) {
    return storage;
  }

  const filePath = path.resolve(storage.dir, ebook.pdfFileName);
  const relativePath = path.relative(storage.dir, filePath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message: "Chemin de fichier invalide.",
    };
  }

  try {
    await access(/*turbopackIgnore: true*/ filePath, fsConstants.R_OK);
    const [fileStats, buffer] = await Promise.all([
      stat(/*turbopackIgnore: true*/ filePath),
      readFile(/*turbopackIgnore: true*/ filePath),
    ]);
    return {
      ok: true,
      buffer,
      size: fileStats.size,
      fileName: ebook.pdfFileName,
    };
  } catch {
    return {
      ok: false,
      code: "file_missing",
      message: `Fichier PDF absent dans EBOOKS_STORAGE_DIR (${ebook.pdfFileName}).`,
    };
  }
}

export async function checkPaidEbookAvailability(
  slug: EbookSlug
): Promise<boolean> {
  const ebook = getPaidEbookBySlug(slug);
  if (!ebook) return false;
  const storage = resolveSafeStorageDir();
  if (!storage.ok) return false;

  const filePath = path.resolve(storage.dir, ebook.pdfFileName);
  try {
    await access(/*turbopackIgnore: true*/ filePath, fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}
