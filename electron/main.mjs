import { app, BrowserWindow, dialog } from 'electron';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = dirname(__dirname);
const serverEntry = join(projectRoot, 'server.mjs');
const appUrl = process.env.APP_URL || 'http://127.0.0.1:3088';

let mainWindow = null;
let serverProcess = null;
let shuttingDown = false;

async function bootstrap() {
  try {
    await startLocalServer();
    await waitForServerReady(appUrl, 20000);
    createMainWindow();
  } catch (error) {
    dialog.showErrorBox('应用启动失败', String(error?.message || error));
    app.quit();
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 820,
    minWidth: 460,
    minHeight: 620,
    show: false,
    title: '麦当劳 MCP Agent',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(appUrl);
}

function startLocalServer() {
  if (serverProcess) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverEntry], {
      cwd: projectRoot,
      stdio: 'pipe',
      env: process.env
    });

    let started = false;
    let stderrBuffer = '';

    child.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      process.stdout.write(`[server] ${text}`);
      if (!started && text.includes('MCD Agent running at')) {
        started = true;
        resolve();
      }
    });

    child.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderrBuffer += text;
      process.stderr.write(`[server] ${text}`);
    });

    child.on('error', (error) => {
      if (!started) {
        reject(new Error(`无法启动本地服务: ${error.message}`));
      }
    });

    child.on('exit', (code, signal) => {
      if (!shuttingDown && !started) {
        const detail = stderrBuffer.trim() || `code=${code} signal=${signal}`;
        reject(new Error(`本地服务异常退出: ${detail}`));
      }
      if (!shuttingDown && started) {
        app.quit();
      }
    });

    serverProcess = child;
  });
}

async function waitForServerReady(url, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`, { cache: 'no-store' });
      if (res.ok) {
        return;
      }
    } catch {
      // Keep retrying until timeout.
    }
    await sleep(250);
  }

  throw new Error('本地服务健康检查超时，请确认端口可用并重试。');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function shutdownServer() {
  if (!serverProcess) {
    return;
  }
  shuttingDown = true;
  const child = serverProcess;
  serverProcess = null;

  if (!child.killed) {
    child.kill('SIGTERM');
  }

  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (!child.killed) {
        child.kill('SIGKILL');
      }
      resolve();
    }, 2000);

    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

app.whenReady().then(bootstrap);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  await shutdownServer();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0 && mainWindow === null) {
    createMainWindow();
  }
});
