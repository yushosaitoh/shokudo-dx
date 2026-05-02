/**
 * 食堂DX - Brand Logo Component
 * Design: Corporate Brutalism × Japanese Precision
 * ブランドロゴ（テキストベース、顔出しなし）
 */

import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'default' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: { icon: 'w-7 h-7 text-xs', title: 'text-lg', tagline: 'text-[10px]' },
  md: { icon: 'w-9 h-9 text-sm', title: 'text-xl', tagline: 'text-xs' },
  lg: { icon: 'w-12 h-12 text-base', title: 'text-2xl', tagline: 'text-sm' },
  xl: { icon: 'w-16 h-16 text-xl', title: 'text-4xl', tagline: 'text-base' },
};

export function BrandLogo({
  variant = 'default',
  size = 'md',
  showTagline = false,
  className,
}: BrandLogoProps) {
  const sizes = sizeClasses[size];

  const iconBg = variant === 'white' ? 'bg-white/20' : 'bg-[#1e3a8a]';
  const iconText = variant === 'white' ? 'text-white' : 'text-white';
  const titleColor =
    variant === 'white'
      ? 'text-white'
      : variant === 'dark'
      ? 'text-[#1e3a8a]'
      : 'text-[#1e3a8a]';
  const taglineColor =
    variant === 'white' ? 'text-white/70' : 'text-gray-500';

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {/* Icon mark */}
      <div
        className={cn(
          'rounded-lg flex items-center justify-center font-black shrink-0',
          sizes.icon,
          iconBg
        )}
        style={{
          background:
            variant === 'white'
              ? 'rgba(255,255,255,0.2)'
              : 'linear-gradient(135deg, #1e3a8a 0%, #2d5be3 100%)',
        }}
      >
        <span className={cn('font-black', iconText, sizes.icon.includes('w-7') ? 'text-[10px]' : sizes.icon.includes('w-9') ? 'text-xs' : sizes.icon.includes('w-12') ? 'text-sm' : 'text-lg')}>
          食
        </span>
      </div>

      {/* Text */}
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-black tracking-tight leading-none',
            sizes.title,
            titleColor
          )}
        >
          食堂
          <span className="text-[#f97316]">DX</span>
        </span>
        {showTagline && (
          <span className={cn('mt-0.5 font-medium', sizes.tagline, taglineColor)}>
            AI経理自動化サービス
          </span>
        )}
      </div>
    </div>
  );
}
