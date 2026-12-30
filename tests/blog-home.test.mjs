import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import test from "node:test";
import { initTRPC, TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import SuperJSON from "superjson";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return {
        url: new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href,
        shortCircuit: true,
      };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".ts")) {
      return {
        format: "module",
        source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8")),
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});

const { privateKey } = generateKeyPairSync("ed25519");
Object.assign(process.env, {
  BACKEND_URL: "https://backend.example.test",
  SITE_URL: "https://site.example.test",
  IDP_PUBLIC_URL: "https://idp.example.test",
  IDP_INTERNAL_URL: "https://idp.example.test",
  OAUTH_BACKEND_RESOURCE_URI: "https://backend.example.test",
  OAUTH_WEBSITE_CLIENT_ID: "home-test",
  OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({
    ...privateKey.export({ format: "jwk" }),
    alg: "EdDSA",
    kid: "test",
  }),
});
// The client keeps the `fetch` it finds when it is created: this one lets the test answer in its own way
let answer;
globalThis.fetch = (input, init) => answer(new Request(input, init));
const { latestArticles } = await import("../src/queries/blog-presence.server.ts");

const post = (slug) => ({
  slug,
  titleIt: `Titolo ${slug}`,
  titleEn: `Title ${slug}`,
  summaryIt: "Riassunto",
  summaryEn: "Summary",
  cover: null,
  tags: [],
  authorName: "Ada Esempio",
  publishedAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
  readingMinutesIt: 2,
  readingMinutesEn: 1,
});

test("the home page gets the latest three articles without waiting for the backend, and none while it fails", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.parse("2026-12-01T00:00:00Z") });
  for (const method of ["error", "warn", "log", "info"]) t.mock.method(console, method, () => {});
  const asked = [];
  let release;
  let reply = () => new Promise((resolve) => (release = resolve));
  const rpc = initTRPC.create({ transformer: SuperJSON });
  const list = rpc.procedure
    .input((input) => input)
    .query(({ input }) => {
      asked.push(input);
      return reply();
    });
  const router = rpc.router({ web: rpc.router({ posts: rpc.router({ list }) }) });
  answer = async (req) => {
    if (new URL(req.url).hostname === "idp.example.test") {
      return Response.json({ access_token: "home-test", expires_in: 300 });
    }
    return fetchRequestHandler({ endpoint: "/api/trpc", router, req });
  };
  const until = async (condition) => {
    for (let turn = 0; turn < 1000 && !(await condition()); turn++) await new Promise(setImmediate);
    assert.ok(await condition());
  };
  const titles = async (locale) => (await latestArticles(locale)).map((article) => article.title);

  // The backend is slow from the start: the page goes on without the section
  const first = titles("it");
  await until(() => release);
  t.mock.timers.tick(500);
  assert.deepEqual(await first, []);
  assert.equal(asked[0].limit, 3);

  release({ items: [post("tre"), post("due"), post("uno")], total: 5 });
  await until(async () => (await titles("it")).length === 3);
  assert.deepEqual(await titles("it"), ["Titolo tre", "Titolo due", "Titolo uno"]);
  assert.deepEqual(await titles("en"), ["Title tre", "Title due", "Title uno"]);
  assert.equal(asked.length, 1);

  // The backend fails: once it has, the section is gone
  reply = () => {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  };
  t.mock.timers.tick(60_000);
  await until(async () => (await titles("it")).length === 0);

  // It answers again, with a single article
  reply = () => ({ items: [post("uno")], total: 1 });
  t.mock.timers.tick(60_000);
  await until(async () => (await titles("it")).length === 1);

  // The last one is withdrawn
  reply = () => ({ items: [], total: 0 });
  t.mock.timers.tick(60_000);
  await until(async () => (await titles("it")).length === 0);
  assert.equal(asked.length, 4);
});
