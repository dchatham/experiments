import React from 'react';
import { Slider as AriaSlider, SliderTrack, SliderThumb, SliderOutput, type SliderProps as AriaSliderProps } from 'react-aria-components';
import { cn } from '@/utils/cn';

export interface SliderProps extends Omit<AriaSliderProps<number | number[]>, 'children'> {
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number | number[]) => string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

const sliderSizes = {
  sm: {
    track: 'h-1',
    thumb: 'w-3 h-3',
    label: 'text-xs',
  },
  md: {
    track: 'h-1.5',
    thumb: 'w-4 h-4',
    label: 'text-sm',
  },
  lg: {
    track: 'h-2',
    thumb: 'w-5 h-5',
    label: 'text-base',
  },
};

const sliderVariants = {
  default: {
    track: 'bg-gray-200',
    fill: 'bg-gray-600',
    thumb: 'bg-white border-2 border-gray-600',
  },
  primary: {
    track: 'bg-primary-200',
    fill: 'bg-primary-600',
    thumb: 'bg-white border-2 border-primary-600',
  },
  success: {
    track: 'bg-success-200',
    fill: 'bg-success-600',
    thumb: 'bg-white border-2 border-success-600',
  },
  warning: {
    track: 'bg-warning-200',
    fill: 'bg-warning-600',
    thumb: 'bg-white border-2 border-warning-600',
  },
  error: {
    track: 'bg-error-200',
    fill: 'bg-error-600',
    thumb: 'bg-white border-2 border-error-600',
  },
};

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ label, showValue = true, formatValue, size = 'md', variant = 'primary', className, ...props }, ref) => {
    const sizeStyles = sliderSizes[size];
    const variantStyles = sliderVariants[variant];

    return (
      <AriaSlider {...props} className={cn('w-full', className)} ref={ref}>
        {() => (
          <>
            {(label || showValue) && (
              <div className="flex items-center justify-between mb-2">
                {label && (
                  <label className={cn('font-medium text-gray-700', sizeStyles.label)}>
                    {label}
                  </label>
                )}
                {showValue && (
                  <SliderOutput className={cn('font-medium text-gray-900', sizeStyles.label)}>
                    {({ state }) => {
                      const value = state.values;
                      return formatValue ? formatValue(value.length === 1 ? value[0] : value) : value.join(' – ');
                    }}
                  </SliderOutput>
                )}
              </div>
            )}
            <SliderTrack className={cn('relative w-full rounded-full', sizeStyles.track, variantStyles.track)}>
              {({ state }) => (
                <>
                  {/* Fill */}
                  <div
                    className={cn('absolute rounded-full', sizeStyles.track, variantStyles.fill)}
                    style={{
                      left: `${state.getThumbPercent(0) * 100}%`,
                      width: state.values.length > 1
                        ? `${(state.getThumbPercent(1) - state.getThumbPercent(0)) * 100}%`
                        : `${state.getThumbPercent(0) * 100}%`,
                    }}
                  />
                  {/* Thumbs */}
                  {state.values.map((_, i) => (
                    <SliderThumb
                      key={i}
                      index={i}
                      className={cn(
                        'rounded-full shadow-md cursor-pointer transition-transform',
                        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
                        'hover:scale-110 dragging:scale-110',
                        sizeStyles.thumb,
                        variantStyles.thumb
                      )}
                    />
                  ))}
                </>
              )}
            </SliderTrack>
          </>
        )}
      </AriaSlider>
    );
  }
);

Slider.displayName = 'Slider';
