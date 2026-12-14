import { env } from "cloudflare:workers";
import { createRemoteJWKSet, jwtVerify } from "jose";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

function getEnv(name) {
  return (typeof process !== "undefined" && process.env?.[name]) || env?.[name] || import.meta.env?.[name] || "";
}

export async function verifyBearerToken(request) {
  const header = request?.headers?.get?.("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  const projectId = getEnv("VITE_FIREBASE_PROJECT_ID");
  if (!token || !projectId) return null;
  try {
    const { payload } = await jwtVerify(token, GOOGLE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    const email = typeof payload.email === "string" ? payload.email : "";
    const adminEmail = getEnv("ADMIN_EMAIL").trim().toLowerCase();
    const isAdmin = !!adminEmail && email.toLowerCase() === adminEmail;
    return {
      id: payload.sub,
      uid: payload.sub,
      email,
      full_name: typeof payload.name === "string" && payload.name ? payload.name : email.split("@")[0] || "User",
      avatar_url: typeof payload.picture === "string" ? payload.picture : "",
      role: isAdmin ? "admin" : "user",
      token,
    };
  } catch {
    return null;
  }
}
