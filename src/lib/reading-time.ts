/**
 * 全站共用的閱讀時間：中文 400 字／分＋英文數字 220 詞／分＋程式碼 40 行／分，至少 1 分鐘。
 */
const CJK_PER_MINUTE = 400;
const WORDS_PER_MINUTE = 220;
const CODE_LINES_PER_MINUTE = 40;

const CODE_BLOCK_RE = /```[\s\S]*?```/g;

export function readingMinutes(markdown: string): number {
  const codeLines = (markdown.match(CODE_BLOCK_RE) ?? []).reduce(
    (sum, block) => sum + block.split('\n').length,
    0,
  );
  const prose = markdown
    .replace(CODE_BLOCK_RE, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '');
  const cjk = (prose.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const words = (prose.match(/[A-Za-z0-9][A-Za-z0-9._'-]*/g) ?? []).length;
  return Math.max(
    1,
    Math.round(cjk / CJK_PER_MINUTE + words / WORDS_PER_MINUTE + codeLines / CODE_LINES_PER_MINUTE),
  );
}
