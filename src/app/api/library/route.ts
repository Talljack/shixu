import { NextResponse, connection } from "next/server";
import { readLibrary } from "@/lib/store";

export async function GET() {
  await connection();
  const library = await readLibrary();
  return NextResponse.json(library, {
    headers: { "Cache-Control": "no-store" },
  });
}
