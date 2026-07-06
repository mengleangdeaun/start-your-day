import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return new Response("Unauthorized: No session token found", { status: 401 });
    }

    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    // Call Laravel CV download endpoint
    const response = await fetch(`${API_URL}/hr/candidates/${id}/download-cv`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/pdf, application/json",
        "User-Agent": userAgent,
        "X-Forwarded-For": clientIp,
      },
    });

    if (!response.ok) {
      return new Response("Failed to retrieve resume PDF from storage server", {
        status: response.status,
      });
    }

    // Capture binary data and return as PDF stream
    const pdfBuffer = await response.arrayBuffer();

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline; filename=resume.pdf",
      },
    });
  } catch (error: any) {
    console.error("CV proxy route error:", error);
    return new Response("Internal server error while processing document", { status: 500 });
  }
}
