#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { createCatalogLoader, searchSounds, LICENSE_NOTE } from './catalog.js';
import { downloadSound } from './download.js';

const loadCatalog = createCatalogLoader();
const server = new McpServer({ name: 'casper-sfx', version: '0.1.0' });

const asText = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] });
const asError = (err) => ({ isError: true, content: [{ type: 'text', text: err.message }] });

server.registerTool(
  'search_sounds',
  {
    title: '搜尋 casper.tw 音效',
    description:
      '用關鍵字搜尋 casper.tw/sound-effects 的 AI 生成音效。英文關鍵字命中率最高（例：jump、coin、game over），中文也可。' +
      '回傳 id、名稱、長度、試聽網址（previewUrl）與網站頁面（pageUrl）。',
    inputSchema: {
      query: z.string().min(1).max(80).describe('關鍵字，例如 "jump"、"coin pickup"、"game over"'),
      category: z
        .enum(['mechanical', 'impacts', 'nature', 'ambience', 'animals', 'game', 'alerts', 'interface', 'reactions', 'horror'])
        .optional()
        .describe('限定分類，小遊戲通常用 game 或 interface'),
      maxSeconds: z.number().positive().max(60).optional().describe('最長秒數，遊戲短音效建議 1.5'),
      limit: z.number().int().min(1).max(20).optional().describe('回傳筆數，預設 8'),
    },
  },
  async (args) => {
    try {
      const catalog = await loadCatalog();
      const results = searchSounds(catalog, args);
      return asText({ total: catalog.sounds.length, results, license: LICENSE_NOTE });
    } catch (err) {
      return asError(err);
    }
  },
);

server.registerTool(
  'download_sound',
  {
    title: '下載一支音效到專案',
    description:
      '把 search_sounds 選中的一支音效 MP3 存進指定的專案資料夾，給遊戲或 App 使用。一次一支；不提供批次下載或整庫鏡像（授權禁止重新包裝成音效庫）。',
    inputSchema: {
      id: z.string().min(1).max(120).describe('search_sounds 回傳的 id'),
      destDir: z.string().min(1).describe('存放資料夾的絕對路徑，例如遊戲專案的 sfx/'),
      fileName: z.string().optional().describe('存檔名（不含 .mp3），例如 jump；預設用音效 id'),
      overwrite: z.boolean().optional().describe('同名檔已存在時是否覆蓋，預設 false'),
    },
  },
  async (args) => {
    try {
      const catalog = await loadCatalog();
      const saved = await downloadSound(catalog, args);
      return asText({ saved, attribution: '音效：www.casper.tw/sound-effects', license: LICENSE_NOTE });
    } catch (err) {
      return asError(err);
    }
  },
);

await server.connect(new StdioServerTransport());
