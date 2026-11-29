interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export default function BrandLogo({
  variant = 'light',
  className = 'h-8 w-auto',
}: BrandLogoProps) {
  const isDark = variant === 'dark';
  const primaryStrokeAndText = isDark ? '#FBF9F4' : '#081E1A';
  const vermilionAccent = isDark ? '#D9482E' : '#CC3B23';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 380 56"
      width="380"
      height="56"
      role="img"
      aria-label="thedomain.pro"
      className={className}
    >
      <title>thedomain.pro</title>
      <g>
        <path
          d="M 19 8 H 6 V 48 H 19"
          fill="none"
          stroke={primaryStrokeAndText}
          strokeWidth="4.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <circle cx="26" cy="28" r="5.5" fill={vermilionAccent} />
        <path
          d="M 33 8 H 46 V 48 H 33"
          fill="none"
          stroke={primaryStrokeAndText}
          strokeWidth="4.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </g>

      <text
        x="62"
        y="38.5"
        fontFamily="var(--font-inter), 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="33"
        fontWeight="600"
        letterSpacing="-0.03em"
        fill={primaryStrokeAndText}
      >
        the
        <tspan fill={vermilionAccent}>
          domain.
          <tspan
            fontFamily="var(--font-playfair), var(--font-newsreader), 'Playfair Display', Georgia, 'Times New Roman', serif"
            fontStyle="italic"
            fontWeight="500"
            letterSpacing="-0.01em"
          >
            pro
          </tspan>
        </tspan>
      </text>
    </svg>
  );
}
