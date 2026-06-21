import type { Request } from "express";

// ============================================================
// Pagination Helper
// ============================================================

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
}

export function getPaginationOptions(req: Request, defaultLimit = 20): PaginationOptions {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || defaultLimit));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}
