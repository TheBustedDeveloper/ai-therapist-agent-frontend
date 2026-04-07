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
    const backendUrl = `${BACKEND_API_URL}/api/mood/history${req.nextUrl.search}`;
    console.log("Fetching mood history from backend:", backendUrl);
    
    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: token,
      },
    });

    console.log("Backend mood history response status:", response.status);

    if (!response.ok) {
      let errorMessage = "Failed to fetch mood history";
      try {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } else {
          // If backend returns HTML error page or non-JSON
          const textBody = await response.text();
          console.error("Backend mood error response (non-JSON):", textBody?.substring(0, 200));
          errorMessage = `Backend error: ${response.status}`;
        }
      } catch (parseError) {
        console.error("Failed to parse mood error response:", parseError);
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
    console.error("Error fetching mood history:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
