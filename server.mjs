import { join, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadAppConfig } from './src/config/app-config.mjs';
import { McdMcpClient } from './src/mcd/mcp-client.mjs';
import { createAgentService } from './src/agent/agent-service.mjs';
import { createAppServer } from './src/server/create-app-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const projectRoot = resolve(__filename, '..');
const uiDistDir = join(projectRoot, 'mcagent-ui', 'dist');
const fallbackPublicDir = join(projectRoot, 'public');
const publicDir = existsSync(uiDistDir) ? uiDistDir : fallbackPublicDir;

const config = loadAppConfig(projectRoot);

const mcdClient = new McdMcpClient({
  url: config.mcdMcpUrl,
  token: config.mcdToken,
  marketId: config.mcdMarketId
});

const agentService = createAgentService({
  config,
  mcdClient
});

const server = createAppServer({
  config,
  publicDir,
  mcdClient,
  agentService
});

server.listen(config.port, () => {
  console.log(`MCD Agent running at http://127.0.0.1:${config.port}`);
  console.log(`UI root: ${publicDir}`);
});
