import type { NextConfig } from "next";

const securityHeaders = [
    {
        key: "X-Frame-Options",
        value: "DENY",
    },
    {
        key: "X-Content-Type-Options",
        value: "nosniff",
    },
    {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
    },
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
    {
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains; preload",
    },
    {
        key: "X-DNS-Prefetch-Control",
        value: "on",
    },
    {
        key: "Content-Security-Policy",
        value: `
            default-src 'self';
            script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com;
            style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
            img-src 'self' data: blob: https://api.gudinatumsa.com https://gudinatumsa.com https://admin.gudinatumsa.com https://*.gudinatumsa.com http://localhost:* http://127.0.0.1:*;
            font-src 'self' data: https://fonts.gstatic.com;
            connect-src 'self' https://api.gudinatumsa.com https://*.gudinatumsa.com https://api.chapa.co https://static.cloudflareinsights.com http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*;
            media-src 'self' blob: https://api.gudinatumsa.com;
            frame-ancestors 'none';
            form-action 'self';
            base-uri 'self';
        `.replace(/\s{2,}/g, ' ').trim(),
    },
];

const nextConfig: NextConfig = {
    poweredByHeader: false,
    env: {
        NEXT_PUBLIC_BASE_URL: "https://api.gudinatumsa.com",
        //NEXT_PUBLIC_BASE_URL:  "http://localhost:3002",
        //NEXT_PUBLIC_BASE_URL: "https://api.gudinatumsa.com"
    },
    async headers() {
        return [
            {
                source: "/:path*",
                headers: securityHeaders,
            },
        ];
    },
};

export default nextConfig;
