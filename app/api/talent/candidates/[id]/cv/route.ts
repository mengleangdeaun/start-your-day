import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

/**
 * Streams a candidate's CV from the CRM, which checks the session and the view permission.
 * `id` is the candidate's ULID. Never accept a file URL from the browser here: this server would fetch it.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!/^[0-9a-z]{26}$/i.test(id)) {
      return new Response("Invalid candidate id", { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const cleanName = (searchParams.get("name") || "Candidate").replace(/[\\/:*?"<>|]/g, "_").trim() || "Candidate";

    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return new Response("Unauthorized: No session token found", { status: 401 });
    }

    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    // The CRM may redirect to R2/S3; fetch drops the Authorization header when the origin changes
    const fileResponse = await fetch(`${API_URL}/hr/candidates/${id}/download-cv`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json, */*",
        "User-Agent": userAgent,
        "X-Forwarded-For": clientIp,
      },
      cache: "no-store",
    });

    if (!fileResponse.ok) {
      return new Response("Failed to retrieve resume from storage server", { status: fileResponse.status });
    }

    const rawContentType = (fileResponse.headers.get("content-type") || "").toLowerCase();
    const isWord =
      rawContentType.includes("word") ||
      rawContentType.includes("officedocument") ||
      /\.docx?$/i.test(new URL(fileResponse.url).pathname);

    // Only ever these types, so an uploaded HTML file can't run as a page on this site
    const contentType = !isWord
      ? "application/pdf"
      : rawContentType.includes("msword")
        ? "application/msword"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const filename = `${cleanName}_CV.${isWord ? "docx" : "pdf"}`;
    // Header values must be ASCII; Khmer names travel in filename*
    const asciiFilename = filename.replace(/[^\x20-\x7e]/g, "_");
    const encodedFilename = encodeURIComponent(filename).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);

    return new NextResponse(fileResponse.body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${asciiFilename}"; filename*=UTF-8''${encodedFilename}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("CV proxy route error:", error);
    return new Response("Internal server error while processing document", { status: 500 });
  }
}
