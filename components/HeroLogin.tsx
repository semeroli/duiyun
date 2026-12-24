"use client";

/**
 * 落地页页首 · 登录主视觉
 * ------------------------------------------------------------------
 * 版式照设计稿：左侧水墨动画背景（亭台柳影、灯影水波）→ 中间主标题与四维说明
 * → 右侧「欢迎登录」卡片。宽屏一屏装下；窄屏依次堆叠（画作收成页首一条，
 * 文案在下，登录卡在最下面）。
 *
 * 动画分三层：
 *   ① 主背景——一段 4 秒无缝循环的水墨短片（public/hero/duiyun-hero.mp4，
 *      1600×900，约 0.6 MB，首尾交叉淡化所以看不出接缝）；始终播放，
 *      被浏览器自动播放策略拦下时在首次交互 / 回到前台时重试。
 *   ② 镜头与流雾——视频层极慢地推拉平移，两团淡雾在亭台水面间漂移。
 *   ③ CSS 微动效——暖光呼吸 + 几片柳叶飘落，压在画作左侧，不挡字。
 *   系统开了「减少动态效果」时上面三层仍然保留（产品主视觉，否则只剩静帧）。
 *
 * 背景音乐：短片自带配乐（已做首尾交叉淡化循环）。浏览器不允许「带声音自动播放」，
 * 所以首屏先静音播画面；**用户第一次点击页面任意位置（或按键）时自动开声**；
 * 页首左下角（手机在画作右侧）的小开关可随时开 / 静音 —— 一旦明确点了静音，
 * 这个选择记在本地，之后进页面或点页面都不会再自动响，直到再点开关。
 *
 * 登录卡就是 AuthForm（与 /login、/register 同一份代码）。
 * 「免费开始对句」不再直接放行：未登录时滚到登录卡、抖一下并聚焦邮箱框，
 * 必须登录或注册后才进得了工作台。
 */

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import AuthForm from "./AuthForm";
import { MusicIcon, MusicOffIcon } from "./icons";
import LoginCta from "./LoginCta";

/** 「背景音乐」开关的本地偏好（1 = 上次开着；下次进来尝试带声播放） */
const SOUND_KEY = "duiyun:hero-sound:v1";

const CHIPS = ["平仄", "词性", "意境", "典故"];

/** 飘落的柳叶：left 落在画作一侧，颜色取自画里的柳绿与枫红 */
const LEAVES: { left: string; delay: number; dur: number; drift: number; spin: number; size: number; color: string; op: number }[] = [
  { left: "4%", delay: -2, dur: 16, drift: 58, spin: 220, size: 15, color: "#7f9c6c", op: 0.5 },
  { left: "11%", delay: -9, dur: 19, drift: -44, spin: -200, size: 12, color: "#c2564a", op: 0.42 },
  { left: "17%", delay: -5.5, dur: 15, drift: 52, spin: 240, size: 14, color: "#8fa777", op: 0.46 },
  { left: "23%", delay: -14, dur: 21, drift: -36, spin: -180, size: 11, color: "#6d8b62", op: 0.42 },
  { left: "29%", delay: -7.5, dur: 17, drift: 46, spin: 190, size: 13, color: "#b8473c", op: 0.36 },
  { left: "34%", delay: -11.5, dur: 20, drift: -30, spin: -220, size: 12, color: "#7f9c6c", op: 0.36 },
];

