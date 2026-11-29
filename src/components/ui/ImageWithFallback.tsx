'use client';

import React, { useState } from 'react';
import { Compass } from 'lucide-react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  fallbackTitle?: string;
}

const ImageWithFallbackInner: React.FC<ImageWithFallbackProps> = ({
  src,
  alt = 'Cover Image',
  className = '',
  fallbackTitle,
  fallbackSrc,
  ...props
}) => {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedFallbackSrc, setFailedFallbackSrc] = useState(false);

  const activeSrc = !failedPrimary && src ? src : !failedFallbackSrc ? fallbackSrc : undefined;

  if (!activeSrc) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#0B1C36] via-[#173B70] to-[#0A7D8C] flex flex-col items-center justify-center p-5 relative overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:18px_18px] opacity-20" />
        <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 text-sky-200 flex items-center justify-center mb-2.5 shadow-inner backdrop-blur-xs">
          <Compass className="w-5 h-5 text-sky-200" />
        </div>
        <span className="text-xs font-bold text-white tracking-tight text-center max-w-[90%] z-10 leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (!failedPrimary && src) {
          setFailedPrimary(true);
        } else {
          setFailedFallbackSrc(true);
        }
      }}
      {...props}
    />
  );
};

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = (props) => {
  const key = `${String(props.src ?? '')}|${String(props.fallbackSrc ?? '')}`;
  return <ImageWithFallbackInner key={key} {...props} />;
};
