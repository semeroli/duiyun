"use client";

/**
 * 落地页 / 博客 / 账号页共用的顶部导航
 * ------------------------------------------------------------------
 * 与工作台的 NavBar 分开：那一根是「工具的控制条」（类型切换、音效、学习模式），
 * 这一根是「站点的导航条」（去首页 / 工作台 / 博客、主题、账号）。
 *
 * variant="landing"（落地页专用）：
 *   - 固定在页首、默认透明压在页首画作上，滚动后浮出宣纸底；
 *   - 导航居中、当前项朱红下划线（照设计稿）；
 *   - 右上角**不再出现「登录 / 注册」**：未登录时那里只剩「主题」；
 *     已登录照样显示昵称菜单；
 *   - 未登录时，点「对联工作台」不硬闯（工作台必须注册登录后才能进），
 *     直接回到页首登录卡、轻晃一下并给出提示（duiyun:need-login 事件）。
 */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from "@/lib/storage";
import { THEMES, type ThemeId } from "@/lib/themes";
import { useAuth } from "./AuthProvider";
import UserMenu from "./UserMenu";

export const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/studio", label: "对联工作台" },
  { href: "/blog", label: "对韵博客" },
];

/** 品牌标识：朱红圆角方印 + 白字「对」，与首页登录卡里的印同一颗 */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="brand-seal inline-flex shrink-0 items-center justify-center rounded-[27%] font-song font-bold leading-none"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.56) }}
    >
      对
    </span>
  );
}

export default function SiteHeader({ variant = "default" }: { variant?: "default" | "landing" }) {
  const landing = variant === "landing";
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const S = settings ?? DEFAULT_SETTINGS;

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  // 落地页：滚过页首一截就浮出纸色底，保证导航字始终看得清
  useEffect(() => {
    if (!landing) return;
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [landing]);

  const setTheme = (t: ThemeId) => {
    const next = { ...S, theme: t };
    setSettings(next);
    document.documentElement.setAttribute("data-theme", t);
    saveSettings(next);
    setThemeOpen(false);
  };

  /** 落地页上未登录时，点「对联工作台」→ 叫出页首登录卡，别白跑一趟 */
  const guardStudio = (e: React.MouseEvent) => {
    if (!landing || loading || user) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("duiyun:need-login"));
  };

  const headerCls = landing
    ? `fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || themeOpen
          ? "border-b border-line bg-[var(--panel)] shadow-[0_12px_32px_-26px_rgba(var(--shadow-rgb),.7)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`
    : "sticky top-0 z-40 border-b border-line bg-[var(--panel)] backdrop-blur-md";

  return (
    <header className={headerCls}>
      <div
        className={`mx-auto flex items-center gap-3 py-2.5 ${
          landing
            ? "max-w-[1800px] px-4 md:px-8 lg:py-3 xl:px-12"
            : "max-w-6xl px-4 md:px-6"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="对韵 · 返回首页">
          <BrandMark size={landing ? 40 : 32} />
          <span className="leading-none">
            <span
              className={`block font-song font-bold tracking-[.22em] text-ink ${
                landing ? "text-[21px] md:text-[23px]" : "text-lg"
              }`}
            >
              对韵
            </span>
            <span
              className={`block text-inkFaint ${
                landing ? "mt-[4px] text-[11px] tracking-[.3em]" : "mt-[3px] text-[12px] tracking-[.2em]"
              }`}
            >
              智能对联生成器
            </span>
          </span>
        </Link>

        {landing ? (
          <nav
            aria-label="主导航"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex lg:gap-11"
          >
            {NAV_LINKS.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={l.href === "/studio" ? guardStudio : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-sm py-2 font-song text-[14px] tracking-[.14em] transition-colors ${
                    active ? "text-ink" : "text-inkSoft hover:text-ink"
                  }`}
                >
                  {l.label}
                  {active && (
                    <span
                      aria-hidden
                      className="absolute inset-x-1.5 -bottom-[2px] h-[2px] rounded-full bg-cinnabar"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        ) : (
          <nav className="ml-2 hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-md px-3 py-1.5 font-song text-[13px] tracking-wider transition-colors ${
                    active ? "bg-accentSoft text-cinnabarInk" : "text-inkSoft hover:bg-accentSoft hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-1">
          {/* 主题 */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setThemeOpen((v) => !v)}
              aria-expanded={themeOpen}
              title="外观与主题"
              className={`rounded-md px-2.5 py-1.5 font-song text-[13px] transition-colors ${
                themeOpen ? "bg-accentSoft text-cinnabarInk" : "text-inkFaint hover:bg-accentSoft hover:text-ink"
              }`}
            >
              主题
            </button>
            <AnimatePresence>
              {themeOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setThemeOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 paper-panel p-2 shadow-lift"
                  >
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={`w-full rounded-md border px-3 py-2 text-left transition-colors ${
                          S.theme === t.id
                            ? "border-[color:color-mix(in_srgb,var(--cinnabar)_50%,transparent)] bg-accentSoft"
                            : "border-transparent hover:border-line hover:bg-accentSoft"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-song text-[13px] text-ink">{t.label}</span>
                          {S.theme === t.id && <span className="text-[12px] text-cinnabar">使用中</span>}
                        </div>
                        <div className="mt-0.5 text-[12px] text-inkFaint">{t.hint}</div>
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* 落地页：未登录时不渲染「登录 / 注册」，入口在页首登录卡 */}
          <UserMenu hideGuest={landing} />
        </div>
      </div>

      {/* 窄屏：导航横排一行，可横向滑动；落地页整体下移一截，离品牌行留出呼吸 */}
      <div
        className={`md:hidden ${
          landing
            ? `mt-6 ${scrolled ? "border-t border-line" : "border-t border-transparent"}`
            : "border-t border-line"
        }`}
      >
        <div className={`flex items-center gap-1 overflow-x-auto px-4 ${landing ? "pb-2 pt-2" : "py-1.5"}`}>
          {NAV_LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={l.href === "/studio" ? guardStudio : undefined}
                className={`shrink-0 rounded-md px-2.5 py-1 font-song text-[12px] font-medium transition-colors ${
                  landing
                    ? active
                      ? `text-cinnabarInk underline decoration-cinnabar underline-offset-4 ${scrolled ? "" : "hero-nav-ink"}`
                      : `text-inkSoft ${scrolled ? "" : "hero-nav-ink"}`
                    : active
                      ? "bg-accentSoft text-cinnabarInk"
                      : "text-inkFaint"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
