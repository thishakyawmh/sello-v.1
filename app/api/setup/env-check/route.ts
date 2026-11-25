import { NextRequest, NextResponse } from "next/server";
import { checkEnvironmentVariables, getSetupInstructions, validateEnvVariable } from "@/lib/env-checker";
import { createLogger } from "@/lib/utils/logger";
import { isAdmin } from "@/lib/admin-utils";

const logger = createLogger({ component: "env-check-api" });
const noStore = { "Cache-Control": "no-store" };

async function requireAdmin() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
}

function getAllowedVariableNames(): Set<string> {
  const result = checkEnvironmentVariables();
  return new Set(
    Object.values(result.categories).flatMap((category) =>
      category.variables.map((variable) => variable.name)
    )
  );
}

export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const variable = searchParams.get("variable");

    if (variable) {
      if (!getAllowedVariableNames().has(variable)) {
        return NextResponse.json({ error: "Unknown environment variable" }, { status: 400, headers: noStore });
      }
      return NextResponse.json(validateEnvVariable(variable), { headers: noStore });
    }

    const envResult = checkEnvironmentVariables();
    const setupInstructions = getSetupInstructions();

    logger.info("Admin requested environment status", {
      isComplete: envResult.isComplete,
      missingVariables: envResult.missingVariables,
      totalVariables: envResult.totalVariables,
    });

    return NextResponse.json(
      { ...envResult, setupInstructions, timestamp: new Date().toISOString() },
      { headers: noStore }
    );
  } catch (error) {
    logger.error("Admin environment status check failed", error as Error);
    return NextResponse.json(
      { error: "Failed to check environment status" },
      { status: 500, headers: noStore }
    );
  }
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8 * 1024) {
      return NextResponse.json({ error: "Request body is too large" }, { status: 413, headers: noStore });
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON request" }, { status: 400, headers: noStore });
    }

    if (!body || typeof body !== "object" || !("variables" in body) || !Array.isArray(body.variables)) {
      return NextResponse.json({ error: "Variables array is required" }, { status: 400, headers: noStore });
    }

    if (body.variables.length > 50 || body.variables.some((value) => typeof value !== "string")) {
      return NextResponse.json({ error: "Invalid environment variable list" }, { status: 400, headers: noStore });
    }

    const allowed = getAllowedVariableNames();
    const variables = body.variables as string[];
    if (variables.some((variable) => !allowed.has(variable))) {
      return NextResponse.json({ error: "Unknown environment variable in request" }, { status: 400, headers: noStore });
    }

    const results = variables.map((variable) => ({
      variable,
      ...validateEnvVariable(variable),
    }));

    logger.info("Admin validated environment variables", { variablesCount: variables.length });

    return NextResponse.json(
      { results, timestamp: new Date().toISOString() },
      { headers: noStore }
    );
  } catch (error) {
    logger.error("Admin environment validation failed", error as Error);
    return NextResponse.json(
      { error: "Failed to validate environment variables" },
      { status: 500, headers: noStore }
    );
  }
}
