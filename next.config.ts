import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server is also opened through the LAN address shown by Next.
  allowedDevOrigins: ["10.87.31.224"],
  async headers() {
    const productionSecurityHeaders =
      process.env.NODE_ENV === "production"
        ? [
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains",
            },
          ]
        : [];
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; object-src 'none'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}; connect-src 'self' https://*.supabase.co https://api.openai.com${process.env.NEXT_PUBLIC_SUPABASE_URL ? ` ${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin}` : ""}${process.env.E2E_LOCAL_SUPABASE === "1" ? " http://127.0.0.1:54321" : ""}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`,
          },
          ...productionSecurityHeaders,
        ],
      },
    ];
  },
};

export default nextConfig;
