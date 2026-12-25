import { describe, expect, it } from "vitest";
import { publicEnv } from "./env";

describe("publicEnv", () => {
  it("returns url and key", () => {
    expect(
      publicEnv({ NEXT_PUBLIC_SUPABASE_URL: "u", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "k" }),
    ).toEqual({ url: "u", key: "k" });
  });
  it("names the missing variable", () => {
    expect(() => publicEnv({ NEXT_PUBLIC_SUPABASE_URL: "u" })).toThrow("PUBLISHABLE_KEY");
  });
});
