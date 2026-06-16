import React, { useState, useEffect } from 'react';
import { SceneId, TransitionType } from '../types';
import { Flame, Sparkles, Layers, Terminal, Compass, Zap, Shield, ChevronRight, Menu, X, Hammer } from 'lucide-react';

interface DashboardLayoutProps {
  currentScene: SceneId;
  onNavigate: (target: SceneId, transitionOverride?: TransitionType) => void;
  children: React.ReactNode;
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
}

export default function DashboardLayout({ currentScene, onNavigate, children, user, onLogin, onLogout }: DashboardLayoutProps) {
  const [time, setTime] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Determine transition types for sidebar items based on current screen to match navigation spec
  const getSidebarNavConfig = (target: SceneId): { scene: SceneId; label: string; sub: string; icon: React.ReactNode } => {
    switch (target) {
      case 'scene02':
        return {
          scene: 'scene02',
          label: 'ROADMAP',
          sub: 'AI QUEST HUB',
          icon: <Layers className="w-5 h-5 text-primary" />,
        };
      case 'scene03':
        return {
          scene: 'scene03',
          label: 'FORGE',
          sub: 'SKILL EMBLEMS',
          icon: <Flame className="w-5 h-5 text-primary-container animate-pulse" />,
        };
      case 'scene04':
        return {
          scene: 'scene04',
          label: 'ASCEND',
          sub: 'ALIGN & COMPLETE',
          icon: <Sparkles className="w-5 h-5 text-secondary" />,
        };
      default:
        return {
          scene: 'scene02',
          label: 'ROADMAP',
          sub: 'AI QUEST HUB',
          icon: <Layers className="w-5 h-5 text-primary" />,
        };
    }
  };

  const handleSidebarClick = (target: SceneId) => {
    // Exact spec transitions
    if (currentScene === 'scene02') {
      if (target === 'scene02') onNavigate('scene02', 'none');
      else if (target === 'scene03') onNavigate('scene03', 'push');
      else if (target === 'scene04') onNavigate('scene04', 'push');
    } else if (currentScene === 'scene03') {
      if (target === 'scene02') onNavigate('scene02', 'push_back');
      else if (target === 'scene03') onNavigate('scene03', 'none');
      else if (target === 'scene04') onNavigate('scene04', 'push');
    } else if (currentScene === 'scene04') {
      if (target === 'scene02') onNavigate('scene02', 'push_back');
      else if (target === 'scene03') onNavigate('scene03', 'push_back');
      else if (target === 'scene04') onNavigate('scene04', 'none');
    }
    setIsSidebarOpen(false);
  };

  const handleHeaderClick = (target: SceneId) => {
    // Header SCENE 01 / SCENE 02 tags go back/to scene via push_back
    onNavigate(target, 'push_back');
  };

  const navItems: SceneId[] = ['scene02', 'scene03', 'scene04'];

  return (
    <div className="min-h-screen bg-surface-container-lowest flex flex-col relative font-sans select-none overflow-hidden">
      {/* Background visual grain and layout scanning lines */}
      <div className="film-grain" />
      <div className="grain-overlay" />
      <div className="scanning-line" />

      {/* Top Header */}
      <header className="h-16 border-b border-outline-variant bg-[#0e0e0e]/90 flex items-center justify-between px-4 sm:px-6 z-40 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 md:hidden border border-outline-variant text-on-surface hover:border-primary transition-all duration-300"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-primary-container animate-pulse rounded-none" />
            <span className="font-display-hero text-2xl tracking-wider text-on-surface uppercase">
              SKILL<span className="text-primary-container">FORGE</span>
            </span>
          </div>
          <span className="hidden sm:inline text-[10px] font-mono p-1 border border-outline-variant/30 text-outline px-2 bg-surface-container-low">
            [SYS.DECK_01]
          </span>
        </div>

        {/* Header navigation anchors fulfilling specific xpath rules */}
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="flex items-center gap-3 sm:gap-5 font-mono text-xs text-outline font-bold">
            {/* SCENE 01 LINK */}
            <a 
              href="#"
              onClick={(e) => { e.preventDefault(); handleHeaderClick('scene01'); }}
              className={`hover:text-primary transition-colors duration-300 ${currentScene === 'scene01' ? 'text-primary border-b-2 border-primary pb-1' : ''}`}
            >
              SCENE 01
            </a>

            {/* SCENE 02 LINK */}
            <a 
              href="#"
              onClick={(e) => { e.preventDefault(); handleHeaderClick('scene02'); }}
              className={`hover:text-primary transition-colors duration-300 ${currentScene === 'scene02' ? 'text-primary border-b-2 border-primary pb-1' : ''}`}
            >
              SCENE 02
            </a>
          </nav>

          <div className="h-4 w-[1px] bg-outline-variant" />

          {/* Time & Glow metrics */}
          <div className="font-mono text-[11px] text-right hidden xs:block">
            <div className="text-on-surface-variant font-bold">{time}</div>
            <div className="text-outline text-[9px] tracking-widest">[SYSTEM.SYNC]</div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 flex relative">
        {/* Persistent Desktop Sidebar */}
        <aside className={`
          fixed inset-y-16 left-0 w-64 border-r border-outline-variant bg-[#111111] z-30 transform transition-transform duration-350 ease-in-out md:translate-x-0 md:static md:h-auto
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="h-full flex flex-col justify-between p-4 font-sans select-none">
            
            {/* User Archetype Profile */}
            <div>
              {user ? (
                <div className="space-y-2">
                  <div className="border border-outline-variant p-3 bg-surface-container-low flex items-center gap-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-12 h-12 bg-primary-container/5 transform rotate-45 translate-x-6 -translate-y-6 pointer-events-none" />
                    
                    {/* User display picture */}
                    <div className="w-10 h-10 border border-primary-container bg-surface-container flex items-center justify-center relative overflow-hidden select-none shrink-0">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.displayName || 'User'} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="text-primary-container font-mono text-xs font-bold">
                          {user.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'US'}
                        </span>
                      )}
                      <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-[9px] font-mono text-outline uppercase tracking-wider leading-none mb-0.5">[DISCIPLE_CONNECTED]</div>
                      <div className="text-xs font-bold text-[#e4e2e1] uppercase tracking-wide truncate">
                        {user.displayName || 'MASTERY STUDENT'}
                      </div>
                      <div className="text-[9px] font-mono text-outline truncate">
                        {user.email}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onLogout}
                    className="w-full py-1.5 border border-red-500/45 bg-red-950/15 text-red-400 font-mono text-[9px] hover:bg-red-500/10 cursor-pointer font-bold uppercase tracking-wider block text-center"
                  >
                    Disconnect Profile
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="border border-outline-variant/60 p-3 bg-surface-container-low flex flex-col gap-2 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-12 h-12 bg-primary-container/5 transform rotate-45 translate-x-6 -translate-y-6 pointer-events-none" />
                    <p className="text-[10px] font-mono text-outline leading-normal uppercase">
                      [GUEST_MODE] Sync roadmaps & XP metrics securely in the cloud.
                    </p>
                    <button
                      onClick={onLogin}
                      className="w-full py-2 border-2 border-primary bg-primary text-black font-mono text-[10px] hover:bg-transparent hover:text-primary transition-all cursor-pointer font-bold uppercase tracking-wider block text-center"
                    >
                      Connect with Google
                    </button>
                  </div>
                </div>
              )}

              {/* Status block */}
              <div className="mt-2 border border-outline-variant/50 p-2 bg-[#0e0e0e] flex items-center justify-between text-[9px] font-mono">
                <span className="text-outline">CLOUD METRICS:</span>
                <span className="text-primary-container font-bold flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 ${user ? 'bg-green-500' : 'bg-primary-container'} animate-pulse rounded-full`} />
                  {user ? '[SYNC_ACTIVE]' : '[LOCAL_ONLY]'}
                </span>
              </div>

              {/* Sidebar Navigation - Triggering targeted xpaths */}
              <nav className="mt-8 space-y-2">
                <div className="text-[10px] font-mono text-outline tracking-widest mb-2 uppercase">[SECTOR DIRECTORY]</div>
                
                {navItems.map((sceneId) => {
                  const cfg = getSidebarNavConfig(sceneId);
                  const isActive = currentScene === sceneId;

                  return (
                    <button
                      key={sceneId}
                      onClick={() => handleSidebarClick(sceneId)}
                      className={`
                        w-full border p-3 flex items-center gap-3 transition-all duration-300 text-left relative group
                        ${isActive 
                          ? 'bg-surface-container border-primary shadow-[inset_0_0_8px_rgba(255,181,158,0.1)] text-on-surface' 
                          : 'bg-[#151515] border-outline-variant/60 text-outline hover:border-outline hover:text-on-surface'
                        }
                      `}
                    >
                      {/* Active indicator bar */}
                      {isActive && (
                        <div className="absolute top-0 bottom-0 left-0 w-[4px] bg-primary-container" />
                      )}

                      {cfg.icon}

                      <div className="flex-1 min-w-0 font-sans">
                        {/* Target standard xpath with span */}
                        <div className="text-sm font-bold tracking-wider leading-none">
                          <span className={`${isActive ? 'text-primary' : 'text-on-surface'}`}>
                            {cfg.label}
                          </span>
                        </div>
                        <div className="text-[9px] font-mono text-outline tracking-wider mt-1 uppercase">
                          {cfg.sub}
                        </div>
                      </div>

                      <ChevronRight className={`
                        w-4 h-4 opacity-50 transition-transform duration-300
                        ${isActive ? 'translate-x-1 opacity-100 text-primary' : 'group-hover:translate-x-0.5'}
                      `} />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Core telemetry details (Architectural Honesty - keep it minimal and real) */}
            <div className="border border-outline-variant/40 bg-surface-container-lowest/80 p-3 mt-4">
              <div className="text-[9px] font-mono text-outline leading-normal uppercase">
                <div>PROTOTYPE GRID // VER 1.25</div>
                <div className="text-primary-container">COORDS: X-180 // Y-301</div>
                <div>SECURE bluePRINT CONTEXT ACTIVE</div>
              </div>
            </div>

          </div>
        </aside>

        {/* Backdrop for mobile layout */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 top-16 bg-black/80 md:hidden z-20 backdrop-blur-xs"
          />
        )}

        {/* Primary Content Window */}
        <main className="flex-1 overflow-y-auto bg-surface-container-lowest relative flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}
