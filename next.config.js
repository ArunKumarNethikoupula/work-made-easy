/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // node-adodb is a native/CJS module used only in server route handlers.
  // Keep it external so it is not bundled into the client.
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [...(config.externals || []), 'node-adodb'];
    }
    return config;
  },
};

module.exports = nextConfig;
