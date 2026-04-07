import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/backend";

export async function POST(req: NextRequest) {
  const body = await req.json();

  try {
    console.log("Attempting login at:", BACKEND_API_URL + "/auth/login");
    const res = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    console.log("Login response status:", res.status);
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Login error:", errorMsg);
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
