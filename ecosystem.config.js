module.exports = {
  apps: [
    {
      name: "download-hq-dev",
      // run the existing npm dev script (uses nodemon)
      script: "./build/server/index.js",
      watch: ["src"],
      ignore_watch: ["src/app", "node_modules", "logs"],
      env: {
        NODE_ENV: "production",
        PORT: 4321
      },
    }
  ],
};