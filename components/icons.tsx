/**
 * 通用线性图标（1.6px 描边，随文字颜色走）
 * 只给登录卡、页首与按钮用，避免为几个小图标再引一套依赖。
 */

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12h14.5" />
      <path d="M13 6l6 6-6 6" />
    </Svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.7 20c.7-3.6 3.5-5.6 7.3-5.6s6.6 2 7.3 5.6" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="10.6" width="14" height="9.4" rx="2.2" />
      <path d="M8.2 10.6V8.2a3.8 3.8 0 0 1 7.6 0v2.4" />
      <path d="M12 14.7v2" />
    </Svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2.6 12S6.1 5.6 12 5.6 21.4 12 21.4 12 17.9 18.4 12 18.4 2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </Svg>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.2 9.2C3.1 10.5 2.6 12 2.6 12s3.5 6.4 9.4 6.4c1.7 0 3.2-.5 4.5-1.2" />
      <path d="M8.1 6.3c1.2-.5 2.5-.7 3.9-.7 5.9 0 9.4 6.4 9.4 6.4s-.9 1.7-2.5 3.2" />
      <path d="M9.9 9.9a2.9 2.9 0 0 0 4.1 4.1" />
      <path d="M4 4l16 16" />
    </Svg>
  );
}

/** 背景音乐：音符（开）/ 带斜线（关） */
export function MusicIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 18V6.5l10-2v11.5" />
      <circle cx="6.6" cy="18" r="2.4" />
      <circle cx="16.6" cy="16" r="2.4" />
    </Svg>
  );
}

export function MusicOffIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 18V6.5l10-2v11.5" />
      <circle cx="6.6" cy="18" r="2.4" />
      <circle cx="16.6" cy="16" r="2.4" />
      <path d="M3.8 3.8l16.4 16.4" />
    </Svg>
  );
}
