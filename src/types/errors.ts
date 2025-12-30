/**
 * Custom error class for API errors.
 * defines the structure and types of errors
 *
 * Properties:
 * - message: string — the error message describing what went wrong.
 * - statusCode: number — the HTTP status code to return to the client (default is 500).
 *
 * Example:
 *   if (!req.file) {
 *     throw new ApiError('No file uploaded', 400);
 *   }
 */
export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
