import React, { useEffect, useState } from 'react';
import { SceneId, TransitionType } from '../types';
import { 
  Sparkles, 
  Terminal, 
  Compass, 
  Flame, 
  Trophy, 
  FolderOpen, 
  ArrowRight,
  Video,
  Mic,
  Palette,
  Dumbbell,
  Music,
  TrendingUp,
  Code,
  Zap
} from 'lucide-react';

interface VoidSceneProps {
  onNavigate: (target: SceneId, transitionOverride?: TransitionType) => void;
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
}

export default function VoidScene({ onNavigate, user, onLogin, onLogout }: VoidSceneProps) {
  const [glitchCoords, setGlitchCoords] = useState<{ x: string; y: string }>({ x: '35.45', y: '129.80' });

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchCoords({
        x: (Math.random() * 100).toFixed(2),
        y: (Math.random() * 500).toFixed(2),
      });
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSelectSkillAndStart = (skillName: string) => {
    localStorage.setItem('skillforge_active_skill', skillName);
    onNavigate('scene02', 'push');
  };

  const skillCategories = [
    { name: 'Video Editing', sub: 'Pacing & Transitions', desc: 'Master cutgrammar, audio ducking, and motion pacing.', icon: <Video className="w-5 h-5 text-primary-container" /> },
    { name: 'Public Speaking', sub: 'Audience Connection', desc: 'Build voice resonance, projection, and dynamic cadence.', icon: <Mic className="w-5 h-5 text-[#ff571a]" /> },
    { name: 'Graphic Design', sub: 'Visual Balance', desc: 'Hone typography, negative space, and contrast grids.', icon: <Palette className="w-5 h-5 text-primary" /> },
    { name: 'Fitness', sub: 'Physical Conditioning', desc: 'Track progressive resistance and training parameters.', icon: <Dumbbell className="w-5 h-5 text-secondary" /> },
    { name: 'Guitar', sub: 'Muscle Coordination', desc: 'Crystallize rhythmic strum loops and core string grammar.', icon: <Music className="w-5 h-5 text-primary-container" /> },
    { name: 'Sales', sub: 'Influence & Conversion', desc: 'Deconstruct negotiation curves and client discovery loops.', icon: <TrendingUp className="w-5 h-5 text-[#ff571a]" /> },
    { name: 'Coding', sub: 'Syntactic Logic', desc: 'Practice logical algorithms and structural compilation.', icon: <Code className="w-5 h-5 text-primary" /> },
  ];

  return (
    <div className="w-full min-h-screen bg-[#060606] text-on-surface flex flex-col justify-between p-6 sm:p-12 relative overflow-y-auto select-none font-sans">
      {/* Absolute ambient atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,87,26,0.03)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-10 left-10 w-24 h-[1px] bg-outline-variant/30 pointer-events-none" />
      <div className="absolute top-10 left-10 w-[1px] h-24 bg-outline-variant/30 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-24 h-[1px] bg-outline-variant/30 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[1px] h-24 bg-outline-variant/30 pointer-events-none" />
      
      {/* Top right Auth connector */}
      <div className="absolute top-6 right-6 z-30 flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-2 border border-outline-variant/40 bg-[#0e0e0e]/85 p-1.5 px-3 backdrop-blur-md rounded-none shadow-[0_0_8px_rgba(255,255,255,0.02)]">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            <span className="font-mono text-[9px] text-[#e4e2e1] truncate max-w-[120px] uppercase font-bold tracking-wider">
              {user.displayName || 'Authorized'}
            </span>
            <button
              onClick={onLogout}
              className="font-mono text-[9px] text-red-400 hover:text-red-300 ml-1.5 underline uppercase cursor-pointer"
            >
              [Sign Out]
            </button>
          </div>
        ) : (
          <button
            onClick={onLogin}
            className="flex items-center gap-1.5 font-mono text-[9px] border border-primary/50 hover:border-primary text-primary hover:text-primary-container px-3 py-1.5 bg-[#0e0e0e]/80 backdrop-blur-md cursor-pointer uppercase transition-all duration-300"
          >
            <span className="w-1.5 h-1.5 bg-primary rounded-none animate-pulse" />
            Connect Google
          </button>
        )}
      </div>

      {/* Running lines or telemetry */}
      <div className="absolute top-12 right-12 font-mono text-[9px] text-outline/40 space-y-1 block md:block hidden">
        <div>SYS_ADDR: 0x000F83A</div>
        <div>TIME_REMAIN: INFINITE</div>
        <div>PLATFORM_STATE: OPERATIONAL</div>
      </div>

      <div className="absolute bottom-12 left-12 font-mono text-[9px] text-outline/40 block md:block hidden">
        <div>LAT_Y // {glitchCoords.y}</div>
        <div>LONG_X // {glitchCoords.x}</div>
      </div>

      {/* Header labels */}
      <div className="z-10 self-start">
        <span className="font-mono text-xs border border-outline-variant/50 p-1 px-3 bg-surface-container-lowest/80 text-outline leading-none">
          [SYSTEM.INIT_SKILLFORGE]
        </span>
      </div>

      {/* Monumental Cinematic Brutalist Titles & Hero */}
      <div className="my-auto space-y-12 z-10 max-w-5xl py-12">
        <div className="space-y-4">
          <div className="h-[2px] w-24 bg-primary-container" />
          <h1 className="font-display-hero text-5xl sm:text-7xl md:text-8xl tracking-[0.03em] uppercase leading-none text-outline-variant/30 hover:text-on-surface transition-colors duration-700 monolithic-text select-none">
            SKILLFORGE
          </h1>
          <div className="font-mono text-[10px] text-primary-container tracking-widest uppercase">
            AI-POWERED SKILL MASTERY PLATFORM // RPG SYSTEM
          </div>
        </div>

        {/* Hero Section */}
        <div className="space-y-6">
          <h2 className="font-display-hero text-4xl sm:text-6xl md:text-7xl tracking-wide uppercase leading-none text-on-surface select-none">
            MASTER ANY SKILL
          </h2>
          
          <p className="font-sans text-lg sm:text-xl text-on-surface-variant max-w-3xl leading-relaxed font-semibold">
            Transform any goal into a structured learning journey with AI-generated roadmaps, quests, XP progression, and personalized mentorship.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => onNavigate('scene02', 'push')}
              className="px-6 py-3 border-2 border-primary bg-primary text-on-primary font-bold hover:bg-transparent hover:text-primary transition-all duration-300 shadow-md font-mono text-sm tracking-wider cursor-pointer uppercase"
            >
              Start Your Journey
            </button>
            <button
              onClick={() => onNavigate('scene02', 'push')}
              className="px-6 py-3 border-2 border-[#ff571a] bg-transparent text-[#ff571a] font-bold hover:bg-[#ff571a] hover:text-on-primary transition-all duration-300 font-mono text-sm tracking-wider cursor-pointer uppercase"
            >
              Explore Demo
            </button>
          </div>
        </div>

        {/* Brand Vibe - Duolingo + RPG + AI Mentor */}
        <div className="border border-outline-variant/60 bg-surface-container-lowest/40 p-4 max-w-2xl font-mono text-xs text-outline leading-relaxed flex items-center gap-3">
          <Zap className="w-5 h-5 text-primary-container shrink-0" />
          <span>
            <b>SKILLFORGE APPROACH:</b> Feels like <span className="text-secondary font-bold">Duolingo + RPG Progression + AI Mentor</span>. Learn anything step-by-step with real-time feedback.
          </span>
        </div>

        {/* HIGHLY VISIBLE PRODUCT FLOW SECTION NEAR THE TOP */}
        <div className="space-y-4 pt-4">
          <h3 className="font-mono text-xs font-bold text-outline uppercase tracking-wider">// CORE MASTERY PROGRESSION PIPELINE</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[
              { num: '01', title: 'Choose a skill', text: 'Select any category or input your personal master goal.', focusColor: 'border-primary' },
              { num: '02', title: 'Generate AI Roadmap', text: 'Instantly build custom 5-node blueprints tailored for you.', focusColor: 'border-primary-container' },
              { num: '03', title: 'Complete Quests', text: 'Execute active practice trials in the real world.', focusColor: 'border-[#ff571a]' },
              { num: '04', title: 'Earn XP', text: 'Increase daily practice streaks and level up rank attributes.', focusColor: 'border-secondary' },
              { num: '05', title: 'Reach Mastery', text: 'Solidify records and lock trophies in your permanent Vault.', focusColor: 'border-outline' },
            ].map((step, idx) => (
              <div key={idx} className={`border border-outline-variant bg-black/40 p-4 relative flex flex-col justify-between min-h-[140px] group hover:border-on-surface/40 transition-colors`}>
                <div className="absolute top-0 right-0 w-1 h-1 bg-[#ff571a]" />
                <div>
                  <div className="font-mono text-[10px] text-primary mb-1">[{step.num}] STEP</div>
                  <h4 className="font-display text-sm uppercase text-on-surface font-black tracking-wide leading-tight group-hover:text-primary transition-colors">{step.title}</h4>
                  <p className="text-[10px] text-outline mt-1.5 leading-snug">{step.text}</p>
                </div>
                {idx < 4 && (
                  <div className="absolute right-[-10px] top-[calc(50%-10px)] z-20 text-primary-container hidden sm:block">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* VISUAL EXAMPLES OF DIFFERENT SKILL CATEGORIES */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold text-outline uppercase tracking-wider">// EXPLORE SKILL CATEGORIES (CLICK TO START DEMO DIRECTLY)</h3>
            <span className="font-mono text-[9px] text-[#ff571a] shrink-0 animate-pulse">// INTERACTIVE PRESETS</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {skillCategories.map((cat, idx) => (
              <div 
                key={idx}
                onClick={() => handleSelectSkillAndStart(cat.name)}
                className="border border-outline-variant bg-[#111111]/80 p-4 flex flex-col justify-between min-h-[160px] cursor-pointer hover:border-primary hover:bg-[#1a1210] transition-all duration-300 relative group"
              >
                <div className="absolute top-1 right-1 opacity-20 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-3 h-3 text-[#ff571a]" />
                </div>
                
                <div className="bg-black/60 p-2.5 w-10 h-10 flex items-center justify-center border border-outline-variant/60 group-hover:border-primary transition-colors">
                  {cat.icon}
                </div>

                <div className="mt-4">
                  <h4 className="font-display text-sm text-on-surface font-bold uppercase leading-tight group-hover:text-primary transition-colors">{cat.name}</h4>
                  <div className="text-[9px] font-mono text-primary-container leading-none uppercase mt-1">{cat.sub}</div>
                  <p className="text-[10px] text-outline mt-2 leading-relaxed line-clamp-2">{cat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Right Clickable Triggers - Fulfilling specific xpath '//p[contains(text(), "WAIT FOR THE SPARK...")]' */}
      <div className="flex justify-end items-end z-10 pt-6">
        <div className="group cursor-pointer max-w-xs text-right border border-outline-variant p-4 bg-surface-container-lowest/90 hover:border-primary-container shadow-md transition-all duration-300 relative">
          <div className="absolute top-0 right-0 w-2 h-2 bg-primary-container" />
          <div className="flex items-center gap-2 justify-end mb-1">
            <span className="w-1.5 h-1.5 bg-primary-container rounded-none animate-ping" />
            <span className="font-mono text-[9px] text-outline uppercase tracking-wider">SKILL SEED INITIATOR</span>
          </div>
          
          <p 
            onClick={() => onNavigate('scene02', 'push')}
            className="font-display-hero text-2xl sm:text-3xl tracking-widest text-primary-container animate-pulse group-hover:text-primary transition-colors duration-300 uppercase leading-none"
          >
            WAIT FOR THE SPARK...
          </p>

          <div className="text-[9px] font-mono text-outline/65 mt-2 max-w-[240px] ml-auto leading-normal">
            CLICK TO INITIATE A DYNAMIC AI AWAKENING PROTOCOL.
          </div>
        </div>
      </div>
    </div>
  );
}
