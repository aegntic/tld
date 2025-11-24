import React from 'react';

interface IsoCardProps {
  title: string;
  value?: string;
  subtitle?: string;
  status?: 'active' | 'idle' | 'alert';
  children?: React.ReactNode;
  className?: string;
}

const IsoCard: React.FC<IsoCardProps> = ({ title, value, subtitle, status = 'idle', children, className = '' }) => {
  const statusColors = {
    active: 'border-cyan-data shadow-[0_0_30px_rgba(0,240,255,0.15)]',
    idle: 'border-silver-structure/20',
    alert: 'border-magenta-alert shadow-[0_0_30px_rgba(255,0,255,0.15)]',
  };

  const statusText = {
    active: 'text-cyan-data',
    idle: 'text-silver-structure',
    alert: 'text-magenta-alert',
  };

  return (
    <div className={`relative group transform hover:-translate-y-2 transition-all duration-500 ${className}`}>
      {/* 3D Sides (Pseudo-3D effect) */}
      <div className="absolute inset-0 bg-panel-surface border border-deep-grid transform skew-y-6 translate-x-2 translate-y-2 opacity-50" />
      <div className="absolute inset-0 bg-void-black border border-deep-grid transform -skew-x-6 -translate-x-2 -translate-y-2 opacity-50" />

      {/* Main Face */}
      <div
        className={`relative bg-panel-surface border p-6 backdrop-blur-sm
        ${statusColors[status]} transition-all duration-300 h-full flex flex-col justify-between`}
      >
        <div className="flex justify-between items-start mb-4">
          <h3 className={`font-mono text-xs uppercase tracking-widest ${statusText[status]}`}>
            {title}
          </h3>
          {status === 'active' && (
            <span className="w-2 h-2 bg-cyan-data rounded-full animate-pulse shadow-[0_0_10px_#00F0FF]" />
          )}
        </div>

        {value && (
          <div className="text-3xl font-bold text-text-primary font-heading tracking-tight mb-1">
            {value}
          </div>
        )}
        
        {subtitle && (
          <div className="text-xs text-text-secondary font-mono">
            {subtitle}
          </div>
        )}

        {children}
      </div>
    </div>
  );
};

export default IsoCard;
