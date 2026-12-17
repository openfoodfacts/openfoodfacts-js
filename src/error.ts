export class OpenFoodFactsError extends Error {
  readonly code: string;
  readonly statusCode?: number;

  constructor(
    message: string,
    code = "OPENFOODFACTS_ERROR",
    statusCode?: number,
  ) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class AuthenticationError extends OpenFoodFactsError {
  constructor(
    message = "Authentication failed",
    code = "AUTHENTICATION_ERROR",
  ) {
    super(message, code, 401);
  }
}

export class ValidationError extends OpenFoodFactsError {
  constructor(message = "Validation failed", code = "VALIDATION_ERROR") {
    super(message, code, 400);
  }
}

export class NotFoundError extends OpenFoodFactsError {
  constructor(message = "Resource not found", code = "NOT_FOUND") {
    super(message, code, 404);
  }
}

export class RateLimitError extends OpenFoodFactsError {
  constructor(message = "Rate limit exceeded", code = "RATE_LIMIT_EXCEEDED") {
    super(message, code, 429);
  }
}
