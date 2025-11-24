'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const suffixes = ['EXPRESS', 'BUILDERS', 'CAPITAL'];

const AnimatedLogo: React.FC<{ className?: string }> = ({ className = '' }) => {
  const textRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    if (!textRef.current) return;

    const animate = () => {
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.5,
      });

      suffixes.forEach((word, i) => {
        tl.to(textRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.3,
          ease: 'power2.in',
        })
        .call(() => {
          if (textRef.current) {
            textRef.current.textContent = word;
          }
        })
        .to(textRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
        .to({}, { duration: 2 }); // Hold for 2 seconds
      });

      return tl;
    };

    const timeline = animate();

    return () => {
      timeline.kill();
    };
  }, []);

  return (
    <div className={`flex items-baseline ${className}`}>
      <span className="text-white font-heading font-bold">TLD.</span>
      <span
        ref={textRef}
        className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] to-[#0099CC] font-heading font-bold"
      >
        EXPRESS
      </span>
    </div>
  );
};

export default AnimatedLogo;
