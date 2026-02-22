import { join } from 'node:path';
import { loadEnvFile } from './env.mjs';

export function loadAppConfig(projectRoot) {
  loadEnvFile(join(projectRoot, '.env'));

  return {
    port: Number(process.env.PORT || 3088),
    mcdMcpUrl: process.env.MCD_MCP_URL || 'https://mcp.mcd.cn/mcp-servers/mcd-mcp',
    mcdToken: process.env.MCD_MCP_TOKEN || '',
    mcdMarketId: process.env.MCD_MARKET_ID || '1',
    aiBaseUrl: process.env.AIHUBMIX_BASE_URL || 'https://aihubmix.com/v1',
    aiApiKey: process.env.AIHUBMIX_API_KEY || '',
    aiModel: process.env.AIHUBMIX_MODEL || 'gemini-3-flash-preview'
  };
}
