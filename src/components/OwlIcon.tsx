interface OwlIconProps {
  size: number;
  animated?: boolean;
}

export function OwlIcon({ size, animated = false }: OwlIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <rect width="200" height="200" rx="44" fill="#1f2a44" />
      <path
        d="M40 38 L78 58 Q100 48 122 58 L160 38 L156 112 Q154 160 100 178 Q46 160 44 112 Z"
        fill="#c2a36b"
      />
      <g className={animated ? "eye l" : undefined}>
        <circle cx="74" cy="96" r="29" fill="#f7f1e3" />
        <g className={animated ? "pu" : undefined}>
          <circle cx="76" cy="97" r="13" fill="#1a1f30" />
          <circle cx="81" cy="92" r="4" fill="#fff" />
        </g>
      </g>
      <g className={animated ? "eye r" : undefined}>
        <circle cx="126" cy="96" r="29" fill="#f7f1e3" />
        <g className={animated ? "pu" : undefined}>
          <circle cx="124" cy="97" r="13" fill="#1a1f30" />
          <circle cx="129" cy="92" r="4" fill="#fff" />
        </g>
      </g>
      <path d="M100 112 L112 128 L100 146 L88 128 Z" fill="#7a2e3a" />
    </svg>
  );
}
