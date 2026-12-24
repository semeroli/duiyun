import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import SiteBackground from "@/components/SiteBackground";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "登录 · 对韵",
  description: "登录对韵，把收藏与生成历史存到云端；首页点「免费开始对句」也可免注册直接使用。",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <SiteBackground />
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-10">
          <AuthForm mode="login" />
        </main>
      </div>
    </div>
  );
}
