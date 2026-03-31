export function FoxHammockAnimation({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 500 380"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Fox relaxing in a hammock, tapping on a phone"
    >
      <defs>
        <style>{`
          @keyframes foxTap {
            0%, 50%, 100% { transform: translateY(0px); }
            70%            { transform: translateY(11px); }
            82%            { transform: translateY(8px); }
          }
          @keyframes foxRipple {
            0%, 50%, 100% { r: 3; opacity: 0; }
            72%, 76%      { r: 13; opacity: 0.55; }
            90%           { r: 22; opacity: 0; }
          }
          @keyframes foxHammockSwing {
            0%, 100% { transform: rotate(-2.5deg); }
            50%       { transform: rotate(2.5deg); }
          }
          .fox-tap-group {
            transform-box: fill-box;
            transform-origin: center top;
            animation: foxTap 2.2s ease-in-out infinite;
          }
          .fox-ripple {
            animation: foxRipple 2.2s ease-in-out infinite;
          }
          .fox-sway {
            transform-box: fill-box;
            transform-origin: 250px 200px;
            animation: foxHammockSwing 3.8s ease-in-out infinite;
          }
        `}</style>
      </defs>

      {/* Poles */}
      <rect x="28" y="0" width="18" height="380" rx="9" fill="#5A7280" />
      <rect x="454" y="0" width="18" height="380" rx="9" fill="#5A7280" />

      <g className="fox-sway">
        {/* Hammock back fabric */}
        <path
          d="M 46,200 Q 250,362 454,200 L 454,242 Q 250,404 46,242 Z"
          fill="#C2C2C2"
        />

        {/* Tail — left, bushy */}
        <ellipse cx="116" cy="246" rx="50" ry="30" transform="rotate(-28,116,246)" fill="#E8621C" />
        <ellipse cx="96"  cy="234" rx="28" ry="17" transform="rotate(-43,96,234)"  fill="#E8621C" />
        {/* Tail tip */}
        <ellipse cx="76"  cy="221" rx="19" ry="12" transform="rotate(-49,76,221)"  fill="#EDE8E2" />

        {/* Body */}
        <ellipse cx="240" cy="256" rx="126" ry="52" fill="#E8621C" />
        {/* White belly */}
        <ellipse cx="240" cy="260" rx="77" ry="37"  fill="#F4F1EC" />

        {/* Hind paws */}
        <ellipse cx="152" cy="275" rx="24" ry="14" transform="rotate(-22,152,275)" fill="#1C1C1C" />
        <ellipse cx="170" cy="286" rx="20" ry="12" transform="rotate(6,170,286)"   fill="#1C1C1C" />

        {/* Head */}
        <ellipse cx="358" cy="220" rx="50" ry="46" fill="#E8621C" />
        {/* Snout patch */}
        <ellipse cx="360" cy="234" rx="30" ry="24" fill="#F4F1EC" />

        {/* Ears */}
        <polygon points="318,182 336,138 356,179" fill="#E8621C" />
        <polygon points="323,181 337,154 350,179" fill="#C04810" />
        <polygon points="360,177 378,133 395,174" fill="#E8621C" />
        <polygon points="364,176 379,151 391,174" fill="#C04810" />

        {/* Eyes */}
        <ellipse cx="344" cy="218" rx="6.5" ry="5.5" fill="#271505" />
        <ellipse cx="372" cy="218" rx="6.5" ry="5.5" fill="#271505" />
        <circle  cx="346" cy="216" r="1.8"            fill="white"  />
        <circle  cx="374" cy="216" r="1.8"            fill="white"  />

        {/* Nose */}
        <ellipse cx="360" cy="232" rx="5" ry="3.5" fill="#1A100A" />
        {/* Smile */}
        <path d="M 353,238 Q 360,244 367,238" fill="none" stroke="#1A100A" strokeWidth="1.8" strokeLinecap="round" />

        {/* Static arm from body up to phone */}
        <path d="M 316,247 C 320,232 324,215 328,204" fill="none" stroke="#E8621C" strokeWidth="13" strokeLinecap="round" />

        {/* Phone body */}
        <rect x="308" y="150" width="52" height="84" rx="7" fill="#252530" />
        {/* Screen */}
        <rect x="313" y="156" width="42" height="72" rx="4" fill="#4A88DC" />

        {/* Screen content lines */}
        <rect x="317" y="163" width="34" height="5"   rx="2.5" fill="#8ABCF5" opacity="0.9" />
        <rect x="317" y="173" width="26" height="3.5" rx="1.8" fill="#8ABCF5" opacity="0.65" />
        <rect x="317" y="181" width="30" height="3.5" rx="1.8" fill="#8ABCF5" opacity="0.65" />
        <rect x="317" y="189" width="20" height="3.5" rx="1.8" fill="#8ABCF5" opacity="0.55" />
        <rect x="317" y="197" width="28" height="3.5" rx="1.8" fill="#8ABCF5" opacity="0.45" />
        <rect x="317" y="205" width="22" height="3.5" rx="1.8" fill="#8ABCF5" opacity="0.45" />

        {/* Tap ripple on screen (synced with finger) */}
        <circle cx="334" cy="188" r="3" fill="white" className="fox-ripple" opacity="0" />

        {/* Tapping paw — animated */}
        <g className="fox-tap-group">
          <ellipse cx="334" cy="218" rx="15" ry="10" fill="#1C1C1C" />
          <ellipse cx="334" cy="210" rx="9"  ry="7"  fill="#1C1C1C" />
        </g>

        {/* Resting front paw */}
        <ellipse cx="278" cy="275" rx="19" ry="12" fill="#1C1C1C" />

        {/* Hammock front rim */}
        <path d="M 46,200 Q 250,216 454,200" fill="none" stroke="#D5D5D5" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
