import { describe, expect, it } from "vitest";
import { feedbackPayload } from "../src/lib/feedback";

describe("feedback payload", () => {
  it("sends only the rating, the comment and the language", () => {
    const p = feedbackPayload({ rating: 3, comment: "  Clear and quick.  ", lang: "si" });
    expect(p).toEqual({ rating: "Very useful", comment: "Clear and quick.", lang: "si" });
  });

  it("leaves the rating empty when none was picked and caps long comments", () => {
    const p = feedbackPayload({ rating: null, comment: "x".repeat(5000), lang: "en" });
    expect(p.rating).toBe("");
    expect(p.comment).toHaveLength(2000);
  });
});
