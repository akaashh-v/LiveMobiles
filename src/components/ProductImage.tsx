import React, { useState } from 'react';
import { Smartphone as PhoneIcon } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  brand?: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  brand,
  className = 'w-full h-full object-contain',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 rounded-xl select-none">
        <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-2 text-indigo-600">
          <PhoneIcon className="w-6 h-6" />
        </div>
        {brand && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            {brand}
          </span>
        )}
        <span className="text-xs font-medium text-slate-600 text-center line-clamp-2 mt-0.5">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
