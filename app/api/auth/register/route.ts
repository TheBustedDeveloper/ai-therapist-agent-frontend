import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/backend";

export async function POST(req: NextRequest) {
  const body = await req.json();

  try {
    console.log("Attempting registration at:", BACKEND_API_URL + "/auth/register");
    const res = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    console.log("Register response status:", res.status);
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Register error:", errorMsg);
    return NextResponse.json(
      {
        message: "Failed to connect to backend",
        error: errorMsg,
        backendUrl: BACKEND_API_URL,
      },
      { status: 500 }
    );
  }
}
