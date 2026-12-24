"use client";

/**
 * /studio 入口闸门
 * ------------------------------------------------------------------
 * 规则（2026-12 按用户要求收紧）：
 *   只有 ① 已登录 / 已注册，或 ② 在首页点过「免费开始对句 / 先不登录，直接用」
 *   才看得到工作台。其余情况（直接敲 /studio、点顶栏或博客里的「去对句」）
 *   一律送回首页登录卡（/?gate=studio#login），由那里给出解释与两条入口。
 *
 * 这只是产品动线，不是安全边界：工作台不读任何私有数据，
 * 登录才有的收藏同步 / 留言仍由服务端接口各自鉴权。
 *
 * 判定完成前只渲染一张研墨加载卡，绝不先闪一下工作台再跳走。
 */

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { hasGuestPass } from "@/lib/guestPass";
import { useAuth } from "./AuthProvider";
import InkLoader from "./InkLoader";

export default function StudioGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  // null = 还没读完本地通行证（放在 effect 里读，服务端与首帧的水合结果才一致）
  const [guest, setGuest] = useState<boolean | null>(null);

  useEffect(() => {
    setGuest(hasGuestPass());
  }, []);

  const settled = !loading && guest !== null;
  const allowed = Boolean(user) || guest === true;

  useEffect(() => {
    if (!settled || allowed) return;
    router.replace("/?gate=studio#login");
  }, [settled, allowed, router]);

  if (!settled || !allowed) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center px-5">
        <div className="login-card w-full max-w-[360px] px-6 py-5">
          <InkLoader
            label={settled ? "请先登录，或点「免费开始对句」" : "稍候，正在准备笔墨"}
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
