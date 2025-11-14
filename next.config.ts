import type { NextConfig } from "next";

const nextConfig: NextConfig = {
 transpilePackages: ['react-native'],
 images: {
    domains: ['parsefiles.back4app.com'],
  },
 
};


export default nextConfig;
