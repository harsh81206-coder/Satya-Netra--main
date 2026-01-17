import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Activity, Eye, AlertTriangle, 
  BarChart2, Settings, User, Menu, X, LogOut, 
  Lock, Cpu, Upload, Search, Info, Camera, 
  Terminal, Globe, Zap, Server, Wifi, FileWarning,
  AlertOctagon, MessageSquare
} from 'lucide-react';
import { 
  Page, UserRole, ThemeMode, Alert as AlertType
} from './types';
import { 
  MOCK_ALERTS, MOCK_LOGS, CHART_DATA_ACCURACY, CHART_DATA_THREATS, MOCK_CAMERAS, MOCK_MODELS, THEME_COLORS 
} from './constants';
import { CyberButton, CyberCard, StatMetric, ScanLine, CyberBadge, CyberProgressBar, TerminalLog, RoleBadge, DraggableCameraPreview } from './components/CyberUI';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { hasPageAccess, canInteract, isLocked, isHidden } from './rolePermissions';
import { scanImage, scanVideo, ScanImageResponse, ScanVideoResponse, startStream, stopStream, getStreamStatus, StreamStatusResponse } from './services/apiService';
import { checkBackendHealth, BACKEND_BASE_URL } from './apiConfig';

// --- Configuration ---

// --- Sub-Components (Pages) ---

const LandingPage: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col font-sans">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,#00FF9C_0%,transparent_70%)] blur-[120px]"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.8)_2px,transparent_2px),linear-gradient(90deg,rgba(0,0,0,0.8)_2px,transparent_2px)] bg-[size:40px_40px] opacity-20"></div>

      <nav className="relative z-10 flex justify-between items-center p-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-neon-green" />
          <span className="text-2xl font-bold tracking-widest text-white">SATYA NETRA</span>
        </div>
        <div className="hidden md:flex gap-6 text-sm font-mono text-gray-400">
          <span className="hover:text-neon-green cursor-pointer">FEATURES</span>
          <span className="hover:text-neon-green cursor-pointer">TECHNOLOGY</span>
          <span className="hover:text-neon-green cursor-pointer">ABOUT</span>
        </div>
        <CyberButton themeMode={ThemeMode.GREEN} onClick={onStart} variant="outline">Login System</CyberButton>
      </nav>

      <main className="flex-1 flex flex-col justify-center items-center text-center px-4 relative z-10">
        <div className="mb-6 relative">
             <div className="absolute -inset-4 bg-neon-green/20 blur-xl rounded-full animate-pulse"></div>
             <Eye className="w-24 h-24 text-neon-green relative z-10 animate-pulse-fast" />
        </div>
        <h1 className="text-6xl md:text-8xl font-bold mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-600">
          TRUTH VISION
        </h1>
        <p className="text-xl md:text-2xl text-neon-green font-mono mb-8">
          AI-POWERED DIGITAL FORENSICS & SURVEILLANCE
        </p>
        <p className="max-w-2xl text-gray-400 mb-10">
          Advanced deepfake detection, real-time face analysis, and threat neutralization for the modern web. Defense-grade security for everyone.
        </p>
        
        <div className="flex flex-col md:flex-row gap-6">
          <CyberButton themeMode={ThemeMode.GREEN} onClick={onStart} className="text-xl px-12 py-4">
            INITIATE SYSTEM
          </CyberButton>
        </div>
      </main>
      
      <footer className="p-6 text-center text-gray-600 text-xs font-mono border-t border-white/5 relative z-10">
        SYSTEM STATUS: ONLINE | SERVER: ASIA-SOUTH-1 | LATENCY: 12ms
      </footer>
    </div>
  );
};

const AuthPage: React.FC<{ onLogin: (role: UserRole) => void }> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.ANALYST);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
        onLogin(selectedRole);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#00FF9C_0%,transparent_50%)] opacity-5"></div>
        <CyberCard themeMode={ThemeMode.GREEN} className="w-full max-w-md border-t-4 border-t-neon-green">
            <div className="text-center mb-8">
                <Shield className="w-12 h-12 text-neon-green mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">ACCESS CONTROL</h2>
                <p className="text-gray-400 text-sm">Satya Netra Secure Gateway</p>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="text-xs text-neon-green font-mono mb-2 block">USER IDENTITY</label>
                    <input type="text" value="demo.user@satyanetra.ai" readOnly className="w-full bg-black/50 border border-white/10 p-3 text-white font-mono focus:border-neon-green outline-none" />
                </div>
                <div>
                     <label className="text-xs text-neon-green font-mono mb-2 block">SELECT ROLE (SIMULATION)</label>
                     <select 
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                        className="w-full bg-black/50 border border-white/10 p-3 text-white font-mono focus:border-neon-green outline-none"
                    >
                        {Object.values(UserRole).map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                     </select>
                </div>

                <CyberButton 
                    themeMode={ThemeMode.GREEN} 
                    onClick={handleLogin} 
                    className="w-full justify-center py-4"
                >
                    {loading ? 'AUTHENTICATING...' : 'ESTABLISH LINK'}
                </CyberButton>
            </div>
        </CyberCard>
    </div>
  );
};

// --- Main App Logic & Components ---

