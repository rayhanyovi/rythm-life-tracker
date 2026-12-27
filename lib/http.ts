import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError, type z } from "zod";

import { getSessionFromRequest } from "@/lib/session";

/** Throw from `lib/` code to answer the request with this status and message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type RouteContext = { params: Promise<{ id?: string }> };

type AuthedHandler = (input: {
  /** The `[id]` route segment, or an empty string on routes without one. */
  id: string;
  request: Request;
  userId: string;
}) => Promise<unknown>;

/**
 * Wraps a route handler with the session check, JSON response and error
 * mapping every private endpoint shares. Returning `undefined` answers 204.
 */
export function authedRoute(handler: AuthedHandler, status = 200) {
  return async (request: Request, context?: RouteContext) => {
    const session = await getSessionFromRequest(request);

    if (!session) {
      return errorResponse(401, "Authentication required.");
    }

    try {
      const { id = "" } = (await context?.params) ?? {};
      const body = await handler({ id, request, userId: session.user.id });

      return body === undefined
        ? new Response(null, { status: 204 })
        : NextResponse.json(body, { status });
    } catch (error) {
      const response = toErrorResponse(error);

      if (response) {
        return response;
      }

      throw error;
    }
  };
}

export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }

  return schema.parse(body);
}

export function readQuery<T extends z.ZodType>(
  request: Request,
  schema: T,
): z.output<T> {
  return schema.parse(Object.fromEntries(new URL(request.url).searchParams));
}

function errorResponse(status: number, message: string, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return errorResponse(error.status, error.message);
  }

  if (error instanceof ZodError) {
    return errorResponse(
      400,
      "Invalid request payload.",
      error.issues.map((issue) => ({
        code: issue.code,
        message: issue.message,
        path: issue.path.join("."),
      })),
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2003") {
      return errorResponse(400, "References an invalid related record.");
    }

    if (error.code === "P2025") {
      return errorResponse(404, "Record not found.");
    }
  }

  return null;
}
