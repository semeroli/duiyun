"use client";

/**
 * 登录 / 注册表单（首页页首登录卡、/login、/register 共用一份代码）
 * ------------------------------------------------------------------
 * 版式照设计稿：品牌印 + 「欢迎登录」+ 菱形分隔线 + 带图标的输入框 + 朱红长按钮。
 * mode="login" | "register" 只有字段数量与文案不同。
 *
 * 几个刻意的做法：
 *   - 用 `<form onSubmit>` 而不是给按钮挂 onClick：这样浏览器自带的
 *     「密码管理器 / 回车提交 / 自动填充」全部正常，手机上体验差别很大。
 *   - 密码框一律 `autoComplete` 标对，密码管理器才能正确识别登录/新密码。
 *   - 提交中禁用按钮并显示进度，避免连点造成重复注册。
 *   - `?next=` 在提交时才从 window.location 读，避免 useSearchParams 逼页面套 Suspense。
 *   - 「先不登录，直接用」= 写通行证进工作台（免注册底线），不拦人。
 */

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { grantGuestPass } from "@/lib/guestPass";
import { useAuth } from "./AuthProvider";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, LockIcon, UserIcon } from "./icons";

const ICON = "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-inkFaint";

export default function AuthForm({
  mode,
  notice,
}: {
  mode: "login" | "register";
  /** 从工作台被送回来时的一句提示（可选） */
  notice?: string;
}) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    const r = isLogin ? await login(email, password) : await register(email, password, nickname);
    setBusy(false);
    if (!r.ok) {
      setError(r.error ?? "失败了，稍后再试");
      return;
    }
    // 登录前想去哪就回哪（只接受站内路径，挡住 //evil.com 这类开放跳转）；没指定就去工作台
    const next = new URLSearchParams(window.location.search).get("next");
    const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/studio";
    router.push(dest);
    router.refresh();
  }

  function startGuest() {
    grantGuestPass();
    router.push("/studio");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.8, 0.3, 1] }}
      className="login-card relative w-full max-w-[420px] overflow-hidden"
    >
      <div className="relative px-6 py-7 sm:px-8 sm:py-9">
        {/* 品牌 */}
        <div className="flex items-center justify-center gap-2.5">
          <span
            aria-hidden
            className="brand-seal inline-flex h-[34px] w-[34px] items-center justify-center rounded-[9px] font-song text-[19px] font-bold leading-none"
          >
            对
          </span>
          <span className="font-song text-[23px] font-semibold leading-none tracking-[.18em] text-ink">
            对韵
          </span>
        </div>

        <h1 className="mt-6 font-song text-[30px] font-bold leading-tight tracking-[.05em] text-ink sm:text-[34px]">
          {isLogin ? "欢迎登录" : "注册对韵"}
        </h1>
        <p className="mt-1.5 text-[13px] tracking-[.06em] text-inkFaint">
          {isLogin ? "智能对联生成 · 四维逐层拆解" : "一分钟注册 · 收藏与历史存到云端"}
        </p>

        <div aria-hidden className="my-5 flex items-center gap-3">
          <span
            className="h-px flex-1"
            style={{ background: "linear-gradient(90deg, transparent, var(--line-strong))" }}
          />
          <span className="h-[7px] w-[7px] rotate-45 rounded-[1px] bg-cinnabar" />
          <span
            className="h-px flex-1"
            style={{ background: "linear-gradient(270deg, transparent, var(--line-strong))" }}
          />
        </div>

        {notice && (
          <p
            role="status"
            className="mb-4 rounded-[10px] border border-[color:color-mix(in_srgb,var(--cinnabar)_35%,transparent)] bg-accentSoft px-3 py-2 text-center text-[12px] leading-relaxed text-cinnabarInk"
          >
            {notice}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
          {!isLogin && (
            <label className="block">
              <span className="sr-only">昵称（可不填）</span>
              <div className="relative">
                <UserIcon className={ICON} />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={20}
                  autoComplete="nickname"
                  placeholder="昵称（可不填，默认取邮箱前缀）"
                  className="login-input has-icon"
                />
              </div>
            </label>
          )}

          <label className="block">
            <span className="sr-only">邮箱</span>
            <div className="relative">
              <UserIcon className={ICON} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                inputMode="email"
                placeholder="请输入邮箱"
                className="login-input has-icon"
              />
            </div>
          </label>

          <label className="block">
            <span className="sr-only">密码</span>
            <div className="relative">
              <LockIcon className={ICON} />
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={isLogin ? "请输入密码" : "设置密码"}
                className="login-input has-icon has-trail"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "隐藏密码" : "显示密码"}
                title={showPw ? "隐藏密码" : "显示密码"}
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-inkFaint transition-colors hover:bg-accentSoft hover:text-ink"
              >
                {showPw ? <EyeOffIcon className="h-[18px] w-[18px]" /> : <EyeIcon className="h-[18px] w-[18px]" />}
              </button>
            </div>
          </label>

          {!isLogin && (
            <p className="-mt-1 text-[12px] leading-relaxed text-inkFaint">
              密码至少 8 位，需同时包含字母与数字。
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-[10px] border border-[color:color-mix(in_srgb,var(--cinnabar)_40%,transparent)] bg-accentSoft px-3 py-2 text-[12px] leading-relaxed text-cinnabarInk"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="group mt-1 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-cinnabar font-song text-[18px] font-semibold tracking-[.26em] text-white shadow-[0_16px_30px_-16px_rgba(196,61,61,0.9)] transition-all hover:brightness-110 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span className="pl-[.26em]">{busy ? "请稍候…" : isLogin ? "登录" : "注册并登录"}</span>
            {!busy && <ArrowRightIcon className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" />}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-inkSoft">
          {isLogin ? "还没有账号？" : "已经有账号了？"}{" "}
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-song font-semibold tracking-wide text-cinnabar underline decoration-cinnabar underline-offset-4 transition-colors hover:decoration-cinnabar"
          >
            {isLogin ? "去注册" : "去登录"}
          </Link>
        </p>

        <button
          type="button"
          onClick={startGuest}
          className="mx-auto mt-3.5 flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] tracking-[.04em] text-inkFaint transition-colors hover:text-cinnabar"
        >
          先不登录，直接用
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
