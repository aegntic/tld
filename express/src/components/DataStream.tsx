import React from 'react';

interface DataStreamProps {
  active?: boolean;
  className?: string;
  direction?: 'horizontal' | 'vertical';
}

const DataStream: React.FC<DataStreamProps> = ({ active = true, className = '', direction = 'horizontal' }) => {
  return (
    <div className={`relative overflow-hidden ${className} ${direction === 'horizontal' ? 'h-[1px] w-full' : 'w-[1px] h-full'}`}>
      {/* Base Line */}
      <div className={`absolute inset-0 bg-silver-structure/10`} />
      
      {/* Active Stream */}
      {active && (
        <div 
          className={`absolute bg-gradient-to-r from-transparent via-cyan-data to-transparent
          ${direction === 'horizontal' 
            ? 'h-full w-1/2 animate-stream-horizontal top-0' 
            : 'w-full h-1/2 animate-stream-vertical left-0'
          }`}
        />
      )}
    </div>
  );
};

export default DataStream;
