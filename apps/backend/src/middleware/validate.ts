import type { Request, Response, NextFunction } from "express";
import { validationResult, type ValidationChain } from "express-validator";
import { sendError } from "../utils/api-response.js";

// ============================================================
// Validation Middleware
// ============================================================

/**
 * Run validation chains and return errors if any
 */
export function validate(validations: ValidationChain[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    for (const validation of validations) {
      await validation.run(req);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors
        .array()
        .map((err) => {
          if ("path" in err) {
            return `${err.path}: ${err.msg}`;
          }
          return err.msg;
        })
        .join(", ");
      sendError(res, 400, errorMessages);
      return;
    }

    next();
  };
}
