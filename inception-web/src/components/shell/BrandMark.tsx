import type { SVGProps } from 'react';

/**
 * Custom geometric Inception aperture emblem sized 1:1 with the reference 21x21px navbar mark.
 * Uses four balanced architectural facets arranged around a focused study core.
 */
export function BrandMark({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      role="img"
      aria-label="Inception"
      className={className}
      {...props}
    >
      {/* Top-left prism quadrant */}
      <path d="M3 3h7.5v7.5H7.2A4.2 4.2 0 0 1 3 6.3V3Z" />
      {/* Top-right rounded tile */}
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.4" />
      {/* Bottom-left rounded tile */}
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.4" />
      {/* Bottom-right diamond/drop core */}
      <path d="M17.25 13.2 21 17.25 17.25 21 13.5 17.25l3.75-4.05Z" />
    </svg>
  );
}
