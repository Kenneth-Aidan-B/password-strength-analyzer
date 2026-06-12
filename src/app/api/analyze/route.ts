import { NextRequest, NextResponse } from "next/server";
import { analyzePassword, generateStrongPasswords } from "@/lib/passwordAnalyzer";
import { hashPassword, savePassword, isPasswordReused } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  if (!password || typeof password !== "string") {
    return NextResponse.json({ error: "Password is required" }, { status: 400 });
  }

  const result = analyzePassword(password);
  const passwordHash = hashPassword(password);
  const reused = isPasswordReused(passwordHash);

  savePassword(passwordHash, result.label, result.score);

  return NextResponse.json({
    ...result,
    reused,
  });
}

export async function GET() {
  return NextResponse.json({
    alternatives: generateStrongPasswords(),
  });
}
