export function WaveDivider({
  fill = "#F3ECE1",
  flip = false,
  className = "",
}: {
  fill?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-none ${
        flip ? "rotate-180" : ""
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-12 w-full md:h-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0,48 C240,96 480,0 720,48 C960,96 1200,12 1440,54 L1440,96 L0,96 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
