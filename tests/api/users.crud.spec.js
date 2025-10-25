import { test, expect } from "@playwright/test";

/**
 * Scope: Users CRUD (public demo APIs)
 * Proves: GET (ReqRes) + write ops (JSONPlaceholder) with headers/body assertions
 * Tags: @api @regression
 *
 * Notes:
 * - Some networks block write ops to ReqRes. Using JSONPlaceholder for POST/PUT/DELETE keeps tests green.
 */
const readBase = process.env.API_BASE_URL_READ || "https://reqres.in";
const writeBase =
  process.env.API_BASE_URL_WRITE || "https://jsonplaceholder.typicode.com";

// ---------- GET (ReqRes) ----------
test("@api GET returns single user with expected fields", async ({
  request,
}) => {
  const res = await request.get(`${readBase}/api/users/2`);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/json");

  const json = await res.json();
  expect(json.data).toBeTruthy();
  expect(json.data.id).toBe(2);
  expect(json.data).toHaveProperty("email");

  expect(json.support).toBeTruthy();
  expect(typeof json.support.url).toBe("string");
  expect(json.support.url.length).toBeGreaterThan(0);
});

// ---------- POST (JSONPlaceholder) ----------
test("@api POST creates resource and returns id", async ({ request }) => {
  const payload = { title: "John", body: "QA Engineer", userId: 1 };

  const res = await request.post(`${writeBase}/posts`, {
    headers: { "Content-Type": "application/json" },
    data: payload,
  });

  expect([200, 201]).toContain(res.status());
  expect(res.headers()["content-type"]).toContain("application/json");

  const body = await res.json();
  expect(body).toHaveProperty("id");
  expect(body.title).toBe("John");
});

// ---------- PUT (JSONPlaceholder) ----------
test('@api PUT updates resource and echoes payload', async ({ request }) => {
  const payload = { id: 1, title: 'John', body: 'Senior QA', userId: 1 };

  const res = await request.put(`${writeBase}/posts/1`, {
    headers: { 'Content-Type': 'application/json' },
    data: payload,
  });

  expect([200]).toContain(res.status());
  const body = await res.json();
  expect(body.title).toBe('John');
  expect(body.body).toBe('Senior QA');
});

// ---------- DELETE (JSONPlaceholder) ----------
test('@api DELETE removes resource (no content/OK)', async ({ request }) => {
  const res = await request.delete(`${writeBase}/posts/1`);
  // JSONPlaceholder commonly returns 200; accept 200 or 204
  expect([200, 204]).toContain(res.status());
});

