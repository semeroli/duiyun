/**
 * /studio 的页面级元信息与入口闸门。
 * 页面本体是客户端组件（"use client"），不能在它自己的文件里导出 metadata，
 * 所以放在这一层 layout 里。
 *
 * StudioGate：只有已登录，或在首页点过「免费开始对句 / 先不登录，直接用」的访客才看得到工作台。
 */
import type { Metadata } from "next";
import StudioGate from "@/components/StudioGate";

export const metadata: Metadata = {
  title: "对联工作台 · 对韵",
  description:
    "输入上联，对出下联，并从平仄、词性、意境、典故四个维度逐层解析。首页点「免费开始对句」即可进入。",
  alternates: { canonical: "/studio" },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <StudioGate>{children}</StudioGate>;
}
