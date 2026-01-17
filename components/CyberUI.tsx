import React, { useEffect, useState, useRef, useCallback } from 'react';
import { THEME_COLORS } from '../constants';
import { ThemeMode, UserRole } from '../types';
import { Lock, ShieldAlert, ShieldCheck, Shield, User, X } from 'lucide-react';

interface CyberProps {
  children?: React.ReactNode;
  className?: string;
  themeMode: ThemeMode;
  onClick?: () => void;
}

export const CyberCard: React.FC<CyberProps & { title?: string; noPadding?: boolean; locked?: boolean; lockedMessage?: string }> = ({ 
    children, className = '', themeMode, title, noPadding = false, locked = false, lockedMessage = "ACCESS RESTRICTED"
}) => {
  const colors = THEME_COLORS[themeMode];
  return (
    <div className={`relative glass-panel ${noPadding ? '' : 'p-6'} ${className} overflow-hidden group flex flex-col`}>
      {/* Corner Accents */}
      <div className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 ${colors.border}`} />
      <div className={`absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 ${colors.border}`} />
      <div className={`absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 ${colors.border}`} />
      <div className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 ${colors.border}`} />
      
      {title && (
        <div className={`mb-4 px-6 pt-6 flex justify-between items-center`}>
            <h3 className={`font-sans font-bold text-lg tracking-wider flex items-center gap-2 ${colors.text} uppercase`}>
            <span className="w-1 h-4 bg-current inline-block mr-2 shadow-[0_0_8px_currentColor]"></span>
            {title}
            </h3>
            {!locked && (
                <div className="flex gap-1">
                    <div className={`w-1 h-1 rounded-full ${colors.bg.replace('/30','')} animate-pulse`}></div>
                    <div className={`w-1 h-1 rounded-full ${colors.bg.replace('/30','')} animate-pulse delay-75`}></div>
                    <div className={`w-1 h-1 rounded-full ${colors.bg.replace('/30','')} animate-pulse delay-150`}></div>
                </div>
            )}
        </div>
      )}
      
      <div className={`relative z-10 flex-1 ${noPadding ? '' : ''} ${locked ? 'blur-sm select-none pointer-events-none opacity-50' : ''}`}>
        {children}
      </div>
      
      {/* Locked Overlay */}
      {locked && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] border-2 border-red-500/20 m-1">
              <Lock className="w-12 h-12 text-red-500 mb-2 animate-pulse" />
              <span className="text-red-500 font-bold font-mono tracking-widest uppercase">{lockedMessage}</span>
              <span className="text-xs text-red-400 font-mono mt-1">ELEVATED PRIVILEGES REQUIRED</span>
          </div>
      )}

      {/* Background Grid Scan effect on hover */}
      {!locked && <div className={`absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0)_1px,transparent_1px)] bg-[size:20px_20px] opacity-[0.03] group-hover:opacity-[0.07] transition-opacity pointer-events-none`}></div>}
    </div>
  );
};

export const CyberButton: React.FC<CyberProps & { variant?: 'primary' | 'danger' | 'outline' | 'ghost', locked?: boolean, tooltip?: string }> = ({ 
  children, 
  onClick, 
  className = '', 
  themeMode, 
  variant = 'primary',
  locked = false,
  tooltip
}) => {
  const colors = THEME_COLORS[themeMode];
  
  let baseStyles = "relative px-6 py-2 font-mono font-bold uppercase tracking-wider transition-all duration-300 active:scale-95 cyber-border flex items-center justify-center gap-2 text-sm group";
  let variantStyles = "";

  if (locked) {
      variantStyles = "bg-gray-800/50 text-gray-500 border border-gray-700 cursor-not-allowed";
  } else if (variant === 'primary') {
    variantStyles = `bg-${colors.accent}-900/40 text-white border ${colors.border} hover:bg-${colors.accent}-800/60 hover:shadow-[0_0_15px_rgba(0,255,156,0.3)]`;
  } else if (variant === 'danger') {
    variantStyles = "bg-red-900/20 text-red-500 border border-red-500/50 hover:bg-red-900/40 hover:shadow-[0_0_15px_rgba(255,0,60,0.3)]";
  } else if (variant === 'outline') {
    variantStyles = `bg-transparent ${colors.text} border ${colors.border} hover:bg-white/5 hover:shadow-[0_0_10px_currentColor]`;
  } else {
     variantStyles = `bg-transparent text-gray-400 hover:text-white hover:bg-white/5 border border-transparent`;
  }

  return (
    <button 
        onClick={locked ? undefined : onClick} 
        className={`${baseStyles} ${variantStyles} ${className}`}
        disabled={locked}
        title={locked ? (tooltip || "Access Denied") : ""}
    >
      {locked && <Lock size={14} className="text-gray-500" />}
      {children}
      {locked && tooltip && (
          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max px-2 py-1 bg-red-900/90 border border-red-500 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              {tooltip}
          </div>
      )}
    </button>
  );
};

