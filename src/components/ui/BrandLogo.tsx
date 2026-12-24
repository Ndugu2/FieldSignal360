import React from 'react'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  stacked?: boolean
  className?: string
}

export function BrandLogo({
  variant = 'dark',
  size = 'md',
  stacked = false,
  className,
}: BrandLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  }

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center select-none',
        stacked ? 'flex-col gap-2 text-center' : 'gap-2.5',
        className
      )}
    >
      <svg
        viewBox="0 0 40 40"
        width={size === 'sm' ? 28 : size === 'lg' ? 48 : 36}
        height={size === 'sm' ? 28 : size === 'lg' ? 48 : 36}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes[size], 'shrink-0')}
        aria-hidden="true"
      >
        {/* Left leaf */}
        <path
          d="M20 33C20 33 6 29 5 15C13 14 20 20 20 33Z"
          fill={variant === 'light' ? '#34D399' : '#16A34A'}
        />
        {/* Right leaf */}
        <path
          d="M20 33C20 33 34 29 35 15C27 14 20 20 20 33Z"
          fill={variant === 'light' ? '#86EFAC' : '#0E7A3D'}
        />
        {/* Center signal sprout */}
        <path
          d="M20 33V12"
          stroke={variant === 'light' ? '#FFFFFF' : '#063B22'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M14.5 9.5C17.5 6.8 22.5 6.8 25.5 9.5"
          stroke={variant === 'light' ? '#BBF7D0' : '#22C55E'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M11 6C16 1.8 24 1.8 29 6"
          stroke={variant === 'light' ? '#86EFAC' : '#16A34A'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
      </svg>
      <span
        className={cn(
          'font-extrabold tracking-tight leading-none',
          textSizes[size],
          variant === 'light' ? 'text-white' : 'text-[#063B22]'
        )}
      >
        FieldSignal{' '}
        <span
          className={cn(
            'font-semibold',
            variant === 'light' ? 'text-emerald-300' : 'text-[#118A44]'
          )}
        >
          360
        </span>
      </span>
    </div>
  )
}
