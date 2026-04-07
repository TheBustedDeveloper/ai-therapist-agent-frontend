import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/backend";

export async function GET(req: NextRequest) {
  const token = req.headers.get("Authorization");

  if (!token || token.toLowerCase() === "bearer null" || token.toLowerCase() === "bearer undefined") {
    return NextResponse.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/me`, {
      headers: {
        Authorization: token,
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: "Failed to fetch user data" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { message: "Server error", error },
      { status: 500 }
    );
  }
}
