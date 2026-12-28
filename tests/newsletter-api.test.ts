import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { POST } from "../src/app/api/newsletter/route";

const DOWNLOAD_URL = "/ebooks/checklist-depart-van-hiver-ecovanlife.pdf";
const EMAIL = "voyageur@example.com";
const API_KEY = "cle-de-test";

const originalKey = process.env.BREVO_API_KEY;
const originalListId = process.env.BREVO_LIST_ID;
const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;

type CapturedRequest = {
  url: string;
  method: string;
  headers: Headers;
  body: unknown;
};

afterEach(() => {
  if (originalKey === undefined) delete process.env.BREVO_API_KEY;
  else process.env.BREVO_API_KEY = originalKey;
  if (originalListId === undefined) delete process.env.BREVO_LIST_ID;
  else process.env.BREVO_LIST_ID = originalListId;
  globalThis.fetch = originalFetch;
  console.error = originalConsoleError;
});

function applyEnv(apiKey: string | undefined, listId?: string) {
  if (apiKey === undefined) delete process.env.BREVO_API_KEY;
  else process.env.BREVO_API_KEY = apiKey;
  if (listId === undefined) delete process.env.BREVO_LIST_ID;
  else process.env.BREVO_LIST_ID = listId;
}

function posted(body: unknown): Request {
  return new Request("http://localhost/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function mockFetch(status: number, payload?: unknown): CapturedRequest[] {
  const calls: CapturedRequest[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const rawBody = typeof init?.body === "string" ? init.body : "";
    calls.push({
      url: String(input),
      method: init?.method ?? "GET",
      headers,
      body: rawBody ? JSON.parse(rawBody) : undefined,
    });
    return new Response(payload === undefined ? null : JSON.stringify(payload), {
      status,
      headers: payload === undefined ? undefined : { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  return calls;
}

function expectNoFetch() {
  globalThis.fetch = (async () => {
    throw new Error("Brevo ne doit pas être contacté");
  }) as typeof fetch;
}

describe("POST /api/newsletter", { concurrency: false }, () => {
  test("refuse un JSON invalide", async () => {
    applyEnv(API_KEY);
    expectNoFetch();

    const response = await POST(posted("{"));

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.equal(body.message, "La requête envoyée est invalide.");
  });

  test("refuse une adresse e-mail invalide", async () => {
    applyEnv(API_KEY);
    expectNoFetch();

    for (const email of ["pas-un-email", "   ", "nom@domaine"]) {
      const response = await POST(posted({ email, consent: true, website: "" }));
      assert.equal(response.status, 400);
      const body = await response.json();
      assert.equal(body.ok, false);
      assert.equal(body.message, "Indiquez une adresse e-mail valide.");
    }
  });

  test("refuse un consentement absent ou non coché", async () => {
    applyEnv(API_KEY);
    expectNoFetch();

    const missing = await POST(posted({ email: EMAIL, website: "" }));
    assert.equal(missing.status, 400);
    assert.equal(
      (await missing.json()).message,
      "Le consentement est nécessaire pour recevoir la newsletter.",
    );

    const declined = await POST(posted({ email: EMAIL, consent: false, website: "" }));
    assert.equal(declined.status, 400);
  });

  test("répond 503 lorsque BREVO_API_KEY est absente", async () => {
    applyEnv(undefined);
    expectNoFetch();
    const logs: unknown[][] = [];
    console.error = (...args: unknown[]) => {
      logs.push(args);
    };

    const response = await POST(posted({ email: EMAIL, consent: true, website: "" }));

    assert.equal(response.status, 503);
    const raw = await response.text();
    const body = JSON.parse(raw);
    assert.equal(body.ok, false);
    assert.equal(body.message, "L’inscription à la newsletter est momentanément indisponible.");
    assert.equal(raw.includes(EMAIL), false);
    assert.equal(raw.includes("BREVO_API_KEY"), false);
    assert.equal(JSON.stringify(logs).includes(EMAIL), false);
  });

  test("le honeypot répond 200 sans appeler Brevo", async () => {
    applyEnv(undefined);
    expectNoFetch();

    const response = await POST(
      posted({ email: "invalide", consent: false, website: "https://bot.example" }),
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      ok: true,
      downloadUrl: DOWNLOAD_URL,
      message: "Inscription confirmée !",
    });
  });

  test("inscrit le contact lorsque Brevo répond 201", async () => {
    applyEnv(API_KEY);
    const calls = mockFetch(201, { id: 1 });

    const response = await POST(
      posted({ email: "  Voyageur@Example.COM ", consent: true, website: "" }),
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      ok: true,
      downloadUrl: DOWNLOAD_URL,
      message: "Inscription confirmée ! Votre check-list PDF est prête ci-dessous.",
    });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://api.brevo.com/v3/contacts");
    assert.equal(calls[0].method, "POST");
    assert.equal(calls[0].headers.get("api-key"), API_KEY);
    assert.equal(calls[0].headers.get("content-type"), "application/json");
    assert.equal(calls[0].headers.get("accept"), "application/json");
    assert.deepEqual(calls[0].body, {
      email: EMAIL,
      listIds: [6],
      updateEnabled: true,
    });
  });

  test("utilise BREVO_LIST_ID lorsqu’il est un entier positif, sinon 6", async () => {
    const cases: Array<[string | undefined, number]> = [
      [undefined, 6],
      ["", 6],
      ["0", 6],
      ["-3", 6],
      ["6.5", 6],
      ["abc", 6],
      ["12", 12],
    ];

    for (const [listId, expected] of cases) {
      applyEnv(API_KEY, listId);
      const calls = mockFetch(204);
      const response = await POST(posted({ email: EMAIL, consent: true, website: "" }));
      assert.equal(response.status, 200);
      assert.equal((calls[0].body as { listIds: number[] }).listIds[0], expected);
    }
  });

  test("renvoie la check-list lorsqu’un contact existe déjà", async () => {
    applyEnv(API_KEY);
    mockFetch(400, {
      code: "duplicate_parameter",
      message: `Contact already exist: ${EMAIL}`,
    });

    const response = await POST(posted({ email: EMAIL, consent: true }));
    const raw = await response.text();

    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(raw), {
      ok: true,
      alreadySubscribed: true,
      downloadUrl: DOWNLOAD_URL,
      message: "Vous êtes déjà inscrit(e) ! Voici à nouveau votre check-list PDF.",
    });
    assert.equal(raw.includes(EMAIL), false);
    assert.equal(raw.includes(API_KEY), false);
  });

  test("répond 502 lorsqu’un autre refus Brevo survient", async () => {
    applyEnv(API_KEY);
    const logs: unknown[][] = [];
    console.error = (...args: unknown[]) => {
      logs.push(args);
    };
    mockFetch(500, { message: `upstream failed for ${EMAIL}`, apiKey: API_KEY });

    const response = await POST(posted({ email: EMAIL, consent: true, website: "" }));
    const raw = await response.text();
    const logged = JSON.stringify(logs);

    assert.equal(response.status, 502);
    assert.equal(JSON.parse(raw).ok, false);
    assert.equal(
      JSON.parse(raw).message,
      "L’inscription n’a pas pu être confirmée. Réessayez dans un instant.",
    );
    assert.equal(raw.includes(EMAIL), false);
    assert.equal(raw.includes(API_KEY), false);
    assert.equal(logged.includes(EMAIL), false);
    assert.equal(logged.includes(API_KEY), false);
  });

  test("répond 502 lorsque l’appel Brevo échoue", async () => {
    applyEnv(API_KEY);
    const logs: unknown[][] = [];
    console.error = (...args: unknown[]) => {
      logs.push(args);
    };
    globalThis.fetch = (async () => {
      throw new Error(`network ${API_KEY} ${EMAIL}`);
    }) as typeof fetch;

    const response = await POST(posted({ email: EMAIL, consent: true, website: "" }));
    const raw = await response.text();
    const logged = JSON.stringify(logs);

    assert.equal(response.status, 502);
    assert.equal(raw.includes(EMAIL), false);
    assert.equal(raw.includes(API_KEY), false);
    assert.equal(logged.includes(EMAIL), false);
    assert.equal(logged.includes(API_KEY), false);
  });
});
