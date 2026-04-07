import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/backend";

const isUnauthorizedToken = (token: string | null) =>
  !token || token.toLowerCase() === "bearer null" || token.toLowerCase() === "bearer undefined";

export async function GET(req: NextRequest) {
  const token = req.headers.get("Authorization");

  if (isUnauthorizedToken(token)) {
    return NextResponse.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const backendUrl = `${BACKEND_API_URL}/api/activity${req.nextUrl.search}`;
    console.log("Fetching from backend:", backendUrl);
    
    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: token!,
      },
    });

    console.log("Backend response status:", response.status);

    if (!response.ok) {
      let errorMessage = "Failed to fetch activities";
      try {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } else {
          // If backend returns HTML error page or non-JSON
          const textBody = await response.text();
          console.error("Backend error response (non-JSON):", textBody?.substring(0, 200));
          errorMessage = `Backend error: ${response.status}`;
        }
      } catch (parseError) {
        console.error("Failed to parse error response:", parseError);
        errorMessage = `Backend error: ${response.status}`;
      }
      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("Authorization");

  if (isUnauthorizedToken(token)) {
    return NextResponse.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { type, name, description, duration } = body;

    if (!type || !name) {
      return NextResponse.json(
        { error: "Type and name are required" },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_API_URL}/api/activity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token!,
      },
      body: JSON.stringify({ type, name, description, duration }),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { error: error.message || "Failed to log activity" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error logging activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
