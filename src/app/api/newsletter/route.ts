const DOWNLOAD_URL = "/ebooks/checklist-depart-van-hiver-ecovanlife.pdf";
const BREVO_CONTACTS_URL = "https://api.brevo.com/v3/contacts";
const DEFAULT_LIST_ID = 6;
const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

const INVALID_REQUEST = "La requête envoyée est invalide.";
const INVALID_EMAIL = "Indiquez une adresse e-mail valide.";
const CONSENT_REQUIRED = "Le consentement est nécessaire pour recevoir la newsletter.";
const UNAVAILABLE = "L’inscription à la newsletter est momentanément indisponible.";
const UPSTREAM_FAILURE =
  "L’inscription n’a pas pu être confirmée. Réessayez dans un instant.";
const CONFIRMED =
  "Inscription confirmée ! Votre check-list PDF est prête ci-dessous.";
const HONEYPOT_CONFIRMED = "Inscription confirmée !";
const ALREADY_SUBSCRIBED =
  "Vous êtes déjà inscrit(e) ! Voici à nouveau votre check-list PDF.";

type JsonObject = Record<string, unknown>;

function errorResponse(status: number, message: string): Response {
  return Response.json({ ok: false, message }, { status });
}

function successResponse(message: string, alreadySubscribed = false): Response {
  if (alreadySubscribed) {
    return Response.json({
      ok: true,
      alreadySubscribed: true,
      downloadUrl: DOWNLOAD_URL,
      message,
    });
  }
  return Response.json({
    ok: true,
    downloadUrl: DOWNLOAD_URL,
    message,
  });
}

async function readJsonObject(request: Request): Promise<JsonObject | undefined> {
  try {
    const payload: unknown = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return undefined;
    }
    return payload as JsonObject;
  } catch {
    return undefined;
  }
}

function normalizeEmail(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const email = value.trim().toLowerCase();
  if (email.length === 0 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return undefined;
  }
  return email;
}

function readListId(): number {
  const raw = process.env.BREVO_LIST_ID?.trim();
  if (!raw || !/^[1-9]\d*$/.test(raw)) return DEFAULT_LIST_ID;
  const listId = Number(raw);
  if (!Number.isSafeInteger(listId) || listId <= 0) return DEFAULT_LIST_ID;
  return listId;
}

function readApiKey(): string | undefined {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  return apiKey ? apiKey : undefined;
}

async function brevoErrorCode(response: Response): Promise<string | undefined> {
  try {
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || !("code" in payload)) {
      return undefined;
    }
    return typeof payload.code === "string" ? payload.code : undefined;
  } catch {
    return undefined;
  }
}

async function discard(response: Response) {
  try {
    await response.body?.cancel();
  } catch {
    // Le corps a déjà été lu, ou la connexion est déjà fermée.
  }
}

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonObject(request);
  if (!body) return errorResponse(400, INVALID_REQUEST);

  if (typeof body.website === "string" && body.website !== "") {
    return successResponse(HONEYPOT_CONFIRMED);
  }

  const email = normalizeEmail(body.email);
  if (!email) return errorResponse(400, INVALID_EMAIL);
  if (body.consent !== true) return errorResponse(400, CONSENT_REQUIRED);

  const apiKey = readApiKey();
  if (!apiKey) return errorResponse(503, UNAVAILABLE);

  const listId = readListId();
  let response: Response;
  try {
    response = await fetch(BREVO_CONTACTS_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
        listIds: [listId],
        updateEnabled: true,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    console.error("Échec de l’appel au service de newsletter.");
    return errorResponse(502, UPSTREAM_FAILURE);
  }

  if (response.status === 201 || response.status === 204) {
    await discard(response);
    return successResponse(CONFIRMED);
  }

  if (response.status === 400 && (await brevoErrorCode(response)) === "duplicate_parameter") {
    return successResponse(ALREADY_SUBSCRIBED, true);
  }

  console.error(`Inscription newsletter refusée par le prestataire (HTTP ${response.status}).`);
  await discard(response);
  return errorResponse(502, UPSTREAM_FAILURE);
}
