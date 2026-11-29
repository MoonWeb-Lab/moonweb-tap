import { defineConfig } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

function findBrowserExecutable(): string | undefined {
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const pwRoot = path.join(localAppData, 'ms-playwright');
    if (fs.existsSync(pwRoot)) {
      const dirs = fs.readdirSync(pwRoot).filter((d) => d.startsWith('chromium-'));
      for (const dir of dirs) {
        const candidate = path.join(pwRoot, dir, 'chrome-win64', 'chrome.exe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  const sysChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  return fs.existsSync(sysChrome) ? sysChrome : undefined;
}

const executablePath = findBrowserExecutable();

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: {
    command: 'npx.cmd vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
