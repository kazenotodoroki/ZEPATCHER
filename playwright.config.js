const {defineConfig} = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  use: {baseURL: 'http://localhost:8080', viewport: {width: 1440, height: 900}},
  webServer: {command: 'npm start', url: 'http://localhost:8080', reuseExistingServer: true},
});
