"use client";

/**
 * 「免费开始对句」按钮（页首与收尾共用）
 * ------------------------------------------------------------------
 * 2026-12 起工作台必须注册登录后才能进：
 *   - 已登录 → 直接去 /studio；
 *   - 未登录 → 不跳转，广播 duiyun:need-login 让页首登录卡滚入视野、
 *     轻晃一下、显示提示并聚焦邮箱框（HeroLogin 里监听）。
 */

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { ArrowRightIcon } from "./icons";

export default function LoginCta({
  children = "免费开始对句",
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  return (
    <button
      type="button"
      onClick={() => {
        if (!loading && user) {
          router.push("/studio");
          return;
        }
        window.dispatchEvent(new CustomEvent("duiyun:need-login"));
      }}
      className={className}
    >
      <span>{children}</span>
      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}
