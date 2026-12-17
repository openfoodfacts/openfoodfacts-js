import { describe, expect, it } from "vitest";
import {
  AuthenticationError,
  NotFoundError,
  OpenFoodFactsError,
  RateLimitError,
  ValidationError,
} from "../src/index.js";

describe("Custom error classes", () => {
  it("constructs OpenFoodFactsError with code, statusCode, and prototype chain", () => {
    const err = new OpenFoodFactsError("boom", "CUSTOM_CODE", 502);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(OpenFoodFactsError);
    expect(err.name).toBe("OpenFoodFactsError");
    expect(err.message).toBe("boom");
    expect(err.code).toBe("CUSTOM_CODE");
    expect(err.statusCode).toBe(502);
  });

  it.each([
    [AuthenticationError, "AuthenticationError", 401, "AUTHENTICATION_ERROR"],
    [ValidationError, "ValidationError", 400, "VALIDATION_ERROR"],
    [NotFoundError, "NotFoundError", 404, "NOT_FOUND"],
    [RateLimitError, "RateLimitError", 429, "RATE_LIMIT_EXCEEDED"],
  ])(
    "constructs %o with expected defaults and instanceof hierarchy",
    (ErrorClass, expectedName, expectedStatus, expectedCode) => {
      const err = new ErrorClass("detail");
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(OpenFoodFactsError);
      expect(err).toBeInstanceOf(ErrorClass);
      expect(err.name).toBe(expectedName);
      expect(err.message).toBe("detail");
      expect(err.statusCode).toBe(expectedStatus);
      expect(err.code).toBe(expectedCode);
    },
  );
});
