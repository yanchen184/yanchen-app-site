#!/usr/bin/env node
/**
 * 檢查 slug 在 Firestore 有沒有重複文件。只讀，不寫入。
 * 用法: node scripts/check-duplicate-docs.mjs <slug> [<slug>...]
 * 有重複時 exit 1。
 */
import { findDuplicateDocs, formatDuplicateWarning } from './lib/duplicate-docs.mjs'

const slugs = process.argv.slice(2)
if (!slugs.length) {
  console.error('Usage: node scripts/check-duplicate-docs.mjs <slug> [<slug>...]')
  process.exit(1)
}

const duplicates = await findDuplicateDocs(slugs)
if (duplicates.length) {
  console.error(formatDuplicateWarning(duplicates))
  process.exitCode = 1
} else {
  console.log(`OK：${slugs.length} 個 slug 都沒有重複文件`)
}
