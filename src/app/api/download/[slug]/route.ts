import { NextRequest, NextResponse } from "next/server";
import { authorizeDownloadRequest } from "@/lib/download-tokens";
import { openPaidEbookStream } from "@/lib/ebook-storage";
import { getOrderStore } from "@/lib/order-store";
import { getSupportEmail } from "@/lib/shop-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const SECURITY_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
} as const;

export async function GET(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Lien de téléchargement incomplet. Utilisez le lien reçu après votre commande.",
      },
      { status: 403, headers: SECURITY_HEADERS }
    );
  }

  let store;
  try {
    store = await getOrderStore();
  } catch (error) {
    console.error("[download] SHOP_DATA_DIR indisponible :", error);
    return NextResponse.json(
      { error: "Service de téléchargement temporairement indisponible." },
      { status: 503, headers: SECURITY_HEADERS }
    );
  }

  const auth = await authorizeDownloadRequest({
    token,
    ebookSlug: slug,
    store,
  });

  if (!auth.authorized) {
    if (auth.reason === "secret_missing") {
      console.error("[download] DOWNLOAD_TOKEN_SECRET non configuré.");
      return NextResponse.json(
        { error: "Service de téléchargement non configuré." },
        { status: 503, headers: SECURITY_HEADERS }
      );
    }

    if (auth.reason === "expired") {
      return NextResponse.json(
        {
          error: `Ce lien de téléchargement a expiré. Écrivez à ${getSupportEmail()} avec votre référence de commande.`,
        },
        { status: 410, headers: SECURITY_HEADERS }
      );
    }

    if (auth.reason === "order_revoked") {
      return NextResponse.json(
        {
          error:
            "L’accès à ce téléchargement a été révoqué suite au remboursement ou à la contestation de la commande.",
        },
        { status: 403, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Lien de téléchargement invalide ou non autorisé." },
      { status: auth.httpStatus, headers: SECURITY_HEADERS }
    );
  }

  const pdf = await openPaidEbookStream(auth.payload.ebook);
  if (!pdf.ok) {
    console.error(`[download] Échec ouverture PDF (${slug}) : ${pdf.message}`);
    return NextResponse.json(
      {
        error: `Le fichier PDF n’est pas disponible pour le moment. Contactez ${getSupportEmail()} avec votre référence de commande.`,
      },
      { status: 503, headers: SECURITY_HEADERS }
    );
  }

  return new NextResponse(pdf.stream, {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdf.fileName}"`,
      "Content-Length": String(pdf.size),
    },
  });
}
