import React, { useState } from 'react';
import logoSrc from '../../assets/logo.png';

interface BrandLogoProps {
  className?: string;
  alt?: string;
  size?: number | string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-full h-full object-contain',
  alt = 'Bangladesh University Logo',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    // Elegant university crest fallback SVG if image fails to render
    return (
      <svg
        viewBox="0 0 100 100"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M50 5 L88 20 V50 C88 72 50 95 50 95 C50 95 12 72 12 50 V20 L50 5Z"
          fill="#fee2e2"
          stroke="#dc2626"
          strokeWidth="4"
        />
        <path
          d="M50 22 L72 32 L50 42 L28 32 L50 22Z"
          fill="#1e293b"
        />
        <path
          d="M40 37 V48 C40 52 60 52 60 48 V37"
          stroke="#1e293b"
          strokeWidth="3"
          fill="none"
        />
        <circle cx="50" cy="62" r="7" fill="#dc2626" />
        <text
          x="50"
          y="80"
          textAnchor="middle"
          fontSize="9"
          fontWeight="bold"
          fill="#991b1b"
          fontFamily="sans-serif"
        >
          BU 2001
        </text>
      </svg>
    );
  }

  return (
    <img
      src={logoSrc}
      alt={alt}
      className={className}
      onError={() => {
        // Fallback to public path if bundler path had any issue
        setHasError(true);
      }}
      loading="eager"
    />
  );
};

export default BrandLogo;
