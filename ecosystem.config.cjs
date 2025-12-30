module.exports = {
  apps: [
    {
      name: "hci-api",
      script: "dist/src/server.js",
      cwd: "/home/ubuntu/hci/back",
      env: {
        NODE_ENV: "production",
      },
      env_file: ".env",
    },
  ],
}
