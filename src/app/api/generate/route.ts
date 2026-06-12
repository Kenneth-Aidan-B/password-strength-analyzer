import { NextResponse } from "next/server";
import { generateStrongPasswords } from "@/lib/passwordAnalyzer";

export async function GET() {
  return NextResponse.json({ alternatives: generateStrongPasswords() });
}
