import { NextResponse } from "next/server";
import { RECEIPT_COOKIE_NAME } from "@/lib/shop-config";
import { createCheckoutWorkflow } from "@/lib/shop-workflows";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckoutRequestBody = {
  slug?: unknown;
  withdrawalWaiverAccepted?: unknown;
  consentVersion?: unknown;
};

export async function POST(request: Request) {
  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Requête invalide." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const withdrawalWaiverAccepted = body.withdrawalWaiverAccepted === true;
  const consentVersion =
    typeof body.consentVersion === "string" ? body.consentVersion.trim() : "";

  const result = await createCheckoutWorkflow(
    {
      slug,
      withdrawalWaiverAccepted,
      consentVersion,
    },
    {
      stripeClient: getStripeClient,
    }
  );

  if (!result.ok) {
    if (result.reasons?.length) {
      console.error(
        `[checkout] Paiement refusé (${result.httpStatus}) : ${result.reasons.join(" | ")}`
      );
    }
    return NextResponse.json(
      { error: result.error },
      { status: result.httpStatus, headers: { "Cache-Control": "no-store" } }
    );
  }

  const response = NextResponse.json(
    {
      url: result.url,
      testMode: result.testMode,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.set(RECEIPT_COOKIE_NAME, result.receiptSecret, {
    httpOnly: true,
    sameSite: "lax",
    secure: result.isHttps,
    path: "/boutique/merci",
    maxAge: 3600,
  });

  return response;
}
