import type { SVGProps } from "react";

const paths = {
  home: <path d="M3.5 9 10 3.5 16.5 9v7.5h-4.75V12h-3.5v4.5H3.5z" />,
  people: <path d="M7.5 9.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM2.5 16c.3-2.7 2.3-4 5-4s4.7 1.3 5 4M13 4.3a2.5 2.5 0 0 1 0 4.9M14.7 12.2c1.7.5 2.6 1.8 2.8 3.8" />,
  gift: <path d="M10 16.5S3.5 12.7 3.5 8.2A3.45 3.45 0 0 1 10 6.6a3.45 3.45 0 0 1 6.5 1.6c0 4.5-6.5 8.3-6.5 8.3Z" />,
  board: <path d="M3.5 4h3.5v12H3.5zM8.25 4h3.5v8h-3.5zM13 4h3.5v5H13z" />,
  signup: <path d="M8 9.5A2.75 2.75 0 1 0 8 4a2.75 2.75 0 0 0 0 5.5ZM3 16c.3-2.7 2.3-4 5-4s4.7 1.3 5 4M15 5.5v5M12.5 8h5" />,
  sign: <path d="M3 4h14v7.5H3zM6 11.5v5M14 11.5v5M6.25 7.75h7.5" />,
  account: <path d="M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 16.5c.5-3 2.7-4.5 6-4.5s5.5 1.5 6 4.5" />,
  search: <path d="M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM13 13l3.5 3.5" />,
  plus: <path d="M10 4v12M4 10h12" />,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="1.25em"
      height="1.25em"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
