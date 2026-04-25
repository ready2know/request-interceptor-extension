import { describe, expect, it } from "vitest";
import { matchesEndpoint } from "~lib/util/matchesEndpoint";

describe("matchesEndpoint", () => {
	it("matches an exact URL without wildcards", () => {
		expect(matchesEndpoint("https://csfloat.com/api/v1/listings", "https://csfloat.com/api/v1/listings")).toBe(true);
	});

	it("rejects a URL that differs from an exact pattern", () => {
		expect(matchesEndpoint("https://csfloat.com/api/v1/offers", "https://csfloat.com/api/v1/listings")).toBe(false);
	});

	it("matches a single dynamic segment with *", () => {
		expect(
			matchesEndpoint(
				"https://csfloat.com/listings/13212312312/buy-orders",
				"https://csfloat.com/listings/*/buy-orders",
			),
		).toBe(true);
	});

	it("rejects when the dynamic segment contains a slash (multi-level path)", () => {
		expect(
			matchesEndpoint(
				"https://csfloat.com/listings/123/extra/buy-orders",
				"https://csfloat.com/listings/*/buy-orders",
			),
		).toBe(false);
	});

	it("matches multiple wildcards in the same pattern", () => {
		expect(
			matchesEndpoint(
				"https://csfloat.com/listings/123/buy-orders/456",
				"https://csfloat.com/listings/*/buy-orders/*",
			),
		).toBe(true);
	});

	it("rejects a prefix-only match (pattern must match the full path)", () => {
		expect(
			matchesEndpoint(
				"https://csfloat.com/api/v1/listings/extra",
				"https://csfloat.com/api/v1/listings",
			),
		).toBe(false);
	});

	it("treats regex special characters in pattern as literals", () => {
		expect(matchesEndpoint("https://cs.money/2.0/market/sell-orders", "https://cs.money/2.0/market/sell-orders")).toBe(true);
	});

	it("rejects when a dot in the pattern is treated literally, not as any-char", () => {
		expect(matchesEndpoint("https://csXmoney/2.0/market/sell-orders", "https://cs.money/2.0/market/sell-orders")).toBe(false);
	});
});
