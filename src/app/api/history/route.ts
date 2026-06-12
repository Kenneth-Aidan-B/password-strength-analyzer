import { NextResponse } from "next/server";
import { getPasswordHistory } from "@/lib/db";

export async function GET() {
  const history = getPasswordHistory(20);
  return NextResponse.json({ history });
}
