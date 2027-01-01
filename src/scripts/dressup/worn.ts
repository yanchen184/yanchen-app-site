/**
 * 訪客穿在網站吉祥物身上的造型。只存造型代碼（look.ts 的 encode），沒換過就沒有這個鍵。
 * 鍵名由頁面的 data-worn-key 交給吉祥物的程式，沒換過裝的訪客不必下載這支檔案。
 */
export const KEY = 'site-mascot-look';

/** 目前穿著的造型代碼；沒換過，或瀏覽器不准讀時是 null */
export function wornCode(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

/** 穿上這套，傳 null 是換回原本的樣子。瀏覽器不准存時回傳 false */
export function wearCode(code: string | null): boolean {
  try {
    if (code === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, code);
    return true;
  } catch { return false; }
}
