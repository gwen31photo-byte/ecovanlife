import { access, open, realpath, stat } from "node:fs/promises";
import { constants as fsConstants, createReadStream } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { getPaidEbookBySlug, type EbookSlug } from "@/content/ebooks";

const PDF_MAGIC = Buffer.from("%PDF-", "ascii");

export type PdfOpenResult =
  | {
      ok: true;
      stream: ReadableStream<Uint8Array>;
      size: number;
      fileName: string;
    }
  | {
      ok: false;
      code:
        | "storage_not_configured"
        | "unsafe_storage_dir"
        | "unknown_ebook"
        | "file_missing"
        | "invalid_pdf";
      message: string;
    };

export type StorageDirResolution =
  | { ok: true; dir: string }
  | {
      ok: false;
      code: "storage_not_configured" | "unsafe_storage_dir";
      message: string;
    };

function isInsideOrEqual(parentDir: string, candidateDir: string): boolean {
  const rel = path.relative(parentDir, candidateDir);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export async function resolveSafeStorageDir(
  overrideDir?: string
): Promise<StorageDirResolution> {
  const rawDir = (overrideDir ?? process.env.EBOOKS_STORAGE_DIR)?.trim();
  if (!rawDir) {
    return {
      ok: false,
      code: "storage_not_configured",
      message:
        "EBOOKS_STORAGE_DIR n’est pas configuré sur le serveur. Les PDF payants doivent être stockés dans un dossier privé hors du dépôt Git et hors de public/.",
    };
  }

  const repoRoot = await realpath(/*turbopackIgnore: true*/ process.cwd());
  const publicDir = path.resolve(repoRoot, "public");
  const resolvedRaw = path.resolve(rawDir);

  if (
    isInsideOrEqual(publicDir, resolvedRaw) ||
    isInsideOrEqual(repoRoot, resolvedRaw)
  ) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message:
        "Configuration refusée : EBOOKS_STORAGE_DIR doit être strictement en dehors du dépôt Git et de public/.",
    };
  }

  let canonicalDir: string;
  try {
    canonicalDir = await realpath(/*turbopackIgnore: true*/ resolvedRaw);
  } catch {
    return {
      ok: false,
      code: "storage_not_configured",
      message: "Le dossier EBOOKS_STORAGE_DIR n’existe pas ou est inaccessible.",
    };
  }

  if (
    isInsideOrEqual(publicDir, canonicalDir) ||
    isInsideOrEqual(repoRoot, canonicalDir)
  ) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message:
        "Configuration refusée : EBOOKS_STORAGE_DIR (après résolution des liens symboliques) pointe dans le dépôt ou public/.",
    };
  }

  return { ok: true, dir: canonicalDir };
}

async function resolveAndValidatePdfFile(
  slug: string,
  overrideDir?: string
): Promise<
  | { ok: true; canonicalPath: string; size: number; fileName: string }
  | {
      ok: false;
      code:
        | "storage_not_configured"
        | "unsafe_storage_dir"
        | "unknown_ebook"
        | "file_missing"
        | "invalid_pdf";
      message: string;
    }
> {
  const ebook = getPaidEbookBySlug(slug);
  if (!ebook) {
    return {
      ok: false,
      code: "unknown_ebook",
      message: "Guide introuvable.",
    };
  }

  const storage = await resolveSafeStorageDir(overrideDir);
  if (!storage.ok) {
    return storage;
  }

  const candidatePath = path.resolve(storage.dir, ebook.pdfFileName);
  if (!isInsideOrEqual(storage.dir, candidatePath)) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message: "Chemin de fichier invalide.",
    };
  }

  let canonicalFile: string;
  try {
    await access(/*turbopackIgnore: true*/ candidatePath, fsConstants.R_OK);
    canonicalFile = await realpath(/*turbopackIgnore: true*/ candidatePath);
  } catch {
    return {
      ok: false,
      code: "file_missing",
      message: `Fichier PDF absent dans EBOOKS_STORAGE_DIR (${ebook.pdfFileName}).`,
    };
  }

  const repoRoot = await realpath(/*turbopackIgnore: true*/ process.cwd());
  const publicDir = path.resolve(repoRoot, "public");
  if (
    !isInsideOrEqual(storage.dir, canonicalFile) ||
    isInsideOrEqual(repoRoot, canonicalFile) ||
    isInsideOrEqual(publicDir, canonicalFile)
  ) {
    return {
      ok: false,
      code: "unsafe_storage_dir",
      message:
        "Fichier refusé : un lien symbolique sort du dossier privé EBOOKS_STORAGE_DIR.",
    };
  }

  try {
    const fileStats = await stat(/*turbopackIgnore: true*/ canonicalFile);
    if (!fileStats.isFile() || fileStats.size < PDF_MAGIC.length) {
      return {
        ok: false,
        code: "invalid_pdf",
        message: `Fichier PDF invalide (${ebook.pdfFileName}).`,
      };
    }

    const header = Buffer.alloc(PDF_MAGIC.length);
    const handle = await open(/*turbopackIgnore: true*/ canonicalFile, "r");
    try {
      const { bytesRead } = await handle.read(header, 0, PDF_MAGIC.length, 0);
      if (bytesRead < PDF_MAGIC.length || !header.equals(PDF_MAGIC)) {
        return {
          ok: false,
          code: "invalid_pdf",
          message: `Signature %PDF- absente pour ${ebook.pdfFileName}.`,
        };
      }
    } finally {
      await handle.close();
    }

    return {
      ok: true,
      canonicalPath: canonicalFile,
      size: fileStats.size,
      fileName: ebook.pdfFileName,
    };
  } catch {
    return {
      ok: false,
      code: "file_missing",
      message: `Impossible de lire ${ebook.pdfFileName}.`,
    };
  }
}

export async function openPaidEbookStream(
  slug: string,
  overrideDir?: string
): Promise<PdfOpenResult> {
  const validated = await resolveAndValidatePdfFile(slug, overrideDir);
  if (!validated.ok) {
    return validated;
  }

  const nodeStream = createReadStream(/*turbopackIgnore: true*/ validated.canonicalPath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

  return {
    ok: true,
    stream: webStream,
    size: validated.size,
    fileName: validated.fileName,
  };
}

export async function checkPaidEbookAvailability(
  slug: EbookSlug,
  overrideDir?: string
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const validated = await resolveAndValidatePdfFile(slug, overrideDir);
  if (!validated.ok) {
    return { ok: false, reason: validated.message };
  }
  return { ok: true };
}
