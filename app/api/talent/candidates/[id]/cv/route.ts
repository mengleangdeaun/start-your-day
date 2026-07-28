import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get("candidate_id") || id;
    const directCvUrl = searchParams.get("cv_url");
    const rawCandidateName = searchParams.get("name") || searchParams.get("full_name") || "Candidate";

    const cleanName = rawCandidateName.replace(/[\\/:*?"<>|]/g, "_").trim() || "Candidate";

    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return new Response("Unauthorized: No session token found", { status: 401 });
    }

    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    let fileResponse: Response | null = null;

    // 1. If cv_url is provided (full HTTP or relative storage path), try fetching directly
    if (directCvUrl) {
      let targetUrl = directCvUrl;
      if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
        const backendBase = API_URL.replace(/\/api\/?$/, "");
        targetUrl = `${backendBase}/${targetUrl.replace(/^\//, "")}`;
      }

      try {
        const directRes = await fetch(targetUrl, {
          method: "GET",
          headers: {
            "User-Agent": userAgent,
          },
        });
        if (directRes.ok) {
          fileResponse = directRes;
        }
      } catch (err) {
        console.warn("Direct CV URL fetch failed, falling back to download-cv endpoint:", err);
      }
    }

    // 2. Otherwise, fetch from Laravel download-cv endpoint with manual redirect handling
    if (!fileResponse || !fileResponse.ok) {
      const laravelResponse = await fetch(`${API_URL}/hr/candidates/${candidateId}/download-cv`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "*/*",
          "User-Agent": userAgent,
          "X-Forwarded-For": clientIp,
        },
        redirect: "manual",
      });

      // Handle HTTP 301/302/307/308 redirects to Cloudflare R2 / S3 / local storage
      if (laravelResponse.status >= 300 && laravelResponse.status < 400) {
        const redirectUrl = laravelResponse.headers.get("location");
        if (redirectUrl) {
          fileResponse = await fetch(redirectUrl, {
            method: "GET",
            headers: {
              "User-Agent": userAgent,
            },
          });
        }
      } else {
        fileResponse = laravelResponse;
      }
    }

    // 3. Fallback: if candidateId failed, try using route id parameter
    if ((!fileResponse || !fileResponse.ok) && candidateId !== id) {
      const laravelResponse = await fetch(`${API_URL}/hr/candidates/${id}/download-cv`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "*/*",
          "User-Agent": userAgent,
          "X-Forwarded-For": clientIp,
        },
        redirect: "manual",
      });

      if (laravelResponse.status >= 300 && laravelResponse.status < 400) {
        const redirectUrl = laravelResponse.headers.get("location");
        if (redirectUrl) {
          fileResponse = await fetch(redirectUrl, {
            method: "GET",
            headers: {
              "User-Agent": userAgent,
            },
          });
        }
      } else {
        fileResponse = laravelResponse;
      }
    }

    if (!fileResponse || !fileResponse.ok) {
      return new Response("Failed to retrieve resume from storage server", {
        status: fileResponse ? fileResponse.status : 404,
      });
    }

    const buffer = await fileResponse.arrayBuffer();
    const rawContentType = (fileResponse.headers.get("content-type") || "").toLowerCase();

    let contentType = "application/pdf";
    let ext = "pdf";

    if (
      rawContentType.includes("word") ||
      rawContentType.includes("msword") ||
      rawContentType.includes("officedocument") ||
      (directCvUrl && (directCvUrl.toLowerCase().endsWith(".doc") || directCvUrl.toLowerCase().endsWith(".docx")))
    ) {
      contentType = rawContentType || "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      ext = "docx";
    }

    const filename = `${cleanName}_CV.${ext}`;
    const encodedFilename = encodeURIComponent(filename).replace(/['()]/g, escape).replace(/\*/g, '%2A');

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${cleanName}_CV.${ext}"; filename*=UTF-8''${encodedFilename}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error: any) {
    console.error("CV proxy route error:", error);
    return new Response("Internal server error while processing document", { status: 500 });
  }
}