function App() {
  // Initialize role from localStorage or ANALYST for demo
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [userRole, setUserRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('satyaNetra_role');
    if (saved) return saved as UserRole;
    // Demo mode: Auto-login as ANALYST if no saved role
    return null; // Will show landing page, user can login
  });
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('satyaNetra_theme');
    return saved ? (saved as ThemeMode) : ThemeMode.GREEN;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [accessDeniedModal, setAccessDeniedModal] = useState(false);
  const [showOpCam, setShowOpCam] = useState(true);
  const [deniedPage, setDeniedPage] = useState<Page | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ show: boolean; action: string; onConfirm: () => void }>({ show: false, action: '', onConfirm: () => {} });
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      const connected = await checkBackendHealth();
      setBackendConnected(connected);
      if (!connected) {
        console.warn('[App] Backend not reachable at', BACKEND_BASE_URL);
      } else {
        console.log('[App] Backend connected successfully');
      }
    };
    checkConnection();
    // Recheck every 10 seconds
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  // Persist role and theme to localStorage
  useEffect(() => {
    if (userRole) {
      localStorage.setItem('satyaNetra_role', userRole);
    } else {
      localStorage.removeItem('satyaNetra_role');
    }
  }, [userRole]);

  useEffect(() => {
    localStorage.setItem('satyaNetra_theme', themeMode);
  }, [themeMode]);

  // Styling helper
  const colors = THEME_COLORS[themeMode];

  const handleLogin = (role: UserRole) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setUserRole(role);
      setCurrentPage(Page.DASHBOARD);
      setIsTransitioning(false);
    }, 300);
  };

  const handleLogout = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setUserRole(null);
      setCurrentPage(Page.LANDING);
      localStorage.removeItem('satyaNetra_role');
      setIsTransitioning(false);
    }, 300);
  };

  // Handle role change (for demo purposes - smooth transition)
  const handleRoleChange = (newRole: UserRole) => {
    if (userRole === newRole) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setUserRole(newRole);
      // Redirect to dashboard if current page is not accessible
      if (!hasPageAccess(newRole, currentPage)) {
        setCurrentPage(Page.DASHBOARD);
      }
      setIsTransitioning(false);
    }, 300);
  };

  // Check if current user has access to a page using new permission system
  const hasAccess = (page: Page) => {
    return hasPageAccess(userRole, page);
  };

  const NavItem = ({ page, icon: Icon, label }: { page: Page; icon: any; label: string }) => {
    const accessible = hasAccess(page);
    const pagePermission = userRole ? (hasPageAccess(userRole, page) ? 'VIEW' : 'HIDDEN') : 'HIDDEN';
    
    // Hide completely if page is HIDDEN for current role
    if (pagePermission === 'HIDDEN' && userRole) {
      return null;
    }
    
    return (
        <button
        onClick={() => {
            if (accessible) {
              setCurrentPage(page);
            } else {
              setDeniedPage(page);
              setAccessDeniedModal(true);
            }
        }}
        className={`w-full flex items-center gap-4 p-3 mb-1 rounded-r-lg transition-all border-l-2 group relative
            ${currentPage === page 
                ? `${colors.bg} ${colors.text} ${colors.border}` 
                : accessible 
                    ? 'border-transparent text-gray-500 hover:text-white hover:bg-white/5' 
                    : 'border-transparent text-gray-700 cursor-not-allowed opacity-50'
            }`}
        >
        {accessible ? <Icon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
        <span className={`font-mono text-sm tracking-wide ${!isSidebarOpen && 'hidden'}`}>{label}</span>
        
        {!accessible && isSidebarOpen && (
            <span className="ml-auto text-[10px] text-red-900 font-bold px-1 border border-red-900 rounded">LOCKED</span>
        )}
        </button>
    );
  };

  // --- COMPONENT: PUBLIC DASHBOARD ---
  const PublicDashboard = () => (
      <div className="flex flex-col items-center justify-center h-full max-w-4xl mx-auto space-y-8 animate-in fade-in">
          {/* Permission Banner */}
          <div className="w-full bg-amber-900/20 border border-amber-500/30 px-4 py-3 rounded flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={20} />
              <div>
                  <div className="text-amber-400 font-bold text-sm uppercase tracking-wider">VIEWING AS PUBLIC</div>
                  <div className="text-amber-500/70 text-xs font-mono">Limited access mode - Image upload and basic verdict only</div>
              </div>
          </div>

          <CyberCard themeMode={themeMode} className="w-full text-center py-12">
              <Shield className="w-24 h-24 mx-auto text-gray-600 mb-6" />
              <h2 className="text-3xl font-bold text-white mb-2">PUBLIC ACCESS MODE</h2>
              <p className="text-gray-400 max-w-lg mx-auto mb-8">
                  You are viewing the system with limited privileges. Advanced real-time monitoring, alerts, and forensics are restricted to authorized personnel.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
                  <div className="p-4 bg-white/5 border border-white/10 rounded opacity-50 relative">
                      <Lock className="absolute top-2 right-2 text-red-500" size={16} />
                      <h3 className="font-bold text-gray-500 mb-1">Live Monitoring</h3>
                      <p className="text-xs text-gray-600">Restricted to Operators</p>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded">
                      <h3 className="font-bold text-white mb-1">Media Check</h3>
                      <p className="text-xs text-gray-400">Basic Image Scan Available</p>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded opacity-50 relative">
                      <Lock className="absolute top-2 right-2 text-red-500" size={16} />
                      <h3 className="font-bold text-gray-500 mb-1">System Alerts</h3>
                      <p className="text-xs text-gray-600">Restricted to Admin/Ops</p>
                  </div>
              </div>
          </CyberCard>
          
          <div className="grid grid-cols-2 gap-6 w-full">
              <CyberCard themeMode={themeMode} title="SYSTEM STATUS">
                   <div className="flex items-center gap-4">
                       <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                       <span className="font-mono text-xl">OPERATIONAL</span>
                   </div>
              </CyberCard>
              <CyberCard themeMode={themeMode} title="GLOBAL THREAT LEVEL">
                   <div className="flex items-center gap-4">
                       <AlertTriangle className="text-amber-500" />
                       <span className="font-mono text-xl text-amber-500">MODERATE</span>
                   </div>
              </CyberCard>
          </div>
      </div>
  );

  // --- VIEW: DASHBOARD (PRO) ---
  const DashboardView = () => {
    const canViewCharts = !isHidden(userRole, 'dashboard', 'charts');
    const canViewConfidence = !isHidden(userRole, 'dashboard', 'confidence');
    const canViewAlerts = !isHidden(userRole, 'dashboard', 'alerts');
    const canViewTerminal = !isHidden(userRole, 'dashboard', 'terminal');
    const canInteractAlerts = canInteract(userRole, 'alerts', 'manage');
    const isAnalyst = userRole === UserRole.ANALYST;

    return (
      <div className="space-y-6">
        {/* Permission Banner for Analyst */}
        {isAnalyst && (
          <div className="w-full bg-cyan-900/20 border border-cyan-500/30 px-4 py-3 rounded flex items-center gap-3">
              <Shield className="text-cyan-400" size={20} />
              <div>
                  <div className="text-cyan-400 font-bold text-sm uppercase tracking-wider">VIEWING AS ANALYST</div>
                  <div className="text-cyan-500/70 text-xs font-mono">Read-only mode - Monitoring and analysis only</div>
              </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
          
          {/* Top Stats Row */}
          <CyberCard themeMode={themeMode} title="NETWORK HEALTH" className="lg:col-span-1">
             <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <StatMetric themeMode={themeMode} label="Active Nodes" value="42" />
                    <Wifi className={`w-6 h-6 ${colors.text} animate-pulse`} />
                </div>
                <CyberProgressBar value={88} max={100} themeMode={themeMode} label="System Load" />
                <div className="grid grid-cols-2 gap-2 mt-4">
                    <CyberBadge label="ENCRYPTION: ON" status="active" />
                    <CyberBadge label="FIREWALL: ON" status="active" />
                </div>
             </div>
          </CyberCard>

          <CyberCard themeMode={themeMode} title="GLOBAL THREAT MAP" className="lg:col-span-2 min-h-[300px] flex items-center justify-center relative p-0 overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover bg-center opacity-20 invert"></div>
             <div className="relative z-10 w-full h-full p-4 pointer-events-none">
                <div className={`absolute top-1/3 left-1/4 w-2 h-2 ${themeMode === 'amber' ? 'bg-amber-500' : 'bg-red-500'} rounded-full animate-ping`}></div>
                <div className={`absolute top-1/2 left-2/3 w-2 h-2 ${themeMode === 'amber' ? 'bg-amber-500' : 'bg-red-500'} rounded-full animate-ping delay-700`}></div>
                <div className={`absolute bottom-1/3 left-1/2 w-2 h-2 bg-neon-green rounded-full shadow-[0_0_10px_#00FF9C]`}></div>
             </div>
             <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] font-mono text-gray-400 border border-white/10">
                 LAT: 28.6139° N <br/> LON: 77.2090° E
             </div>
          </CyberCard>

          {canViewTerminal && (
            <CyberCard themeMode={themeMode} title="LIVE TERMINAL" className="lg:col-span-1 bg-black/40">
               <TerminalLog logs={[
                   "Initializing neural core...",
                   "Connecting to secure gateway...",
                   "Scanning Stream A for anomalies...",
                   "Threat detected: ID #9921",
                   "Logging event to database...",
                   "Updating heuristics model..."
               ]} />
            </CyberCard>
          )}

          {/* Middle Charts - Hidden for PUBLIC */}
          {canViewCharts && canViewConfidence && (
            <CyberCard themeMode={themeMode} title="DETECTION CONFIDENCE" className="lg:col-span-2 h-[350px]">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={CHART_DATA_ACCURACY}>
                      <defs>
                          <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={colors.primary} stopOpacity={0.3}/>
                              <stop offset="95%" stopColor={colors.primary} stopOpacity={0}/>
                          </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="time" stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                      <YAxis stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                      <Tooltip 
                          contentStyle={{ backgroundColor: '#050505', border: `1px solid ${colors.primary}`, color: '#fff' }}
                          itemStyle={{ color: colors.primary }}
                      />
                      <Area type="monotone" dataKey="accuracy" stroke={colors.primary} strokeWidth={2} fillOpacity={1} fill="url(#colorAcc)" />
                  </AreaChart>
               </ResponsiveContainer>
            </CyberCard>
          )}

          {canViewAlerts && (
            <CyberCard themeMode={themeMode} title="RECENT ALERTS" className="lg:col-span-2 h-[350px]">
               <div className="overflow-y-auto max-h-[250px] space-y-2 pr-2 custom-scrollbar">
                   {MOCK_ALERTS.map(alert => (
                       <div key={alert.id} className="flex items-center justify-between p-3 bg-white/5 border-l-2 border-transparent hover:border-l-neon-green transition-all">
                           <div className="flex items-center gap-3">
                               <div className={`p-2 rounded-full ${alert.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500' : alert.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                   <AlertTriangle size={14} />
                               </div>
                               <div>
                                   <div className="text-xs font-bold text-white">{alert.message}</div>
                                   <div className="text-[10px] text-gray-500">{alert.location} • {alert.timestamp}</div>
                               </div>
                           </div>
                           <CyberBadge 
                              label={alert.status} 
                              status={alert.status === 'NEW' ? 'critical' : alert.status === 'ACKNOWLEDGED' ? 'warning' : 'neutral'} 
                           />
                       </div>
                   ))}
               </div>
               <div className="mt-4 flex justify-end">
                  <CyberButton 
                      themeMode={themeMode} 
                      variant="outline" 
                      className="text-xs py-1"
                      locked={!canInteractAlerts}
                      tooltip={!canInteractAlerts ? "Requires Operator or Admin privileges" : ""}
                  >
                       MANAGE ALERTS
                  </CyberButton>
               </div>
            </CyberCard>
          )}
        </div>
      </div>
    );
  };

  // --- VIEW: LIVE STREAM ---
  const LiveStreamView = () => {
    const canViewStream = !isHidden(userRole, 'liveStream', 'view');
    const canStartStop = canInteract(userRole, 'liveStream', 'startStop');
    const canUseControls = canInteract(userRole, 'liveStream', 'controls');
    const controlsLocked = isLocked(userRole, 'liveStream', 'controls');
    const isAnalyst = userRole === UserRole.ANALYST;

    const [streamActive, setStreamActive] = useState(false);
    const [streamStatus, setStreamStatus] = useState<StreamStatusResponse | null>(null);
    const [streamError, setStreamError] = useState<string | null>(null);
    const streamPollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Poll stream status when active
    useEffect(() => {
      if (streamActive && canViewStream) {
        const pollStatus = async () => {
          try {
            const status = await getStreamStatus();
            console.log('[LiveStream] Status poll:', status);
            setStreamStatus(status);
            setStreamActive(status.active);
            
            if (!status.active) {
              // Stream stopped, clear interval
              if (streamPollIntervalRef.current) {
                clearInterval(streamPollIntervalRef.current);
                streamPollIntervalRef.current = null;
              }
            }
          } catch (err: any) {
            console.error('[LiveStream] Stream status error:', err);
            setStreamError(err.message || `Failed to get stream status. Check backend at ${BACKEND_BASE_URL}`);
            // Don't stop polling on single error, but log it
          }
        };

        // Poll every 1.5 seconds
        streamPollIntervalRef.current = setInterval(pollStatus, 1500);
        pollStatus(); // Initial call

        return () => {
          if (streamPollIntervalRef.current) {
            clearInterval(streamPollIntervalRef.current);
          }
        };
      }
    }, [streamActive, canViewStream]);

    const handleStartStream = async () => {
      if (!canStartStop) return;
      
      try {
        setStreamError(null);
        await startStream();
        setStreamActive(true);
      } catch (err: any) {
        console.error('Start stream error:', err);
        setStreamError(err.message || 'Failed to start stream. Ensure backend is running.');
        setStreamActive(false);
      }
    };

    const handleStopStream = async () => {
      if (!canStartStop) return;
      
      try {
        setStreamError(null);
        await stopStream();
        setStreamActive(false);
        setStreamStatus(null);
        if (streamPollIntervalRef.current) {
          clearInterval(streamPollIntervalRef.current);
          streamPollIntervalRef.current = null;
        }
      } catch (err: any) {
        console.error('Stop stream error:', err);
        setStreamError(err.message || 'Failed to stop stream');
      }
    };

    if (!canViewStream) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
          <Lock size={64} className="mb-6 text-red-900" />
          <h2 className="text-3xl font-bold text-red-700 mb-2 uppercase tracking-widest">Access Denied</h2>
          <p className="font-mono text-sm">Live Stream access requires elevated privileges</p>
        </div>
      );
    }

    const lastResult = streamStatus?.last_result;
    const verdict = lastResult?.verdict || 'UNKNOWN';
    const confidence = lastResult ? (lastResult.confidence * 100) : 0;
    const finalScore = lastResult ? (lastResult.final_score * 100) : 0;

    return (
      <div className="space-y-6">
        {/* Permission Banner for Analyst */}
        {isAnalyst && (
          <div className="w-full bg-cyan-900/20 border border-cyan-500/30 px-4 py-3 rounded flex items-center gap-3">
              <Eye className="text-cyan-400" size={20} />
              <div>
                  <div className="text-cyan-400 font-bold text-sm uppercase tracking-wider">MONITORING MODE</div>
                  <div className="text-cyan-500/70 text-xs font-mono">View-only access - Stream controls disabled</div>
              </div>
          </div>
        )}

        {/* Stream Status Banner */}
        {streamActive && (
          <div className="w-full bg-emerald-900/20 border border-emerald-500/30 px-4 py-3 rounded flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
              <div>
                <div className="text-emerald-400 font-bold text-sm uppercase tracking-wider">STREAM ACTIVE</div>
                <div className="text-emerald-500/70 text-xs font-mono">
                  Frames: {streamStatus?.frame_count || 0} • 
                  {streamStatus?.fps ? ` FPS: ${streamStatus.fps.toFixed(1)}` : ''}
                </div>
              </div>
            </div>
            {canStartStop && (
              <CyberButton themeMode={themeMode} variant="danger" onClick={handleStopStream} className="text-xs">
                STOP STREAM
              </CyberButton>
            )}
          </div>
        )}

        {streamError && (
          <div className="w-full bg-red-900/20 border border-red-500/30 px-4 py-3 rounded text-red-400 text-sm font-mono">
            {streamError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full relative">
            {/* Main Feed Area */}
            <div className="lg:col-span-3 flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4 h-[600px]">
                    {/* Main Stream Feed */}
                    <CyberCard themeMode={themeMode} className="relative bg-black flex items-center justify-center overflow-hidden p-0 border-0 group col-span-2" noPadding>
                        {streamActive ? (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>
                            <ScanLine themeMode={themeMode} />
                            
                            {/* Detection Overlay */}
                            {lastResult && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className={`w-[200px] h-[200px] border-4 ${verdict === 'FAKE' ? 'border-red-500 shadow-[0_0_30px_rgba(255,0,0,0.6)]' : 'border-emerald-500 shadow-[0_0_30px_rgba(0,255,156,0.6)]'} rounded-lg`}>
                                  <div className={`absolute -top-8 left-0 px-3 py-1 rounded ${verdict === 'FAKE' ? 'bg-red-500 text-black' : 'bg-emerald-500 text-black'} text-sm font-bold`}>
                                    {verdict} ({(finalScore).toFixed(1)}%)
                                  </div>
                                </div>
                              </div>
                            )}
                            
                            <div className="absolute top-4 left-4 bg-black/60 px-2 py-1 rounded text-xs font-bold flex items-center gap-2 z-10">
                                 <div className={`w-2 h-2 rounded-full ${streamActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`}></div> 
                                 <span className={streamActive ? 'text-emerald-500' : 'text-gray-500'}>
                                    LIVE - MAIN FEED
                                 </span>
                            </div>

                            {!lastResult && (
                              <div className="z-10 text-center text-gray-400">
                                <div className="text-sm font-mono animate-pulse">Waiting for detection...</div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-center text-gray-600">
                            <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <div className="font-mono text-sm">Stream Inactive</div>
                            {canStartStop && (
                              <div className="mt-4">
                                <CyberButton themeMode={themeMode} onClick={handleStartStream}>
                                  START STREAM
                                </CyberButton>
                              </div>
                            )}
                          </div>
                        )}
                    </CyberCard>

            {/* Sidebar Controls - LOCKED FOR ANALYSTS */}
            <div className="lg:col-span-1 flex flex-col gap-4">
                 <CyberCard 
                    themeMode={themeMode} 
                    title="CAM CONTROL" 
                    locked={controlsLocked} 
                    lockedMessage={isAnalyst ? "ANALYST: MONITOR ONLY" : "ACCESS RESTRICTED"}
                >
                    <div className="grid grid-cols-2 gap-2 mb-4">
                        {MOCK_CAMERAS.map(cam => (
                            <div key={cam.id} className="p-2 bg-white/5 border border-white/10 rounded cursor-pointer hover:bg-white/10 text-center">
                                <div className="text-xs font-bold text-white mb-1">{cam.id}</div>
                                <CyberBadge label={cam.status} status={cam.status === 'ACTIVE' ? 'active' : 'warning'} />
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2">
                        <CyberButton 
                            themeMode={themeMode} 
                            variant="outline" 
                            className="w-full text-xs"
                            locked={!canUseControls}
                            tooltip={!canUseControls ? "Operator permission required" : ""}
                        >
                            PAN / TILT
                        </CyberButton>
                        <CyberButton 
                            themeMode={themeMode} 
                            variant="outline" 
                            className="w-full text-xs"
                            locked={!canUseControls}
                            tooltip={!canUseControls ? "Operator permission required" : ""}
                        >
                            ZOOM IN
                        </CyberButton>
                        <CyberButton 
                            themeMode={themeMode} 
                            variant={streamActive ? "danger" : "primary"}
                            className="w-full text-xs"
                            locked={!canStartStop}
                            tooltip={!canStartStop ? "Operator permission required" : ""}
                            onClick={streamActive ? handleStopStream : handleStartStream}
                        >
                            {streamActive ? "STOP STREAM" : "START STREAM"}
                        </CyberButton>
                    </div>
                 </CyberCard>

                 <CyberCard themeMode={themeMode} title="DETECTION FEED" className="flex-1">
                    <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1 custom-scrollbar">
                        {lastResult ? (
                          <div className="flex flex-col border-b border-white/5 pb-2">
                            <div className="flex justify-between items-center mb-1">
                                <span className={`text-[10px] font-bold px-1 rounded ${verdict === 'FAKE' ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                                    {verdict}
                                </span>
                                <span className="text-[10px] text-gray-500">{new Date().toLocaleTimeString()}</span>
                            </div>
                            <div className="flex flex-col gap-1 text-xs text-gray-400">
                                <div className="flex justify-between">
                                    <span>Face:</span>
                                    <span className={colors.text}>{(lastResult.face_score * 100).toFixed(1)}%</span>
                                </div>
                                {lastResult.temporal_score > 0 && (
                                  <div className="flex justify-between">
                                    <span>Temporal:</span>
                                    <span className={colors.text}>{(lastResult.temporal_score * 100).toFixed(1)}%</span>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                    <span>Artifact:</span>
                                    <span className={colors.text}>{(lastResult.artifact_score * 100).toFixed(1)}%</span>
                                </div>
                                <div className="flex justify-between mt-1 pt-1 border-t border-white/5">
                                    <span className="font-bold">Confidence:</span>
                                    <span className={`font-bold ${verdict === 'FAKE' ? 'text-red-500' : 'text-emerald-500'}`}>
                                        {(confidence).toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                          </div>
                        ) : streamActive ? (
                          <div className="text-center text-gray-500 text-xs py-4">
                            <div className="animate-pulse">Processing frames...</div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-600 text-xs py-4">
                            Start stream to see detections
                          </div>
                        )}
                    </div>
                 </CyberCard>
            </div>

            {/* Operator Cam Overlay - Only for Operator/Admin */}
            {canStartStop && showOpCam && (
                <DraggableCameraPreview themeMode={themeMode} onClose={() => setShowOpCam(false)} />
            )}
        </div>
      </div>
    );
  };

  // --- VIEW: MEDIA ANALYSIS ---
  const MediaUploadView = () => {
      const isPublic = userRole === UserRole.PUBLIC;
      const canUploadVideo = canInteract(userRole, 'mediaUpload', 'videoUpload');
      const canViewAnalysis = !isHidden(userRole, 'mediaUpload', 'analysis');
      const canViewConfidence = !isHidden(userRole, 'mediaUpload', 'confidence');
      const canViewTimeline = !isHidden(userRole, 'mediaUpload', 'timeline');
      const canViewInsights = !isHidden(userRole, 'mediaUpload', 'insights');
      const canViewFinalVerdict = !isHidden(userRole, 'mediaUpload', 'finalVerdict');
      
      const [isProcessing, setIsProcessing] = useState(false);
      const [scanResult, setScanResult] = useState<ScanImageResponse | ScanVideoResponse | null>(null);
      const [currentFile, setCurrentFile] = useState<File | null>(null);
      const [error, setError] = useState<string | null>(null);
      const fileInputRef = useRef<HTMLInputElement>(null);

      const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setCurrentFile(file);
        setError(null);
        setIsProcessing(true);
        setScanResult(null);

        try {
          const isVideo = file.type.startsWith('video/');
          
          if (isVideo && !canUploadVideo) {
            setError('Video upload not allowed for your role');
            setIsProcessing(false);
            return;
          }

          console.log('[MediaUpload] Starting scan...', { isVideo, fileName: file.name });
          const result = isVideo ? await scanVideo(file) : await scanImage(file);
          console.log('[MediaUpload] Scan result received:', result);
          
          if (result && result.success) {
            setScanResult(result);
            console.log('[MediaUpload] Result state updated');
            
            // Show alert toast if alert was triggered
            if (result.alert?.alert_triggered && result.alert?.sms_sent) {
              console.log('[MediaUpload] Alert triggered:', result.alert);
            }
          } else {
            throw new Error('Invalid response from backend');
          }
        } catch (err: any) {
          console.error('[MediaUpload] Scan error:', err);
          const errorMsg = err.message || 'Failed to process file. Please ensure backend is running at ' + BACKEND_BASE_URL;
          setError(errorMsg);
          setScanResult(null);
        } finally {
          setIsProcessing(false);
        }
      };

      const handleSelectFile = () => {
        fileInputRef.current?.click();
      };
      
      return (
      <div className="space-y-6">
        {/* Permission Banner for Public */}
        {isPublic && (
          <div className="w-full bg-amber-900/20 border border-amber-500/30 px-4 py-3 rounded flex items-center gap-3">
              <Lock className="text-amber-500" size={20} />
              <div>
                  <div className="text-amber-400 font-bold text-sm uppercase tracking-wider">PUBLIC ACCESS MODE</div>
                  <div className="text-amber-500/70 text-xs font-mono">Image upload only - Final verdict visible, advanced metrics hidden</div>
              </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Left Panel: Upload */}
            <div className="lg:col-span-1 space-y-6">
                <CyberCard themeMode={themeMode} title="EVIDENCE UPLOAD" className="border-dashed border-2 border-gray-700 bg-black/20 flex flex-col items-center justify-center min-h-[300px]">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept={isPublic ? "image/*" : "image/*,video/*"}
                      className="hidden"
                      disabled={isProcessing}
                    />
                    <Upload className={`w-16 h-16 mb-4 ${colors.text} ${isProcessing ? 'animate-pulse' : 'opacity-50'}`} />
                    <p className="text-sm text-gray-400 text-center mb-6 px-8">
                        {isPublic ? "Drag & Drop IMAGE files only (Max 5MB)." : "Drag & Drop footage, audio logs, or image files for deep forensic analysis."}
                    </p>
                    {error && (
                      <div className="mb-4 p-3 bg-red-900/20 border border-red-500/50 rounded text-red-400 text-xs font-mono">
                        {error}
                      </div>
                    )}
                    <div className="flex gap-2 w-full px-6">
                        <CyberButton 
                          themeMode={themeMode} 
                          className="flex-1"
                          onClick={handleSelectFile}
                          locked={isProcessing}
                        >
                          {isProcessing ? 'PROCESSING...' : 'SELECT FILE'}
                        </CyberButton>
                    </div>
                    {currentFile && !isProcessing && (
                      <div className="mt-2 text-xs text-gray-400 font-mono">
                        {currentFile.name} ({(currentFile.size / 1024 / 1024).toFixed(2)} MB)
                      </div>
                    )}
                    {!canUploadVideo && (
                      <div className="mt-4 text-[10px] text-amber-500 font-mono border border-amber-900 bg-amber-900/10 px-2 py-1 flex items-center gap-2">
                        <Lock size={12} />
                        VIDEO UPLOAD LOCKED
                      </div>
                    )}
                </CyberCard>
                
                {canViewAnalysis && (isProcessing || currentFile) && (
                <CyberCard themeMode={themeMode} title="QUEUE">
                    <div className="space-y-3">
                        {isProcessing && currentFile && (
                          <div className="flex items-center gap-3 p-2 bg-white/5 border border-white/10 rounded">
                              <FileWarning className="text-amber-500" size={16} />
                              <div className="flex-1 min-w-0">
                                  <div className="text-xs font-bold text-white truncate">{currentFile.name}</div>
                                  <div className="text-[10px] text-gray-500">{(currentFile.size / 1024 / 1024).toFixed(2)}MB • Processing...</div>
                              </div>
                              <div className="w-4 h-4 rounded-full border-2 border-t-transparent border-neon-green animate-spin"></div>
                          </div>
                        )}
                        {scanResult && !isProcessing && (
                          <div className="flex items-center gap-3 p-2 bg-white/5 border border-white/10 rounded">
                              <div className={`p-2 rounded-full ${scanResult.result.verdict === 'FAKE' ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                                  {scanResult.result.verdict === 'FAKE' ? <AlertTriangle size={16} /> : <Shield size={16} />}
                              </div>
                              <div className="flex-1 min-w-0">
                                  <div className="text-xs font-bold text-white truncate">{currentFile?.name || 'File'}</div>
                                  <div className="text-[10px] text-gray-500">
                                    {scanResult.result.verdict} • {(scanResult.processing_time_ms / 1000).toFixed(2)}s
                                  </div>
                              </div>
                          </div>
                        )}
                    </div>
                </CyberCard>
                )}
            </div>

            {/* Right Panel: Analysis Workbench */}
            {canViewAnalysis ? (
              <CyberCard 
                themeMode={themeMode} 
                title="FORENSIC WORKBENCH" 
                className="lg:col-span-2 flex flex-col"
              >
                  {isProcessing ? (
                    <div className="flex-1 bg-black/40 border border-white/5 rounded mb-4 relative overflow-hidden flex items-center justify-center">
                       {/* Loading Animation */}
                       <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-30">
                           {Array.from({ length: 40 }).map((_, i) => (
                               <div 
                                    key={i} 
                                    className={`w-2 bg-neon-green rounded-full transition-all duration-300 animate-pulse`} 
                                    style={{ height: `${Math.random() * 80 + 20}%`, animationDelay: `${i * 0.05}s` }}
                               ></div>
                           ))}
                       </div>
                       <div className="z-10 text-center">
                           <h3 className="text-2xl font-bold text-white mb-2">ANALYZING ARTIFACTS</h3>
                           <p className="text-neon-green font-mono text-sm animate-pulse">Processing with AI models...</p>
                       </div>
                    </div>
                  ) : scanResult ? (
                    <>
                      <div className="flex-1 bg-black/40 border border-white/5 rounded mb-4 relative overflow-hidden flex items-center justify-center min-h-[200px]">
                         <div className="text-center">
                             <div className={`text-6xl font-bold mb-2 ${scanResult.result.verdict === 'FAKE' ? 'text-red-500' : 'text-emerald-500'}`}>
                                 {scanResult.result.verdict}
                             </div>
                             <div className="text-gray-400 font-mono text-sm">
                                 Confidence: {(scanResult.result.confidence * 100).toFixed(1)}%
                             </div>
                         </div>
                      </div>

                      {/* Metrics - Hidden for PUBLIC */}
                      {canViewConfidence && scanResult.result && (
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="p-3 bg-white/5 rounded border border-white/10">
                                <div className="text-[10px] text-gray-400 uppercase mb-1">Face Score</div>
                                <div className={`text-2xl font-bold ${scanResult.result.face_score > 0.7 ? 'text-red-500' : 'text-emerald-500'}`}>
                                    {(scanResult.result.face_score * 100).toFixed(1)}%
                                </div>
                            </div>
                            {scanResult.result.temporal_score > 0 && (
                              <div className="p-3 bg-white/5 rounded border border-white/10">
                                  <div className="text-[10px] text-gray-400 uppercase mb-1">Temporal</div>
                                  <div className={`text-2xl font-bold ${scanResult.result.temporal_score > 0.7 ? 'text-red-500' : 'text-emerald-500'}`}>
                                      {(scanResult.result.temporal_score * 100).toFixed(1)}%
                                  </div>
                              </div>
                            )}
                            <div className="p-3 bg-white/5 rounded border border-white/10">
                                <div className="text-[10px] text-gray-400 uppercase mb-1">Artifact</div>
                                <div className={`text-2xl font-bold ${scanResult.result.artifact_score > 0.7 ? 'text-red-500' : 'text-emerald-500'}`}>
                                    {(scanResult.result.artifact_score * 100).toFixed(1)}%
                                </div>
                            </div>
                        </div>
                      )}

                      {/* Alert Notification */}
                      {scanResult.alert?.alert_triggered && scanResult.alert?.sms_sent && (
                        <div className="mb-4 p-3 bg-cyan-900/20 border border-cyan-500/50 rounded flex items-center gap-3">
                            <MessageSquare className="text-cyan-400" size={20} />
                            <div className="flex-1">
                                <div className="text-cyan-400 font-bold text-sm">SMS ALERT SENT</div>
                                <div className="text-cyan-500/70 text-xs font-mono">Alert ID: {scanResult.alert.alert_id} • Severity: {scanResult.alert.severity}</div>
                            </div>
                        </div>
                      )}

                      {/* Final Verdict - Visible for all including PUBLIC */}
                      {canViewFinalVerdict && scanResult.result && (
                        <div className={`mb-4 p-4 border-2 rounded ${scanResult.result.verdict === 'FAKE' ? 'bg-red-900/20 border-red-500/50' : 'bg-emerald-900/20 border-emerald-500/50'}`}>
                            <div className="flex items-center gap-3 mb-2">
                                {scanResult.result.verdict === 'FAKE' ? (
                                  <AlertTriangle className="text-red-500" size={20} />
                                ) : (
                                  <Shield className="text-emerald-500" size={20} />
                                )}
                                <div className={`text-lg font-bold uppercase ${scanResult.result.verdict === 'FAKE' ? 'text-red-500' : 'text-emerald-500'}`}>
                                    FINAL VERDICT
                                </div>
                            </div>
                            <div className="text-white font-mono text-sm">
                                {scanResult.result.verdict === 'FAKE' ? 'DEEPFAKE DETECTED' : 'AUTHENTIC CONTENT'} - Confidence: {(scanResult.result.confidence * 100).toFixed(1)}%
                            </div>
                        </div>
                      )}

                      <div className="mt-4 flex justify-end gap-3">
                          <CyberButton themeMode={themeMode} variant="outline">EXPORT REPORT</CyberButton>
                          {scanResult.result.verdict === 'FAKE' && (
                            <CyberButton themeMode={themeMode} variant="danger">FLAG AS THREAT</CyberButton>
                          )}
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 bg-black/40 border border-white/5 rounded mb-4 flex items-center justify-center min-h-[200px]">
                      <div className="text-center text-gray-500">
                        <Upload className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Upload a file to begin analysis</p>
                      </div>
                    </div>
                  )}
              </CyberCard>
            ) : (
              <CyberCard 
                themeMode={themeMode} 
                title="ANALYSIS RESULT" 
                className="lg:col-span-2 flex flex-col"
              >
                  {/* Public sees only final verdict */}
                  {canViewFinalVerdict && scanResult?.result && (
                    <div className={`p-8 border-2 rounded text-center ${scanResult.result.verdict === 'FAKE' ? 'bg-red-900/20 border-red-500/50' : 'bg-emerald-900/20 border-emerald-500/50'}`}>
                        {scanResult.result.verdict === 'FAKE' ? (
                          <>
                            <AlertTriangle className="text-red-500 mx-auto mb-4" size={48} />
                            <div className="text-2xl font-bold text-red-500 uppercase mb-2">FINAL VERDICT</div>
                            <div className="text-white font-mono text-lg mb-4">
                                DEEPFAKE DETECTED
                            </div>
                            <div className="text-gray-400 text-sm">
                                Confidence: {(scanResult.result.confidence * 100).toFixed(1)}%
                            </div>
                          </>
                        ) : (
                          <>
                            <Shield className="text-emerald-500 mx-auto mb-4" size={48} />
                            <div className="text-2xl font-bold text-emerald-500 uppercase mb-2">AUTHENTIC</div>
                            <div className="text-white font-mono text-lg mb-4">
                                Content verified as real
                            </div>
                          </>
                        )}
                        <div className="text-gray-400 text-sm mt-4">
                            Advanced analysis metrics are restricted to authorized personnel.
                        </div>
                    </div>
                  )}
                  {!scanResult && (
                    <div className="p-8 text-center text-gray-500">
                      <Upload className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Upload a file to see results</p>
                    </div>
                  )}
              </CyberCard>
            )}
        </div>
      </div>
  )};

  // --- VIEW: AI MODELS ---
  const AIModelsView = () => (
      <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {MOCK_MODELS.map((model, idx) => (
                  <CyberCard key={idx} themeMode={themeMode} className="hover:border-neon-green transition-colors">
                      <div className="flex justify-between items-start mb-4">
                          <div className={`p-2 rounded bg-white/5 ${colors.text}`}>
                              <Cpu size={20} />
                          </div>
                          <CyberBadge label={model.status} status={model.status === 'Online' ? 'active' : model.status === 'Processing' ? 'warning' : 'neutral'} />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1">{model.name}</h3>
                      <p className="text-xs text-gray-500 mb-4 font-mono">Ver: {model.version} • {model.type}</p>
                      
                      <div className="space-y-3">
                          <CyberProgressBar value={parseFloat(model.accuracy)} max={100} themeMode={themeMode} label="Accuracy" />
                          <div className="flex justify-between text-xs border-t border-white/10 pt-2 mt-2">
                              <span className="text-gray-500">LATENCY</span>
                              <span className="text-white font-mono">{model.latency}</span>
                          </div>
                      </div>
                  </CyberCard>
              ))}
          </div>
          
          <CyberCard themeMode={themeMode} title="MODEL PERFORMANCE HISTORY">
              <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={CHART_DATA_ACCURACY}>
                        <defs>
                            <linearGradient id="colorLat" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FFB800" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#FFB800" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="time" stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                        <YAxis stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                        <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                        <Legend />
                        <Area type="monotone" dataKey="accuracy" stroke={colors.primary} fillOpacity={0.1} fill={colors.primary} name="Accuracy %" />
                        <Area type="monotone" dataKey="latency" stroke="#FFB800" fillOpacity={1} fill="url(#colorLat)" name="Latency (ms)" />
                    </AreaChart>
                  </ResponsiveContainer>
              </div>
          </CyberCard>
      </div>
  );

  // --- VIEW: ANALYTICS ---
  const AnalyticsView = () => {
    const canExport = canInteract(userRole, 'analytics', 'export');
    const isAnalyst = userRole === UserRole.ANALYST;

    return (
      <div className="space-y-6">
        {/* Permission Banner for Analyst */}
        {isAnalyst && (
          <div className="w-full bg-cyan-900/20 border border-cyan-500/30 px-4 py-3 rounded flex items-center gap-3">
              <BarChart2 className="text-cyan-400" size={20} />
              <div>
                  <div className="text-cyan-400 font-bold text-sm uppercase tracking-wider">ANALYTICS VIEW MODE</div>
                  <div className="text-cyan-500/70 text-xs font-mono">Read-only access - Export restricted</div>
              </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CyberCard themeMode={themeMode} title="ATTACK VECTORS">
                <div className="h-[300px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                              data={CHART_DATA_THREATS}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {CHART_DATA_THREATS.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CyberCard>

            <CyberCard themeMode={themeMode} title="WEEKLY DETECTIONS">
                 <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={CHART_DATA_ACCURACY}>
                             <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                             <XAxis dataKey="time" stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                             <YAxis stroke="#666" tick={{fill: '#666', fontSize: 10}} />
                             <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                             <Bar dataKey="accuracy" fill={colors.primary} barSize={20} radius={[4, 4, 0, 0]} />
                         </BarChart>
                     </ResponsiveContainer>
                 </div>
            </CyberCard>

            <CyberCard themeMode={themeMode} title="SYSTEM REPORT" className="lg:col-span-2">
                 <div className="flex justify-between items-center bg-white/5 p-4 rounded border border-white/10">
                     <div>
                         <h4 className="text-white font-bold mb-1">Monthly Security Audit</h4>
                         <p className="text-xs text-gray-500">Generated on Oct 24, 2023 • PDF Format</p>
                     </div>
                     <CyberButton 
                        themeMode={themeMode} 
                        locked={!canExport} 
                        tooltip={!canExport ? "Export requires Operator or Admin privileges" : ""}
                     >
                        DOWNLOAD PDF
                     </CyberButton>
                 </div>
            </CyberCard>
        </div>
      </div>
    );
  };

  // --- VIEW: SETTINGS ---
  const SettingsView = () => {
    const canChangeTheme = canInteract(userRole, 'settings', 'changeThemes');
    const canChangeThresholds = canInteract(userRole, 'settings', 'changeThresholds');
    const canManageRoles = canInteract(userRole, 'settings', 'manageRoles');
    const canSystemConfig = canInteract(userRole, 'settings', 'systemConfig');
    const isAdmin = userRole === UserRole.ADMIN;
    const isOperator = userRole === UserRole.OPERATOR;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Permission Banner for Operator */}
        {isOperator && (
          <div className="w-full bg-emerald-900/20 border border-emerald-500/30 px-4 py-3 rounded flex items-center gap-3">
              <Settings className="text-emerald-400" size={20} />
              <div>
                  <div className="text-emerald-400 font-bold text-sm uppercase tracking-wider">OPERATOR SETTINGS</div>
                  <div className="text-emerald-500/70 text-xs font-mono">Limited access - Theme changes allowed, system configs restricted</div>
              </div>
          </div>
        )}

        <CyberCard themeMode={themeMode} title="VISUAL CONFIGURATION">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h4 className="text-white font-bold">Theme Mode</h4>
                    <p className="text-xs text-gray-500">Adjust HUD interface colors</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => canChangeTheme && setThemeMode(ThemeMode.GREEN)} 
                        disabled={!canChangeTheme}
                        className={`w-8 h-8 rounded-full bg-emerald-500 border-2 ${themeMode === 'green' ? 'border-white' : 'border-transparent'} hover:scale-110 transition-transform ${!canChangeTheme ? 'opacity-50 cursor-not-allowed' : ''}`}
                    ></button>
                    <button 
                        onClick={() => canChangeTheme && setThemeMode(ThemeMode.BLUE)} 
                        disabled={!canChangeTheme}
                        className={`w-8 h-8 rounded-full bg-cyan-500 border-2 ${themeMode === 'blue' ? 'border-white' : 'border-transparent'} hover:scale-110 transition-transform ${!canChangeTheme ? 'opacity-50 cursor-not-allowed' : ''}`}
                    ></button>
                    <button 
                        onClick={() => canChangeTheme && setThemeMode(ThemeMode.AMBER)} 
                        disabled={!canChangeTheme}
                        className={`w-8 h-8 rounded-full bg-amber-500 border-2 ${themeMode === 'amber' ? 'border-white' : 'border-transparent'} hover:scale-110 transition-transform ${!canChangeTheme ? 'opacity-50 cursor-not-allowed' : ''}`}
                    ></button>
                </div>
            </div>
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="text-white font-bold">Simulation Mode</h4>
                    <p className="text-xs text-gray-500">Toggle mock data streams</p>
                </div>
                <div className={`w-12 h-6 rounded-full bg-gray-700 relative cursor-pointer ${!canSystemConfig ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all transform translate-x-6`}></div>
                </div>
            </div>
        </CyberCard>

         <CyberCard 
              themeMode={themeMode} 
              title="SYSTEM PERMISSIONS" 
              locked={!canManageRoles} 
              lockedMessage={isAdmin ? "ADMIN ACCESS REQUIRED" : "ROLE MANAGEMENT RESTRICTED"}
          >
            <div className="space-y-4">
                {[
                    { role: 'Admin', users: 2, access: 'Full' },
                    { role: 'Operator', users: 5, access: 'Monitoring Only' },
                    { role: 'Analyst', users: 12, access: 'Read Only' }
                ].map((r, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded">
                        <span className="text-white font-mono">{r.role}</span>
                        <span className="text-xs text-gray-400">{r.users} Users • {r.access}</span>
                        <CyberButton 
                            themeMode={themeMode} 
                            variant="outline" 
                            className="text-[10px] py-1 h-auto"
                            locked={!canManageRoles}
                            tooltip={!canManageRoles ? "Admin only" : ""}
                        >
                            EDIT
                        </CyberButton>
                    </div>
                ))}
            </div>
         </CyberCard>

         <CyberCard 
            themeMode={themeMode} 
            title="DANGER ZONE" 
            locked={!canSystemConfig} 
            lockedMessage="ADMIN ONLY"
         >
             <div className="flex justify-between items-center">
                 <div>
                     <h4 className="text-red-500 font-bold">System Reset</h4>
                     <p className="text-xs text-gray-500">Flush all logs and reset AI models</p>
                 </div>
                 <CyberButton 
                    themeMode={themeMode} 
                    variant="danger"
                    locked={!canSystemConfig}
                    tooltip={!canSystemConfig ? "Admin only" : ""}
                    onClick={() => {
                      if (canSystemConfig) {
                        setConfirmModal({
                          show: true,
                          action: 'System Reset',
                          onConfirm: () => {
                            console.log('System reset initiated');
                            setConfirmModal({ show: false, action: '', onConfirm: () => {} });
                            // In real app, this would trigger actual reset
                          }
                        });
                      }
                    }}
                 >
                    INITIATE RESET
                 </CyberButton>
             </div>
         </CyberCard>
      </div>
    );
  };

  const AlertsView = () => {
    const canAcknowledge = canInteract(userRole, 'alerts', 'acknowledge');
    const canManage = canInteract(userRole, 'alerts', 'manage');
    const canSMS = canInteract(userRole, 'alerts', 'smsAlert');
    const canExport = canInteract(userRole, 'analytics', 'export');
    const isAnalyst = userRole === UserRole.ANALYST;
    const isOperator = userRole === UserRole.OPERATOR;
    const [smsSent, setSmsSent] = useState<Record<string, boolean>>({});

    const handleSMSAlert = (alertId: string) => {
      // Simulate SMS alert
      setSmsSent(prev => ({ ...prev, [alertId]: true }));
      setTimeout(() => {
        setSmsSent(prev => ({ ...prev, [alertId]: false }));
      }, 3000);
    };

    return (
      <div className="space-y-6">
        {/* Permission Banner for Analyst */}
        {isAnalyst && (
          <div className="w-full bg-cyan-900/20 border border-cyan-500/30 px-4 py-3 rounded flex items-center gap-3">
              <AlertTriangle className="text-cyan-400" size={20} />
              <div>
                  <div className="text-cyan-400 font-bold text-sm uppercase tracking-wider">ALERTS VIEW MODE</div>
                  <div className="text-cyan-500/70 text-xs font-mono">Read-only access - Cannot acknowledge or manage alerts</div>
              </div>
          </div>
        )}

        {/* Permission Banner for Operator */}
        {isOperator && (
          <div className="w-full bg-emerald-900/20 border border-emerald-500/30 px-4 py-3 rounded flex items-center gap-3">
              <MessageSquare className="text-emerald-400" size={20} />
              <div>
                  <div className="text-emerald-400 font-bold text-sm uppercase tracking-wider">OPERATOR ALERT CENTER</div>
                  <div className="text-emerald-500/70 text-xs font-mono">Full alert management enabled - SMS notifications available</div>
              </div>
          </div>
        )}

        <CyberCard themeMode={themeMode} title="ALERT CENTER" className="h-full flex flex-col">
            <div className="flex gap-4 mb-4">
                 <div className="relative flex-1">
                     <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                     <input type="text" placeholder="Filter alerts by ID, Source, or Severity..." className="w-full bg-black/40 border border-white/10 rounded py-2 pl-10 pr-4 text-sm text-white focus:border-neon-green outline-none" />
                 </div>
                 <CyberButton 
                    themeMode={themeMode} 
                    variant="outline" 
                    locked={!canExport}
                    tooltip={!canExport ? "Export requires Operator or Admin privileges" : ""}
                 >
                    EXPORT LOGS
                 </CyberButton>
            </div>
            <div className="flex-1 overflow-auto rounded border border-white/10">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-gray-400 font-mono text-xs uppercase sticky top-0 bg-black z-10">
                        <tr>
                            <th className="p-3">Status</th>
                            <th className="p-3">Severity</th>
                            <th className="p-3">Message</th>
                            <th className="p-3">Location</th>
                            <th className="p-3">Time</th>
                            <th className="p-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {MOCK_ALERTS.map((alert) => (
                            <tr key={alert.id} className="hover:bg-white/5 transition-colors group">
                                <td className="p-3"><CyberBadge label={alert.status} status={alert.status === 'NEW' ? 'critical' : alert.status === 'ACKNOWLEDGED' ? 'warning' : 'neutral'} /></td>
                                <td className="p-3 font-bold text-xs">{alert.severity}</td>
                                <td className="p-3 text-white">{alert.message}</td>
                                <td className="p-3 text-gray-400 font-mono text-xs">{alert.location}</td>
                                <td className="p-3 text-gray-500 font-mono text-xs">{alert.timestamp}</td>
                                <td className="p-3 text-right">
                                    {canAcknowledge ? (
                                      <div className="flex gap-2 justify-end items-center">
                                        <button 
                                          onClick={() => {
                                            // Acknowledge alert simulation
                                            console.log(`Alert ${alert.id} acknowledged`);
                                          }}
                                          className="text-neon-green hover:underline text-xs uppercase opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                          Acknowledge
                                        </button>
                                        {canSMS && (
                                          <button 
                                            onClick={() => handleSMSAlert(alert.id)}
                                            disabled={smsSent[alert.id]}
                                            className={`text-xs uppercase opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ${
                                              smsSent[alert.id] 
                                                ? 'text-emerald-400' 
                                                : 'text-cyan-400 hover:underline'
                                            }`}
                                            title="Send SMS Alert"
                                          >
                                            <MessageSquare size={12} />
                                            {smsSent[alert.id] ? 'SENT' : 'SMS'}
                                          </button>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-gray-600 text-[10px] uppercase flex items-center gap-1">
                                        <Lock size={10} />
                                        Read Only
                                      </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </CyberCard>
      </div>
    );
  };

  // --- ROUTING LOGIC ---

  if (currentPage === Page.LANDING) {
    return <LandingPage onStart={() => setCurrentPage(Page.AUTH)} />;
  }

  if (currentPage === Page.AUTH) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className={`min-h-screen bg-black text-white font-sans flex overflow-hidden transition-all duration-300 ${isTransitioning ? 'opacity-50' : 'opacity-100'} ${themeMode === 'green' ? 'selection:bg-emerald-500/30' : themeMode === 'blue' ? 'selection:bg-cyan-500/30' : 'selection:bg-amber-500/30'}`}>
      
      {/* ACCESS DENIED MODAL */}
      {accessDeniedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-black border-2 border-red-500 p-8 max-w-md w-full relative shadow-[0_0_50px_rgba(255,0,0,0.2)]">
                  <button onClick={() => { setAccessDeniedModal(false); setDeniedPage(null); }} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X /></button>
                  <AlertOctagon className="w-16 h-16 text-red-500 mx-auto mb-6 animate-pulse" />
                  <h2 className="text-2xl font-bold text-center text-red-500 mb-2 tracking-widest uppercase">Access Denied</h2>
                  <p className="text-center text-gray-400 mb-4">
                      Your current role <span className="text-white font-bold">({userRole})</span> does not have clearance to access this module.
                  </p>
                  {deniedPage && (
                    <p className="text-center text-gray-500 text-sm mb-8 font-mono">
                      Restricted Module: <span className="text-red-400">{deniedPage.replace('_', ' ')}</span>
                    </p>
                  )}
                  <p className="text-center text-gray-500 text-xs mb-8">
                      Please contact your system administrator for elevated privileges.
                  </p>
                  <CyberButton themeMode={themeMode} variant="danger" className="w-full" onClick={() => { setAccessDeniedModal(false); setDeniedPage(null); }}>ACKNOWLEDGE</CyberButton>
              </div>
          </div>
      )}

      {/* ADMIN CONFIRMATION MODAL */}
      {confirmModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-black border-2 border-amber-500 p-8 max-w-md w-full relative shadow-[0_0_50px_rgba(255,184,0,0.2)]">
                  <button onClick={() => setConfirmModal({ show: false, action: '', onConfirm: () => {} })} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X /></button>
                  <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-6 animate-pulse" />
                  <h2 className="text-2xl font-bold text-center text-amber-500 mb-2 tracking-widest uppercase">Admin Confirmation</h2>
                  <p className="text-center text-gray-400 mb-4">
                      You are about to execute: <span className="text-white font-bold">{confirmModal.action}</span>
                  </p>
                  <p className="text-center text-gray-500 text-sm mb-8">
                      This action cannot be undone. Are you sure you want to proceed?
                  </p>
                  <div className="flex gap-3">
                      <CyberButton themeMode={themeMode} variant="outline" className="flex-1" onClick={() => setConfirmModal({ show: false, action: '', onConfirm: () => {} })}>CANCEL</CyberButton>
                      <CyberButton themeMode={themeMode} variant="danger" className="flex-1" onClick={confirmModal.onConfirm}>CONFIRM</CyberButton>
                  </div>
              </div>
          </div>
      )}

      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-black border-r border-white/10 flex flex-col transition-all duration-300 z-20`}>
        <div className="p-6 flex items-center gap-3 border-b border-white/10 h-20">
             <Shield className={`w-8 h-8 ${colors.text} shrink-0`} />
             {isSidebarOpen && <span className="font-bold tracking-widest text-lg animate-in fade-in">SATYA NETRA</span>}
        </div>
        
        <nav className="flex-1 py-6 px-2 overflow-y-auto custom-scrollbar">
            <div className="mb-6">
                {isSidebarOpen && <h3 className="text-xs text-gray-600 font-mono px-4 mb-2 tracking-widest">SURVEILLANCE</h3>}
                <NavItem page={Page.DASHBOARD} icon={Activity} label="DASHBOARD" />
                <NavItem page={Page.LIVE_STREAM} icon={Eye} label="LIVE FEED" />
                <NavItem page={Page.ALERTS} icon={AlertTriangle} label="ALERTS" />
            </div>
            
            <div className="mb-6">
                {isSidebarOpen && <h3 className="text-xs text-gray-600 font-mono px-4 mb-2 tracking-widest">INTELLIGENCE</h3>}
                <NavItem page={Page.MEDIA_UPLOAD} icon={Upload} label="MEDIA FORENSICS" />
                <NavItem page={Page.AI_INSIGHTS} icon={Cpu} label="AI MODELS" />
                <NavItem page={Page.ANALYTICS} icon={BarChart2} label="REPORTS" />
            </div>

            <div>
                {isSidebarOpen && <h3 className="text-xs text-gray-600 font-mono px-4 mb-2 tracking-widest">SYSTEM</h3>}
                <NavItem page={Page.SETTINGS} icon={Settings} label="CONFIGURATION" />
                <NavItem page={Page.ABOUT} icon={Info} label="ABOUT SYSTEM" />
            </div>
        </nav>

        <div className="p-4 border-t border-white/10 bg-white/5 space-y-3">
            <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
                <div className={`w-8 h-8 rounded bg-gray-800 flex items-center justify-center ${colors.text} border border-white/10`}>
                    <User size={16} />
                </div>
                {isSidebarOpen && (
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold truncate">CMD. OPERATOR</div>
                        <RoleBadge role={userRole || UserRole.PUBLIC} />
                    </div>
                )}
                {isSidebarOpen && (
                    <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors" title="Logout">
                        <LogOut size={16} />
                    </button>
                )}
            </div>
            {/* Demo Role Switcher */}
            {isSidebarOpen && userRole && (
                <div className="pt-2 border-t border-white/5">
                    <label className="text-[10px] text-gray-500 font-mono uppercase mb-1 block">DEMO: Switch Role</label>
                    <select 
                        value={userRole}
                        onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                        className="w-full bg-black/50 border border-white/10 p-2 text-xs text-white font-mono focus:border-neon-green outline-none rounded"
                    >
                        {Object.values(UserRole).map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,rgba(20,20,20,1)_0%,rgba(5,5,5,1)_100%)]">
        {/* Background Grids */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>
        
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 bg-black/60 backdrop-blur-md z-10 sticky top-0">
            <div className="flex items-center gap-4">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-400 hover:text-white transition-colors">
                    {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
                <div className="h-6 w-[1px] bg-gray-800"></div>
                <h1 className="text-xl font-bold tracking-wide uppercase flex items-center gap-2">
                    <span className={colors.text}>//</span> {currentPage.replace('_', ' ')}
                </h1>
            </div>

            <div className="flex items-center gap-4">
                 <div className="hidden md:flex items-center bg-black/40 rounded px-3 py-1.5 border border-white/10 focus-within:border-white/30 transition-colors w-64">
                     <Search size={14} className="text-gray-500 mr-2" />
                     <input type="text" placeholder="CMD_SEARCH..." className="bg-transparent border-none outline-none text-sm w-full text-gray-300 placeholder-gray-600 font-mono" />
                 </div>
                 <div className="flex items-center gap-2 px-3 py-1 bg-red-900/20 border border-red-500/30 rounded text-xs text-red-400 font-mono animate-pulse cursor-pointer hover:bg-red-900/30">
                     <Activity size={12} />
                     THREAT LEVEL: HIGH
                 </div>
                 {/* Role Badge - Top Right */}
                 {userRole && (
                   <div className="flex items-center gap-2">
                     <RoleBadge role={userRole} />
                   </div>
                 )}
            </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
             {/* RENDER PAGE BASED ON ROLE & SELECTION */}
             {currentPage === Page.DASHBOARD && (userRole === UserRole.PUBLIC ? <PublicDashboard /> : <DashboardView />)}
             {currentPage === Page.LIVE_STREAM && (
               hasAccess(Page.LIVE_STREAM) ? (
                 <LiveStreamView />
               ) : (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
                   <Lock size={64} className="mb-6 text-red-900" />
                   <h2 className="text-3xl font-bold text-red-700 mb-2 uppercase tracking-widest">Access Restricted</h2>
                   <p className="font-mono text-sm mb-4">Live Stream access requires elevated privileges</p>
                   <p className="text-xs text-gray-600">Your role: <span className="text-white font-bold">{userRole}</span></p>
                   <p className="text-xs text-gray-600 mt-2">Required: OPERATOR or ADMIN</p>
                 </div>
               )
             )}
             {currentPage === Page.MEDIA_UPLOAD && hasAccess(Page.MEDIA_UPLOAD) && <MediaUploadView />}
             {currentPage === Page.AI_INSIGHTS && hasAccess(Page.AI_INSIGHTS) && <AIModelsView />}
             {currentPage === Page.ANALYTICS && hasAccess(Page.ANALYTICS) && <AnalyticsView />}
             {currentPage === Page.ALERTS && hasAccess(Page.ALERTS) && <AlertsView />}
             {currentPage === Page.SETTINGS && hasAccess(Page.SETTINGS) && <SettingsView />}
             {currentPage === Page.ABOUT && hasAccess(Page.ABOUT) && (
               <div className="max-w-4xl mx-auto space-y-6">
                 <CyberCard themeMode={themeMode} title="ABOUT SATYA NETRA">
                   <div className="space-y-6">
                     <div>
                       <h3 className="text-2xl font-bold text-white mb-4">Truth Vision System</h3>
                       <p className="text-gray-400 leading-relaxed mb-4">
                         Satya Netra is an advanced AI-powered digital forensics and surveillance platform designed for 
                         real-time deepfake detection, face analysis, and threat neutralization. Built with defense-grade 
                         security protocols, the system provides multi-layered protection against synthetic media threats.
                       </p>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="p-4 bg-white/5 rounded border border-white/10">
                         <h4 className="font-bold text-white mb-2">Core Features</h4>
                         <ul className="text-sm text-gray-400 space-y-1">
                           <li>• Real-time deepfake detection</li>
                           <li>• Live stream monitoring</li>
                           <li>• Media forensic analysis</li>
                           <li>• AI model management</li>
                         </ul>
                       </div>
                       <div className="p-4 bg-white/5 rounded border border-white/10">
                         <h4 className="font-bold text-white mb-2">Security Levels</h4>
                         <ul className="text-sm text-gray-400 space-y-1">
                           <li>• Public: Basic image scanning</li>
                           <li>• Analyst: Read-only monitoring</li>
                           <li>• Operator: Stream control</li>
                           <li>• Admin: Full system access</li>
                         </ul>
                       </div>
                     </div>
                     <div className="pt-4 border-t border-white/10">
                       <p className="text-xs text-gray-500 font-mono">
                         System Version: 4.2.1 | Build: 2024.10.24 | Status: OPERATIONAL
                       </p>
                     </div>
                   </div>
                 </CyberCard>
               </div>
             )}
             
             {/* Fallback for other pages */}
             {!hasAccess(currentPage) && currentPage !== Page.DASHBOARD && currentPage !== Page.ABOUT && (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50 animate-in zoom-in-95">
                     <Lock size={64} className="mb-6 text-red-900" />
                     <h2 className="text-3xl font-bold text-red-700 mb-2 uppercase tracking-widest">Security Lockout</h2>
                     <p className="font-mono text-sm">Clearance Level Insufficient for Module: {currentPage}</p>
                 </div>
             )}
        </div>
      </main>
    </div>
  );
}

export default App;