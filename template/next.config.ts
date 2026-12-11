import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // El estado de ejemplo se lee desde el servidor: hay que incluirlo en el bundle de las funciones.
  outputFileTracingIncludes: {
    "/": ["./data/ejemplo-estado.json"],
    "/api/widget": ["./data/ejemplo-estado.json"],
  },
};

export default nextConfig;
