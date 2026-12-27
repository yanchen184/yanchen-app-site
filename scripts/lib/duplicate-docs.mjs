const PROJECT_ID = 'forbidden-beauty'
const API_KEY = 'AIzaSyDrAsh4pLbCebHSogupG8daABhRYdI2prk'
const COLLECTION = 'bob_blog_posts'
const MAX_IN_VALUES = 30

/**
 * 找出「slug 相同、但文件 ID 不等於 slug」的 Firestore 文件。只讀，不寫入。
 * @param {string[]} slugs
 * @returns {Promise<{ slug: string, docId: string, updateTime: string }[]>}
 */
export async function findDuplicateDocs(slugs) {
  const chunks = Array.from({ length: Math.ceil(slugs.length / MAX_IN_VALUES) }, (_, i) =>
    slugs.slice(i * MAX_IN_VALUES, (i + 1) * MAX_IN_VALUES)
  )
  const results = await Promise.all(chunks.map(queryBySlugs))
  return results
    .flat()
    .map((doc) => ({
      slug: doc.fields.slug.stringValue,
      docId: doc.name.split('/').pop(),
      updateTime: doc.updateTime,
    }))
    .filter(({ slug, docId }) => docId !== slug)
}

export function formatDuplicateWarning(duplicates) {
  return [
    `停止發布：Firestore 有 ${duplicates.length} 份同 slug、但文件 ID 不等於 slug 的舊文件。`,
    ...duplicates.map((d) => `  - ${d.slug}：舊文件 ID ${d.docId}（最後更新 ${d.updateTime}）`),
    '發布會寫到 ID 等於 slug 的文件，舊文件會繼續留著；只存在舊文件的欄位（例如 canonicalSlug）不會帶過去。',
    '確認過差異後要照常發布，加上 --allow-duplicates。這支腳本不會刪除任何文件。',
  ].join('\n')
}

async function queryBySlugs(slugs) {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          select: { fields: [{ fieldPath: 'slug' }] },
          from: [{ collectionId: COLLECTION }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'slug' },
              op: 'IN',
              value: { arrayValue: { values: slugs.map((s) => ({ stringValue: s })) } },
            },
          },
        },
      }),
    }
  )
  const data = await res.json()
  if (!res.ok) throw new Error(`查詢重複文件失敗: ${res.status} ${JSON.stringify(data)}`)
  return data.filter((row) => row.document).map((row) => row.document)
}
