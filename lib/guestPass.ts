/**
 * 免登录通行证（工作台的两把钥匙之一，另一把是真实登录态）
 * ------------------------------------------------------------------
 * 首页点「免费开始对句」/ 登录卡点「先不登录，直接用」时写入，
 * /studio 的入口闸门（components/StudioGate.tsx）据此放行。
 *
 * 刻意只放浏览器本地：没有服务端状态，也不承担安全边界 ——
 * 它只回答「这位访客是不是主动按过免费入口」，藏不住任何机密。
 * 7 天过期；localStorage 不可用（隐私模式）时退回内存标记，本次会话照样能进。
 */

const KEY = "duiyun:guest-pass:v1";
const TTL = 7 * 24 * 60 * 60 * 1000;

/** 存储不可用时的内存兜底；只活在当前页面会话 */
let memUntil = 0;

export function grantGuestPass(): void {
  const now = Date.now();
  memUntil = now + TTL;
  try {
    window.localStorage.setItem(KEY, String(now));
  } catch {
    /* 忽略：内存标记已生效 */
  }
}

export function hasGuestPass(): boolean {
  const now = Date.now();
  if (memUntil > now) return true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return false;
    const at = Number(raw);
    // 损坏、过期、或时间明显超前（改过系统时间）一律作废
    if (!Number.isFinite(at) || now - at > TTL || at > now + 60_000) {
      window.localStorage.removeItem(KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function revokeGuestPass(): void {
  memUntil = 0;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* 忽略 */
  }
}
