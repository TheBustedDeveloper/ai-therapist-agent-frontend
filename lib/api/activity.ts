interface ActivityEntry {
  type: string;
  name: string;
  description?: string;
  duration?: number;
}

interface GetActivitiesParams {
  today?: boolean;
}

export async function logActivity(
  data: ActivityEntry
): Promise<{ success: boolean; data: any }> {
  const token = localStorage.getItem("token");
  if (!token || token === "null" || token === "undefined") {
    localStorage.removeItem("token");
    throw new Error("Not authenticated");
  }

  const response = await fetch("/api/activity", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to log activity");
  }

  return response.json();
}

export async function getActivities(
  params?: GetActivitiesParams
): Promise<{ success: boolean; data: any[] }> {
  const token = localStorage.getItem("token");
  if (!token || token === "null" || token === "undefined") {
    localStorage.removeItem("token");
    throw new Error("Not authenticated");
  }

  const query = new URLSearchParams();
  if (params?.today) query.append("today", "true");

  try {
    const response = await fetch(`/api/activity?${query.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let errorMessage = "Failed to fetch activities";
      try {
        const error = await response.json();
        errorMessage = error.message || error.error || errorMessage;
      } catch {
        // Response was not JSON, likely an error page
        console.warn("Backend returned non-JSON response");
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    // If it's a JSON parse error from the success response, log it
    if (error instanceof SyntaxError) {
      console.error("Failed to parse API response as JSON:", error);
      throw new Error("Invalid response from server");
    }
    throw error;
  }
}
