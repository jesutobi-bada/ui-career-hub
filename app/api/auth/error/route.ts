import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * NextAuth error handler route
 * This route is hit when NextAuth encounters authentication errors
 * (configuration errors, etc.)
 * 
 * We return HTML that updates the URL client-side without navigation,
 * preventing form reset. The login page will handle showing the toast.
 * 
 * Note: Credentials errors are handled directly in the login component
 * with redirect: false, so this route is mainly for configuration errors.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const error = searchParams.get("error")

  // Return HTML that updates URL without causing navigation
  // This preserves form state by avoiding a full page reload
  const loginPath = error ? `/login?error=${encodeURIComponent(error)}` : "/login"

  return new NextResponse(
    `<!DOCTYPE html>
<html>
<head>
  <title>Authentication Error</title>
  <script>
    // Update URL to /login without navigation (preserves form state)
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', '${loginPath}');
      // Trigger a custom event that the login page can listen to
      window.dispatchEvent(new PopStateEvent('popstate'));
      // Reload only if we're not already on the login page
      if (window.location.pathname !== '/login') {
        window.location.href = '${loginPath}';
      }
    } else {
      // Fallback: redirect if replaceState not available
      window.location.href = '${loginPath}';
    }
  </script>
</head>
<body>
  <p>Processing authentication error...</p>
</body>
</html>`,
    {
      status: 200,
      headers: {
        "Content-Type": "text/html",
      },
    }
  )
}

