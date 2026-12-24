/**
 * /studio 的页面级元信息与入口闸门。
 * 页面本体是客户端组件（"use client"），不能在它自己的文件里导出 metadata，
 * 所以放在这一层 layout 里。
 *
 * StudioGate：工作台必须注册并登录后才能进入；未登录一律送回首页登录卡。
 */
import type { Metadata } from "next";
import StudioGate from "@/components/StudioGate";

export const metadata: Metadata = {
  title: "对联工作台 · 对韵",
  description:
    "输入上联，对出下联，并从平仄、词性、意境、典故四个维度逐层解析。注册登录后即可进入工作台。",
  alternates: { canonical: "/studio" },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <StudioGate>{children}</StudioGate>;
}
