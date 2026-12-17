interface WaveDividerProps {
  topColor: string;
  bottomColor: string;
}

export function WaveDivider({ topColor, bottomColor }: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden leading-none"
      style={{ backgroundColor: bottomColor }}
    >
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="block h-7 w-full sm:h-10"
      >
        <path
          d="M0,0 L1440,0 L1440,20 C1400,44 1360,44 1320,20 C1280,-4 1240,-4 1200,20 C1160,44 1120,44 1080,20 C1040,-4 1000,-4 960,20 C920,44 880,44 840,20 C800,-4 760,-4 720,20 C680,44 640,44 600,20 C560,-4 520,-4 480,20 C440,44 400,44 360,20 C320,-4 280,-4 240,20 C200,44 160,44 120,20 C80,-4 40,-4 0,20 Z"
          fill={topColor}
        />
      </svg>
    </div>
  );
}
