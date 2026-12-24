import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import SiteBackground from "@/components/SiteBackground";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "注册 · 对韵",
  description: "注册对韵账号，进入对联工作台；收藏与生成历史同步到云端。",
  robots: { index: false },
};

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <SiteBackground />
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-10">
          <AuthForm mode="register" />
        </main>
      </div>
    </div>
  );
}
