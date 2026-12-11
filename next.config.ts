import type { NextConfig } from "next";

const allowedCloudOrigins = [
  "*.run.app",
  "**.run.app",
  "*.europe-west1.run.app",
  "*.europe-west2.run.app",
  "ais-dev-hemrsklu5u4pqfs2faa7a2-60128887070.europe-west2.run.app",
  "ais-pre-hemrsklu5u4pqfs2faa7a2-60128887070.europe-west2.run.app",
  "ais-dev-jb7fn263oxcmjd6ys6szdd-772466434061.europe-west2.run.app",
  "ais-pre-jb7fn263oxcmjd6ys6szdd-772466434061.europe-west2.run.app",
  "localhost",
  "**.localhost",
];

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["rwanda-geo"],
  allowedDevOrigins: allowedCloudOrigins,
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
      allowedOrigins: allowedCloudOrigins,
    },
  },
};

export default nextConfig;
