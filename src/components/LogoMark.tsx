export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="logo-mark"
    >
      <defs>
        <linearGradient id="logo-red" x1="4" y1="2" x2="36" y2="38">
          <stop offset="0%" stopColor="#b3243a" />
          <stop offset="100%" stopColor="#7c1226" />
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10" fill="url(#logo-red)" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      <path
        d="M10.5 26.5c0-7.6 4.2-12.2 9.5-12.2s9.5 4.6 9.5 12.2"
        stroke="#FDF7F2"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M14.4 26.5v-5.6M20 26.5V14.9M25.6 26.5v-6.8"
        stroke="#FDF7F2"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="20" cy="30" r="1.5" fill="#E7C98D" />
      <path
        d="M8.5 8.5h6"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
