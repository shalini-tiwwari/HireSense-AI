
import React from "react";

function Logo() {
  return (
    <div className="brand-logo">
      <svg
        viewBox="0 0 64 64"
        className="brand-icon"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 24 L32 13 L52 24 L32 35 Z"
          fill="#b5c18a"
        />
        <path
          d="M12 24 V45 L32 57 V35 Z"
          fill="#59633a"
        />
        <path
          d="M52 24 V45 L32 57 V35 Z"
          fill="#3f4828"
        />
        <path
          d="M23 8 H39 L45 14 V32 H23 Z"
          fill="#ffffff"
          stroke="#b5c18a"
          strokeWidth="2"
          transform="rotate(-12 34 20)"
        />
        <path
          d="M29 17 H39 M28 22 H40"
          stroke="#59633a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32 5 L32 11 M29 8 L35 8"
          stroke="#b5c18a"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <span>HireSense-<strong>Ai</strong></span>
    </div>
  );
}

export default Logo;
