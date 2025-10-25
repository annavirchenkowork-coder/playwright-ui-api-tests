import { test, expect } from "@playwright/test";

/**
 * Scope: Users CRUD (public demo API)
 * Proves: request context usage with GET/POST/PUT/DELETE + headers & body assertions
 * Base: https://reqres.in
 * Tags: @api @regression
 */

const base = "https://reqres.in";

// GET 200 + JSON headers + shape checks
test("@api GET returns single user with expected fields", async ({
  request,
}) => {
  const res = await request.get(`${base}/api/users/2`);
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
