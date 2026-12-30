import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/profile(.*)",
  "/settings(.*)",
  "/meal-plans(.*)",
  "/exercise-plans(.*)",
  "/progress-tracker(.*)",
  "/api/user(.*)",
  "/api/users(.*)",
]);

const isPublicRoute = createRouteMatcher(["/", "/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const { pathname } = req.nextUrl;

  // Authenticated users go straight to their dashboard from the root;
  // the landing page is for visitors who are not signed in yet.
  if (pathname === "/") {
    const { userId } = await auth();
    if (userId) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Redirect routes to dashboard equivalents
  const redirectRoutes: Record<string, string> = {
    "/meal-plans": "/dashboard/meal-plans",
    "/exercise-plans": "/dashboard/exercise-plans",
    "/progress-tracker": "/dashboard/progress-tracker",
    "/profile": "/dashboard/settings",
    "/settings": "/dashboard/settings",
  };

  // Check for exact path matches and redirect
  if (redirectRoutes[pathname]) {
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = redirectRoutes[pathname];
    return NextResponse.redirect(redirectUrl);
  }

  // Check for paths with additional segments (e.g., /meal-plans/123)
  for (const [oldPath, newPath] of Object.entries(redirectRoutes)) {
    if (pathname.startsWith(oldPath + "/")) {
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = pathname.replace(oldPath, newPath);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Handle authentication
  if (isProtectedRoute(req)) {
    const { userId } = await auth();

    if (!userId) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      // Redirect pages to sign-in with the original URL as a redirect parameter
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Allow public routes
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
