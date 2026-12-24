"use client";

/**
 * /studio 入口闸门
 * ------------------------------------------------------------------
 * 规则（2026-12 按用户要求收紧）：只有已注册并登录的用户才看得到工作台。
 * 未登录时无论从哪进来（直接敲 /studio、顶栏、博客里的「去对句」、页首「免费开始对句」），
 * 一律送回首页登录卡（/?gate=studio#login），由那里给出提示并聚焦邮箱框。
 *
 * 这只是产品动线，不是安全边界：收藏同步 / 留言等私有能力仍由服务端接口各自鉴权。
 *
 * 判定完成前只渲染一张研墨加载卡，绝不先闪一下工作台再跳走。
 */

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import InkLoader from "./InkLoader";

export default function StudioGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const settled = !loading;
  const allowed = Boolean(user);

  useEffect(() => {
    if (!settled || allowed) return;
    router.replace("/?gate=studio#login");
  }, [settled, allowed, router]);

  if (!settled || !allowed) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center px-5">
        <div className="login-card w-full max-w-[360px] px-6 py-5">
          <InkLoader label={settled ? "请先登录后再进入工作台" : "稍候，正在准备笔墨"} />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
