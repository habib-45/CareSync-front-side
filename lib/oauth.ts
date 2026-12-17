import { API_URL } from "@/lib/api";

/**
 * Starts the Google OAuth handshake.
 *
 * This intentionally leaves the Next.js app for the Express API origin
 * (`/api/auth/google`), which redirects to Google and returns to
 * `/auth/callback` on the client. A full-page navigation is required so
 * Google can set its own cookies and redirect back to our API.
 */
export function startGoogleOAuth() {
  const target = new URL("/api/auth/google", API_URL).toString();
  window.location.assign(target);
}
