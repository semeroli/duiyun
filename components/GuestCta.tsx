"use client";

/**
 * 「免费开始对句」按钮（落地页的主入口之一）
 * ------------------------------------------------------------------
 * 点击后先写入免登录通行证，再进 /studio —— 工作台的闸门认这张通行证。
 * 其余任何入口（顶栏、页脚、博客里的「去对句」）不带通行证，
 * 未登录时会被 StudioGate 送回首页登录卡。
 */

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { grantGuestPass } from "@/lib/guestPass";
import { ArrowRightIcon } from "./icons";

export default function GuestCta({
  children = "免费开始对句",
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        grantGuestPass();
        router.push("/studio");
      }}
      className={className}
    >
      <span>{children}</span>
      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}
