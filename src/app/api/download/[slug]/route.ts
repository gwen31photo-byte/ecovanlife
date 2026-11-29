import { NextRequest, NextResponse } from "next/server";
import { verifyDownloadToken } from "@/lib/download-tokens";
import { readPaidEbookPdf } from "@/lib/ebook-storage";
import { getSupportEmail } from "@/lib/shop-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Lien de téléchargement incomplet. Utilisez le lien reçu après votre commande.",
      },
      { status: 403 }
    );
  }

  const verification = verifyDownloadToken(token, slug);
  if (!verification.valid) {
    if (verification.reason === "secret_missing") {
      console.error("[download] DOWNLOAD_TOKEN_SECRET non configuré.");
      return NextResponse.json(
        { error: "Service de téléchargement non configuré." },
        { status: 503 }
      );
    }

    if (verification.reason === "expired") {
      return NextResponse.json(
        {
          error: `Ce lien de téléchargement a expiré. Écrivez à ${getSupportEmail()} avec votre référence de commande pour recevoir un nouveau lien.`,
        },
        { status: 410 }
      );
    }

    return NextResponse.json(
      { error: "Lien de téléchargement invalide ou non autorisé." },
      { status: 403 }
    );
  }

  const pdf = await readPaidEbookPdf(verification.payload.ebook);
  if (!pdf.ok) {
    console.error(`[download] Échec lecture PDF (${slug}) : ${pdf.message}`);
    return NextResponse.json(
      {
        error: `Le fichier PDF n’est pas disponible sur le serveur pour le moment. Contactez ${getSupportEmail()} avec votre référence de commande.`,
      },
      { status: 503 }
    );
  }

  return new NextResponse(new Uint8Array(pdf.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdf.fileName}"`,
      "Content-Length": String(pdf.size),
      "Cache-Control": "private, no-store, no-cache, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
