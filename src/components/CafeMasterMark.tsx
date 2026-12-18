import React from 'react';

interface CafeMasterMarkProps {
  className?: string;
  accentColor?: string;
}

export const CafeMasterMark: React.FC<CafeMasterMarkProps> = ({
  className = 'h-7 w-7',
  accentColor = '#6c5ce7',
}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* C-shaped location pin */}
      <path
        d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
        fill={accentColor}
      />
      {/* Tilted coffee bean centered at (32, 29) */}
      <g transform="translate(32 29) rotate(-25)">
        <ellipse cx="0" cy="0" rx="5.6" ry="8.2" fill={accentColor} />
        <path
          d="M-0.4 -6.8C1.3 -3.2 -1.3 3.2 0.4 6.8"
          stroke="#0a0a0a"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