const EASE: [number, number, number, number] = [0.22, 0.8, 0.3, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.06 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

const GATE_NOTICE = "请先登录或注册，再进入工作台";

/** 竖排题句：墨色略淡，带一圈纸色柔光，压在柳条上也认得出字 */
const COUPLET_INK: CSSProperties = {
  fontFamily: '"LXGW WenKai", KaiTi, "STKaiti", serif',
  letterSpacing: "0.26em",
  color: "color-mix(in srgb, var(--ink) 66%, transparent)",
  textShadow: "0 0 14px var(--bg), 0 0 6px var(--bg), 0 0 2px var(--bg)",
};

export default function HeroLogin() {
  const reduce = useReducedMotion();
  const [notice, setNotice] = useState("");
  const [nudge, setNudge] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** 音乐开关的即时状态（事件回调里读 state 会拿到旧值，用 ref 同步一份） */
  const soundOnRef = useRef(false);
  /** 用户明确点了静音：之后进页面、点页面都不再自动开声，只有再点开关才开 */
  const soundOffByUserRef = useRef(false);
  /** 还等着在「第一次点击 / 按键」时自动开声 */
  const autoSoundArmedRef = useRef(true);

  // 自动播放兜底：muted / playsInline 直接写到 DOM 属性上；被浏览器拦下、切后台回来、
  // 或用户首次点击 / 按键时都再试一次 play()，保证电脑端进来就能看到画在动。
  // 背景音乐：浏览器禁「带声自动播放」，所以首屏先静音播画面；用户第一次点击页面
  // 任意位置（或按键）时自动开声 —— 除非上次已明确点了静音。
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;

    const applySound = (on: boolean) => {
      soundOnRef.current = on;
      setSoundOn(on);
    };
    const savePref = (val: "1" | "0") => {
      try {
        window.localStorage.setItem(SOUND_KEY, val);
      } catch {
        /* 隐私模式下 localStorage 可能不可写，忽略 */
      }
    };
    const tryPlay = () => {
      if (document.hidden) return;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };
    /** 开声：成功则同步状态（需要时记偏好）；被拦则退回静音继续播 */
    const turnOn = (persist: boolean) => {
      v.muted = false;
      v.volume = 1;
      const ok = () => {
        applySound(true);
        if (persist) savePref("1");
      };
      const fail = () => {
        v.muted = true;
        applySound(false);
        tryPlay();
      };
      const p = v.play();
      if (p && typeof p.then === "function") p.then(ok).catch(fail);
      else ok();
    };
    const onVisible = () => {
      if (!document.hidden) tryPlay();
    };

    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(SOUND_KEY);
    } catch {
      /* 忽略 */
    }
    if (saved === "0") {
      soundOffByUserRef.current = true;
      autoSoundArmedRef.current = false;
    } else if (saved === "1") {
      // 上次是开着的：先试着直接带声播（个别环境允许）；被拦则安静退回静音，等首次手势
      turnOn(false);
    }

    // 第一次点击 / 触摸 / 按键（点音乐开关本身除外，那由按钮自己处理）→ 自动开声
    const onFirstGesture = (e: Event) => {
      tryPlay();
      if (!autoSoundArmedRef.current || soundOffByUserRef.current || soundOnRef.current) return;
      const target = e.target;
      if (target instanceof Element && target.closest(".hero-sound")) return;
      autoSoundArmedRef.current = false;
      turnOn(true);
    };

    tryPlay();
    v.addEventListener("loadeddata", tryPlay);
    v.addEventListener("canplay", tryPlay);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("touchstart", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture);
    return () => {
      v.removeEventListener("loadeddata", tryPlay);
      v.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, []);

  /** 背景音乐开关：点一下开声 / 静音，并把选择记在本地（明确关掉后不再自动开声） */
  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    const savePref = (val: "1" | "0") => {
      try {
        window.localStorage.setItem(SOUND_KEY, val);
      } catch {
        /* 忽略 */
      }
    };
    autoSoundArmedRef.current = false;
    if (soundOnRef.current) {
      v.muted = true;
      soundOnRef.current = false;
      setSoundOn(false);
      soundOffByUserRef.current = true;
      savePref("0");
      return;
    }
    soundOffByUserRef.current = false;
    v.muted = false;
    v.volume = 1;
    const ok = () => {
      soundOnRef.current = true;
      setSoundOn(true);
      savePref("1");
    };
    const fail = () => {
      v.muted = true;
      soundOnRef.current = false;
      setSoundOn(false);
    };
    const p = v.play();
    if (p && typeof p.then === "function") p.then(ok).catch(fail);
    else ok();
  }

  useEffect(() => {
    // 从 /studio 被闸门送回来时带 ?gate=studio：给一句解释，顺手把参数从地址栏擦掉
    const url = new URL(window.location.href);
    if (url.searchParams.get("gate") === "studio") {
      setNotice(GATE_NOTICE);
      url.searchParams.delete("gate");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    let focusTimer: number | undefined;
    // 未登录点了「对联工作台 / 免费开始对句」：滚到登录卡、轻晃一下、提示并把光标放进邮箱框
    const onNeed = () => {
      setNotice(GATE_NOTICE);
      setNudge(true);
      window.clearTimeout(timer);
      window.clearTimeout(focusTimer);
      timer = window.setTimeout(() => setNudge(false), 720);
      const box = document.getElementById("login");
      box?.scrollIntoView({ behavior: "smooth", block: "center" });
      focusTimer = window.setTimeout(() => {
        box?.querySelector<HTMLInputElement>('input[type="email"]')?.focus({ preventScroll: true });
      }, 460);
    };
    window.addEventListener("duiyun:need-login", onNeed);
    return () => {
      window.removeEventListener("duiyun:need-login", onNeed);
      window.clearTimeout(timer);
      window.clearTimeout(focusTimer);
    };
  }, []);

  return (
    <section
      aria-label="对韵 · 写好一句上联，剩下的交给对韵"
      className="relative isolate overflow-hidden xl:min-h-[100svh]"
    >
      {/* ── ① 动画背景 ─────────────────────────────────── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[300px] overflow-hidden sm:h-[370px] md:h-[440px] xl:inset-0 xl:h-auto"
      >
        {/* 画作层：窄屏下缘渐隐进纸里（.hero-art-mask），宽屏保持整幅 */}
        <div className="hero-art-mask absolute inset-0">
          {/* 静态海报：视频加载前 / 加载失败 / 减少动效时都在这一层 */}
          <img
            src="/hero/duiyun-hero-poster.webp"
            alt=""
            fetchPriority="high"
            decoding="async"
            className="hero-art absolute inset-0 h-full w-full object-cover object-[16%_40%] xl:object-center"
          />
          <video
            ref={videoRef}
            className="hero-art hero-art-video absolute inset-0 h-full w-full object-cover object-[16%_40%] xl:object-center"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/hero/duiyun-hero-poster.webp"
            tabIndex={-1}
            aria-hidden
          >
            <source src="/hero/duiyun-hero.mp4?v=2" type="video/mp4" />
          </video>

          {/* 流雾：两团极淡的雾在亭台与水面之间缓缓漂移，让画一直「活」着 */}
          <div className="hero-mist-a pointer-events-none absolute -left-[8%] top-[30%] h-[58%] w-[78%] rounded-full bg-[radial-gradient(closest-side,rgba(255,250,238,0.55),rgba(255,250,238,0)_72%)] blur-2xl" />
          <div className="hero-mist-b pointer-events-none absolute left-[14%] top-[46%] h-[48%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(206,228,220,0.5),rgba(206,228,220,0)_72%)] blur-2xl" />

          {/* 暖光：像亭里灯笼映在水面上，缓缓呼吸 */}
          <div className="absolute left-[6%] top-[24%] h-[54%] w-[54%] animate-breathe rounded-full bg-[radial-gradient(closest-side,rgba(255,214,150,0.42),transparent_72%)] blur-2xl xl:left-[14%] xl:top-[22%]" />

          {/* 柳叶飘落 */}
          <div className="absolute inset-0 hidden md:block">
            {LEAVES.map((l, i) => (
              <span
                key={i}
                className="absolute top-[-6%] animate-leaf-fall will-change-transform"
                style={
                  {
                    left: l.left,
                    fontSize: `${l.size}px`,
                    color: l.color,
                    opacity: 0,
                    animationDelay: `${l.delay}s`,
                    "--leaf-duration": `${l.dur}s`,
                    "--leaf-drift": `${l.drift}px`,
                    "--leaf-spin": `${l.spin}deg`,
                    "--leaf-opacity": l.op,
                  } as CSSProperties
                }
              >
                <svg viewBox="0 0 24 12" width="1em" height="1em">
                  <path d="M1 6C6 1.2 14 .6 23 6c-9 5.4-17 4.8-22 0Z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        </div>

        {/* 窄屏：顶部轻压一点纸色，压住画作最亮处，顶栏的字更稳 */}
        <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_62%,transparent),transparent)] xl:hidden" />

        {/* 宽屏：右侧渐渐融进宣纸底，把位置让给标题与登录卡 */}
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,transparent_0%,transparent_26%,color-mix(in_srgb,var(--bg)_16%,transparent)_36%,color-mix(in_srgb,var(--bg)_72%,transparent)_52%,var(--bg)_66%)] xl:block" />
        <div className="absolute inset-x-0 bottom-0 hidden h-36 bg-[linear-gradient(180deg,transparent,var(--bg))] xl:block" />
      </div>

      {/* ── 竖排题句「云对雨 / 雪对风」：只在宽屏、压在画作与标题之间 ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[32%] top-[16%] z-[2] hidden select-none items-start gap-1.5 xl:flex"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-[21px] leading-none [writing-mode:vertical-rl]" style={COUPLET_INK}>
            雪对风
          </span>
          <span className="seal-face inline-flex h-8 w-8 rotate-[-4deg] items-center justify-center rounded-[5px] font-song text-[12px] leading-[1.15]">
            对
            <br />
            韵
          </span>
        </div>
        <span className="pt-7 text-[21px] leading-none [writing-mode:vertical-rl]" style={COUPLET_INK}>
          云对雨
        </span>
      </div>

      {/* ── ② 内容 ─────────────────────────────────────── */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1800px] flex-col px-5 pb-12 pt-[218px] sm:px-8 sm:pt-[282px] md:pt-[348px] xl:min-h-[100svh] xl:flex-row xl:items-center xl:gap-6 xl:px-10 xl:pb-12 xl:pt-[104px] min-[1440px]:gap-10 min-[1440px]:px-12">
        <motion.div
          variants={container}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="max-w-[640px] xl:max-w-none xl:flex-1 xl:pl-[min(36vw,640px)]"
        >
          <motion.p
            variants={rise}
            className="flex items-center gap-3 font-song text-[11px] font-medium tracking-[.24em] text-jade sm:text-[12px] xl:text-[13px]"
          >
            <span aria-hidden className="h-px w-7 bg-current opacity-70" />
            COUPLET STUDIO · 智能对联生成
          </motion.p>

          <motion.h1
            variants={rise}
            className="mt-4 font-song text-[34px] font-bold leading-[1.22] tracking-[.02em] text-ink sm:text-[46px] md:text-[56px] xl:text-[clamp(40px,3.38vw,68px)] xl:leading-[1.24]"
          >
            写好一句上联，
            <br />
            剩下的交给<span className="text-cinnabar">对韵</span>
          </motion.h1>

          <motion.p
            variants={rise}
            className="mt-5 max-w-[26em] font-kai text-[14px] leading-[2.05] tracking-[.03em] text-inkSoft sm:text-[15px] md:text-[17px] xl:text-[clamp(15px,1vw,19px)]"
          >
            输入上联，为你对出下联，并从平仄、词性、
            <span className="whitespace-nowrap">意境、典故</span>四个维度逐层拆开讲。
          </motion.p>

          <motion.ul variants={rise} className="mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
            {CHIPS.map((c) => (
              <li key={c} className="hero-chip">
                <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-cinnabar" />
                {c}
              </li>
            ))}
          </motion.ul>

          <motion.div variants={rise} className="mt-7">
            <LoginCta className="group inline-flex h-11 items-center gap-2 rounded-[10px] border border-[color:color-mix(in_srgb,var(--cinnabar)_45%,transparent)] bg-[color-mix(in_srgb,var(--panel-solid)_62%,transparent)] px-5 font-song text-[15px] tracking-[.14em] text-cinnabarInk shadow-[0_10px_24px_-18px_rgba(var(--shadow-rgb),.6)] backdrop-blur-[2px] transition-all hover:border-cinnabar hover:bg-accentSoft active:translate-y-[1px]">
              免费开始对句
            </LoginCta>
          </motion.div>
        </motion.div>

        {/* 登录卡 */}
        <div className="relative mx-auto mt-9 w-full max-w-[420px] xl:mx-0 xl:mt-0 xl:w-[360px] xl:shrink-0 min-[1440px]:w-[384px] min-[1600px]:w-[420px] min-[1800px]:w-[460px]">
          <div id="login" className={`scroll-mt-28 rounded-[18px] ${nudge ? "login-nudge" : ""}`}>
            <AuthForm mode="login" notice={notice} />
          </div>
        </div>
      </div>

      {/* 背景音乐开关：不抢眼的一枚小胶囊。宽屏落在左下角水面上，手机落在画作右侧空处 */}
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? "关闭背景音乐" : "开启背景音乐"}
        title={soundOn ? "关闭背景音乐" : "开启背景音乐"}
        className={`hero-sound absolute right-4 top-[166px] z-20 inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-px active:scale-95 sm:right-8 sm:top-[200px] xl:bottom-9 xl:left-12 xl:right-auto xl:top-auto xl:h-9 xl:px-3 ${
          soundOn
            ? "border-[color:color-mix(in_srgb,var(--cinnabar)_55%,transparent)] bg-[color-mix(in_srgb,var(--panel-solid)_86%,transparent)] text-cinnabarInk shadow-[0_10px_24px_-16px_rgba(var(--shadow-rgb),.55)]"
            : "border-[color:color-mix(in_srgb,var(--ink)_16%,transparent)] bg-[color-mix(in_srgb,var(--panel-solid)_56%,transparent)] text-inkSoft hover:text-ink"
        }`}
      >
        {soundOn ? (
          <MusicIcon className="h-[15px] w-[15px]" />
        ) : (
          <MusicOffIcon className="h-[15px] w-[15px] opacity-80" />
        )}
        <span className="font-song text-[12px] tracking-[.12em]">{soundOn ? "音乐已开" : "背景音乐"}</span>
      </button>
    </section>
  );
}