export const StatMetric: React.FC<{ label: string; value: string | number; themeMode: ThemeMode; subtext?: string; trend?: 'up' | 'down' | 'neutral' }> = ({
  label, value, themeMode, subtext, trend
}) => {
  const colors = THEME_COLORS[themeMode];
  return (
    <div className="flex flex-col p-3 rounded border border-white/5 bg-white/5 hover:border-white/10 transition-colors">
      <span className="text-gray-400 text-[10px] font-mono uppercase mb-1 tracking-widest">{label}</span>
      <div className="flex items-end gap-2">
        <span className={`text-2xl font-bold font-mono text-white`}>{value}</span>
        {trend && (
            <span className={`text-xs mb-1 font-bold ${trend === 'up' ? colors.text : 'text-red-500'}`}>
                {trend === 'up' ? '▲' : '▼'}
            </span>
        )}
      </div>
      {subtext && <span className="text-[10px] text-gray-500 mt-1">{subtext}</span>}
    </div>
  );
}

export const ScanLine: React.FC<{ themeMode: ThemeMode }> = ({ themeMode }) => {
    const colors = THEME_COLORS[themeMode];
    return (
        <div className={`absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-20`}>
             <div className={`w-full h-[2px] ${colors.bg.replace('/20','')} shadow-[0_0_10px_currentColor] absolute animate-scan top-0`}></div>
        </div>
    )
}

export const CyberBadge: React.FC<{ label: string; status: 'active' | 'warning' | 'critical' | 'neutral' }> = ({ label, status }) => {
    const colorMap = {
        active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        critical: 'bg-red-500/10 text-red-400 border-red-500/20',
        neutral: 'bg-gray-500/10 text-gray-400 border-gray-500/20'
    };
    return (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${colorMap[status]}`}>
            {label}
        </span>
    );
}

export const CyberProgressBar: React.FC<{ value: number; max: number; themeMode: ThemeMode; label?: string }> = ({ value, max, themeMode, label }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const colors = THEME_COLORS[themeMode];
    
    return (
        <div className="w-full">
            {label && <div className="flex justify-between text-xs mb-1 text-gray-400 font-mono"><span>{label}</span><span>{Math.round(percentage)}%</span></div>}
            <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-500 ${themeMode === 'green' ? 'bg-emerald-500' : themeMode === 'blue' ? 'bg-cyan-500' : 'bg-amber-500'}`} 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    )
}

export const TerminalLog: React.FC<{ logs: string[] }> = ({ logs }) => {
    return (
        <div className="font-mono text-xs space-y-1 p-2 h-full overflow-hidden flex flex-col justify-end">
            {logs.map((log, i) => (
                <div key={i} className="flex gap-2 text-gray-400 border-b border-white/5 pb-1 last:border-0">
                    <span className="text-gray-600">[{new Date().toLocaleTimeString()}]</span>
                    <span className="text-emerald-500">$</span>
                    <span className={i === logs.length - 1 ? "animate-pulse text-white" : ""}>{log}</span>
                </div>
            ))}
        </div>
    )
}

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
    const config = {
        [UserRole.PUBLIC]: { icon: User, color: 'text-gray-400', bg: 'bg-gray-800', border: 'border-gray-600' },
        [UserRole.ANALYST]: { icon: Shield, color: 'text-cyan-400', bg: 'bg-cyan-950', border: 'border-cyan-500' },
        [UserRole.OPERATOR]: { icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-950', border: 'border-emerald-500' },
        [UserRole.ADMIN]: { icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-950', border: 'border-red-500' },
    };
    
    const { icon: Icon, color, bg, border } = config[role] || config[UserRole.PUBLIC];
    
    return (
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${bg} ${border} ${color}`}>
            <Icon size={12} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{role}</span>
        </div>
    )
}

export const DraggableCameraPreview: React.FC<{ themeMode: ThemeMode; onClose: () => void }> = ({ themeMode, onClose }) => {
    const [position, setPosition] = useState({ x: 20, y: window.innerHeight - 240 }); 
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const videoRef = useRef<HTMLVideoElement>(null);
    const colors = THEME_COLORS[themeMode];

    useEffect(() => {
        // Start camera
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing webcam:", err);
            }
        };

        startCamera();

        return () => {
            // Cleanup stream
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragOffset({
            x: e.clientX - position.x,
            y: e.clientY - position.y
        });
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - dragOffset.x,
                y: e.clientY - dragOffset.y
            });
        }
    }, [isDragging, dragOffset]);

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, handleMouseMove]);

    return (
        <div 
            className="fixed z-50 w-64 bg-black/80 border-2 shadow-[0_0_20px_rgba(0,0,0,0.5)] backdrop-blur-md flex flex-col overflow-hidden"
            style={{ 
                left: position.x, 
                top: position.y,
                borderColor: colors.primary,
                cursor: isDragging ? 'grabbing' : 'auto'
            }}
        >
            <div 
                className={`flex justify-between items-center p-2 ${colors.bg} border-b border-white/10 cursor-grab active:cursor-grabbing`}
                onMouseDown={handleMouseDown}
            >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    OP_CAM_FEED
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <X size={14} />
                </button>
            </div>
            <div className="relative aspect-video bg-black">
                <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover transform scale-x-[-1]" 
                />
                <ScanLine themeMode={themeMode} />
                 <div className="absolute bottom-1 right-1 px-1 bg-black/60 text-[10px] font-mono text-neon-green border border-neon-green/30">
                    REC
                </div>
            </div>
        </div>
    );
};