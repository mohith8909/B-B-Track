import { useEffect, useRef, useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import { Globe, ShieldAlert, Sparkles } from 'lucide-react';

export default function Interactive3DOrb({ className }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { isDarkMode } = useUIStore();
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0.5, y: 0.5 });
  const mouseRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;
    let particles = [];
    const particleCount = 180;
    const radius = 95;

    // Initialize 3D particles on a sphere surface (Fibonacci Sphere algorithm)
    const initParticles = () => {
      particles = [];
      const phi = Math.PI * (3 - Math.sqrt(5)); // Golden ratio angle

      for (let i = 0; i < particleCount; i++) {
        const y = 1 - (i / (particleCount - 1)) * 2; // y goes from 1 to -1
        const radiusAtY = Math.sqrt(1 - y * y); // radius at y

        const theta = phi * i; // Golden angle increment

        const x = Math.cos(theta) * radiusAtY;
        const z = Math.sin(theta) * radiusAtY;

        // Introduce subtle coordinate offsets or grouping to look more premium
        particles.push({
          x: x * radius,
          y: y * radius,
          z: z * radius,
          baseColor: i % 5 === 0 ? '#818cf8' : i % 3 === 0 ? '#a78bfa' : '#38bdf8',
          size: Math.random() * 1.5 + 1,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          pulseOffset: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      const container = containerRef.current;
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    // Project coordinates from 3D with perspective
    const project = (x, y, z, rx, ry) => {
      // Rotate around X-axis
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      let y1 = y * cosX - z * sinX;
      let z1 = y * sinX + z * cosX;

      // Rotate around Y-axis
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      let x2 = x * cosY - z1 * sinY;
      let z2 = x * sinY + z1 * cosY;

      // Perspective projection
      const fov = 350;
      const cameraDistance = 320;
      const scale = fov / (cameraDistance + z2);
      const projX = width / 2 + x2 * scale;
      const projY = height / 2 + y1 * scale;

      return { x: projX, y: projY, depth: z2, scale };
    };

    let autoRotX = 0.0015;
    let autoRotY = 0.003;

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Auto rotation when not dragging
      if (!isDragging) {
        rotationRef.current.x += autoRotX;
        rotationRef.current.y += autoRotY;
      }

      const { x: rx, y: ry } = rotationRef.current;

      // Depth sort particles so we draw back elements before front elements (painter's algorithm!)
      const projected = particles.map((p, index) => {
        const pulse = Math.sin(time * p.pulseSpeed + p.pulseOffset) * 0.35 + 0.65;
        const coords = project(p.x, p.y, p.z, rx, ry);
        return {
          ...coords,
          color: p.baseColor,
          size: p.size * (coords.scale * 0.8) * pulse,
          index
        };
      });

      projected.sort((a, b) => b.depth - a.depth);

      // Draw connections for particles that are close in 3D space to form a luxurious digital constellation map
      ctx.lineWidth = 0.45;
      for (let i = 0; i < projected.length; i++) {
        const p1 = projected[i];
        if (p1.depth < 0) continue; // Skip if on the back hemisphere to avoid cluttered wireframes

        let connections = 0;
        for (let j = i + 1; j < projected.length && connections < 2; j++) {
          const p2 = projected[j];
          if (p2.depth < 0) continue;

          // Calculate 2D distance for render density check or 3D distance
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist2D = Math.sqrt(dx * dx + dy * dy);

          if (dist2D < 42) {
            const alpha = Math.max(0, (1 - dist2D / 42) * 0.18 * (p1.scale));
            ctx.strokeStyle = isDarkMode ? `rgba(129, 140, 248, ${alpha})` : `rgba(79, 70, 229, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            connections++;
          }
        }
      }

      // Render individual particle nodes
      projected.forEach((p) => {
        // Compute glow index
        const alpha = Math.max(0.12, (1.2 - (p.depth + radius) / (2 * radius)) * 0.75);
        ctx.fillStyle = p.color;
        
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Extra outer visual micro-glow for highlighted nodes
        if (p.index % 12 === 0) {
          ctx.strokeStyle = isDarkMode ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.4)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.globalAlpha = 1.0;

      // Draw subtle orbital rings
      ctx.strokeStyle = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, radius * 1.3, radius * 0.4, -0.3, 0, Math.PI * 2);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    initParticles();
    resize();
    render(0);

    const observer = new ResizeObserver(() => resize());
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, [isDragging, isDarkMode]);

  // Handle manual interaction rotation drag
  const handleMouseDown = (e) => {
    setIsDragging(true);
    mouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - mouseRef.current.x;
    const dy = e.clientY - mouseRef.current.y;
    rotationRef.current.y += dx * 0.0075;
    rotationRef.current.x += dy * 0.0075;
    mouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div 
      className={cn(
        "group h-full relative flex flex-col justify-between overflow-hidden",
        className
      )}
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* 3D Canvas element */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 cursor-grab active:cursor-grabbing pointer-events-auto"
      />

      {/* Luxury Minimal overlays to anchor design */}
      <div className="relative z-10 pointer-events-none flex flex-col justify-between h-full p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className={cn("text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded border flex items-center gap-1.5 backdrop-blur-md w-fit", 
              isDarkMode ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/15" : "bg-indigo-50 text-indigo-700 border-indigo-100")}>
              <Sparkles size={8} className="animate-spin-slow" />
              Interactive 3D Pulse
            </span>
            <h4 className={cn("text-lg font-black tracking-tight font-display mt-2", isDarkMode ? "text-white" : "text-slate-900")}>
              TRAFFICKING DYNAMICS
            </h4>
          </div>
          <div className={cn("p-2 rounded-lg border backdrop-blur-md", isDarkMode ? "bg-white/5 border-white/5 text-indigo-400" : "bg-slate-100/80 border-slate-200/50 text-indigo-600")}>
            <Globe className="animate-pulse" size={14} />
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-app-muted font-bold tracking-wider uppercase">System Sync Topology</p>
            <p className={cn("text-xs font-semibold tabular-nums", isDarkMode ? "text-slate-200" : "text-slate-700")}>
              180 ACTIVE REGULATORY NODES
            </p>
          </div>
          <span className="text-[9px] font-mono text-app-muted/60 bg-current/5 px-2 py-0.5 rounded backdrop-blur-sm tracking-widest leading-none">
            PERSPECTIVE PROJ_3D
          </span>
        </div>
      </div>
    </div>
  );
}
