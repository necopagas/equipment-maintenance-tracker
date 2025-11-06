import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React Compiler for React 19 to optimize reactivity
  // Requires: babel-plugin-react-compiler
  reactCompiler: true,
};

export default nextConfig;
