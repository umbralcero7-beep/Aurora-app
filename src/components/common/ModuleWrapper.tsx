import React from 'react';
import { ModuleType } from '../../types';
import { AURORA_COLORS, AURORA_THEME_CLASSES } from '../../styles/theme';

export interface ModuleStatItem {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ElementType;
  highlight?: boolean;
}

export interface ModuleWrapperProps {
  moduleId?: ModuleType | string;
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  badgeText?: string;
  badgeVariant?: 'teal' | 'terracotta' | 'deepsea' | 'neutral';
  actions?: React.ReactNode;
  filters?: React.ReactNode;
  stats?: ModuleStatItem[];
  children: React.ReactNode;
  fullHeight?: boolean;
  noPadding?: boolean;
  className?: string;
  footer?: React.ReactNode;
}

export const ModuleWrapper: React.FC<ModuleWrapperProps> = ({
  moduleId,
  title,
  subtitle,
  icon: Icon,
  badgeText,
  badgeVariant = 'teal',
  actions,
  filters,
  stats,
  children,
  fullHeight = true,
  noPadding = false,
  className = '',
  footer
}) => {
  const getBadgeClass = () => {
    switch (badgeVariant) {
      case 'terracotta':
        return AURORA_THEME_CLASSES.badgeTerracotta;
      case 'deepsea':
        return AURORA_THEME_CLASSES.badgeDeepSea;
      case 'neutral':
        return AURORA_THEME_CLASSES.badgeLimestone;
      case 'teal':
      default:
        return AURORA_THEME_CLASSES.badgeTeal;
    }
  };

  return (
    <div
      id={moduleId ? `module-container-${moduleId}` : undefined}
      className={`flex-1 flex flex-col ${
        fullHeight ? 'h-full max-h-full overflow-hidden' : 'min-h-full'
      } bg-[#EBE6D8] text-[#0E4D82] font-sans antialiased ${className}`}
    >
      {/* Module Structured Header - Surface Primary Deep Sea (#0E4D82) */}
      <header className="px-4 md:px-6 py-3.5 bg-[#0E4D82] text-white border-b border-[#5D8AA8]/30 shadow-sm shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3 z-10">
        {/* Title & Brand Icon */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#5D8AA8]/25 border border-[#5D8AA8]/40 flex items-center justify-center text-[#EBE6D8] shrink-0 shadow-inner">
            <Icon className="w-5 h-5 text-[#EBE6D8]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base md:text-lg font-black text-white tracking-tight truncate">
                {title}
              </h1>
              {badgeText && (
                <span className={`text-[10px] font-bold uppercase tracking-wider ${getBadgeClass()}`}>
                  {badgeText}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-[#EBE6D8]/80 truncate font-normal">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons Slot (Terracotta #D9784D & Adriatic Teal #5D8AA8) */}
        {actions && (
          <div className="flex items-center gap-2 flex-wrap self-end md:self-center shrink-0">
            {actions}
          </div>
        )}
      </header>

      {/* Optional Stats Overview Bar - White Cards on Limestone with Adriatic Teal Borders */}
      {stats && stats.length > 0 && (
        <div className="px-4 md:px-6 py-3 bg-[#EBE6D8] border-b border-[#5D8AA8]/25 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {stats.map((stat, idx) => {
              const StatIcon = stat.icon;
              return (
                <div
                  key={idx}
                  className={`p-3 bg-white rounded-2xl border transition-all ${
                    stat.highlight
                      ? 'border-[#D9784D] shadow-sm ring-1 ring-[#D9784D]/30'
                      : 'border-[#5D8AA8]/35 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#0E4D82]/70 font-semibold mb-1">
                    <span className="truncate">{stat.label}</span>
                    {StatIcon && <StatIcon className="w-3.5 h-3.5 text-[#5D8AA8]" />}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-lg font-black tracking-tight ${
                        stat.highlight ? 'text-[#D9784D]' : 'text-[#0E4D82]'
                      }`}
                    >
                      {stat.value}
                    </span>
                    {stat.subValue && (
                      <span className="text-[10px] text-slate-500 font-medium truncate">
                        {stat.subValue}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Filter Bar - Limestone Canvas with White/Adriatic Teal Controls */}
      {filters && (
        <div className="px-4 md:px-6 py-2.5 bg-[#EBE6D8] border-b border-[#5D8AA8]/20 shrink-0">
          {filters}
        </div>
      )}

      {/* Main Workspace Canvas - Limestone (#EBE6D8) */}
      <main
        className={`flex-1 overflow-y-auto custom-scrollbar bg-[#EBE6D8] ${
          noPadding ? 'p-0' : 'p-4 md:p-6'
        }`}
      >
        {children}
      </main>

      {/* Optional Module Footer */}
      {footer && (
        <footer className="px-4 md:px-6 py-2.5 bg-white border-t border-[#5D8AA8]/30 shrink-0 text-xs text-[#0E4D82]/80">
          {footer}
        </footer>
      )}
    </div>
  );
};
