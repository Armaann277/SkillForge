import React, { useState, useEffect, useRef } from 'react';
import { SceneId, TransitionType, SkillNode } from '../types';
import SearchInput from './SearchInput';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  HelpCircle, 
  Activity, 
  Zap, 
  CheckCircle, 
  Terminal, 
  Compass, 
  BookOpen, 
  Flame, 
  Trophy, 
  LineChart, 
  FolderOpen, 
  Send, 
  User, 
  Award, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface QuestNotification {
  id: string;
  questName: string;
  xpEarned: number;
  willpowerEarned: number;
  message: string;
  isLevelUp: boolean;
  newLevel?: string;
  streakDays?: number;
}

interface AwakeningSceneProps {
  onNavigate: (target: SceneId, transitionOverride?: TransitionType) => void;
  skillNodes: SkillNode[];
  onToggleSkillNode: (id: string) => void;
  willpower: number;
  onModifyWillpower: (val: number) => void;
  user?: any;
}

export default function AwakeningScene({ 
  onNavigate, 
  skillNodes, 
  onToggleSkillNode,
  willpower,
  onModifyWillpower,
  user
}: AwakeningSceneProps) {
  // SkillForge Core RPG State
  const [currentSkill, setCurrentSkill] = useState<string>('Video Editing');
  const [currentQuest, setCurrentQuest] = useState<string>('Master Transitions');
  const [level, setLevel] = useState<string>('Apprentice');
  const [xp, setXp] = useState<number>(340);
  const [streak, setStreak] = useState<number>(7);
  
  // Custom generated roadmaps
  const [roadmapNodes, setRoadmapNodes] = useState<SkillNode[]>([]);
  const [skillInput, setSkillInput] = useState<string>('');
  const [isLoadingRoadmap, setIsLoadingRoadmap] = useState<boolean>(false);
  
  // Real-time Quest Completion notifications
  const [questNotifications, setQuestNotifications] = useState<QuestNotification[]>([]);

  // Automatically cycle/dismiss quest notifications
  useEffect(() => {
    if (questNotifications.length > 0) {
      const activeId = questNotifications[0].id;
      const timer = setTimeout(() => {
        setQuestNotifications(prev => prev.filter(n => n.id !== activeId));
      }, 5500);
      return () => clearTimeout(timer);
    }
  }, [questNotifications]);
  
  // Active dashboard view selection (the 6 system cards)
  const [activeSystemCard, setActiveSystemCard] = useState<string>('roadmap');
  const [pathwaySubTab, setPathwaySubTab] = useState<'roadmap' | 'resources'>('roadmap');

  // Forgey Mentor Chat state
  const [chatInput, setChatInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<Array<{ from: 'user' | 'forgey'; text: string; time: string }>>([
    { 
      from: 'forgey', 
      text: "SYSTEM ONLINE. I am Forgey, your AI Mentor. I don't trade in false metrics. You want to master Video Editing? Focus on the cut transitions first. What blockade are we dissolving today?", 
      time: '12:00:00' 
    }
  ]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat terminal
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const generatePrebuiltRoadmap = (skill: string) => {
    setCurrentSkill(skill);
    const nodes: SkillNode[] = [
      { id: 'rm-1', name: `Theory: ${skill} Grammar`, category: 'logic', description: 'Crystallize key theoretical rules, core terminology, and cognitive frameworks.', active: true, intensity: 85, quest: 'Draft a 1-page design cheat sheet summarizing professional frameworks.' },
      { id: 'rm-2', name: `${skill} Rhythmic Loops`, category: 'agency', description: 'Deconstruct complex work into simple patterns and perform 20 rapid mechanical loops.', active: false, intensity: 50, quest: 'Complete a continuous 15-minute challenge to hone muscle reflexes.' },
      { id: 'rm-3', name: `Aesthetic Contrast Controls`, category: 'aesthetic', description: 'Define structural pacing, balance negative space, and introduce severe stylistic contrast.', active: false, intensity: 70, quest: 'Produce a draft highlight and review your contrast limits with pristine pacing.' },
      { id: 'rm-4', name: `Access Channels Discovery`, category: 'network', description: 'Distribute intermediate capsule works outwards to test raw industry channels.', active: false, intensity: 30, quest: 'Upload a 1-minute capsule demonstration to a public reviewing channel.' },
      { id: 'rm-5', name: `Pinnacle Master Execution`, category: 'logic', description: 'Synthesize your attributes into a comprehensive master work under time constraints.', active: false, intensity: 90, quest: 'Deliver an advanced portfolio capstone showing technical and design fluency.' }
    ];
    setRoadmapNodes(nodes);
    setCurrentQuest(nodes[0].quest || 'Initial Foundation Check');
  };

  // 1. Cloud progression state retriever
  useEffect(() => {
    if (!user) {
      // Offline fallback state triggers
      const savedSkill = localStorage.getItem('skillforge_active_skill');
      if (savedSkill) {
        generatePrebuiltRoadmap(savedSkill);
        localStorage.removeItem('skillforge_active_skill');
      } else {
        generatePrebuiltRoadmap('Video Editing');
      }
      setXp(340);
      setLevel('Apprentice');
      setStreak(7);
      setChatHistory([
        { 
          from: 'forgey', 
          text: "SYSTEM ONLINE. I am Forgey, your AI Mentor. I don't trade in false metrics. You want to master Video Editing? Focus on the cut transitions first. What blockade are we dissolving today?", 
          time: '12:00:00' 
        }
      ]);
      return;
    }

    const loadUserData = async () => {
      try {
        const docRef = doc(db, 'user_roadmaps', user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.roadmapNodes) setRoadmapNodes(data.roadmapNodes);
          if (data.currentSkill) setCurrentSkill(data.currentSkill);
          if (data.currentQuest) setCurrentQuest(data.currentQuest);
          if (data.xp !== undefined) setXp(data.xp);
          if (data.level) setLevel(data.level);
          if (data.streak !== undefined) setStreak(data.streak);
          if (data.chatHistory) setChatHistory(data.chatHistory);
        } else {
          const savedSkill = localStorage.getItem('skillforge_active_skill') || 'Video Editing';
          generatePrebuiltRoadmap(savedSkill);
        }
      } catch (err) {
        console.error("Cloud parameters load error:", err);
      }
    };
    loadUserData();
  }, [user]);

  // 2. Automatically sync state updates to cloud
  useEffect(() => {
    if (!user || roadmapNodes.length === 0) return;

    const autoSaveState = async () => {
      try {
        const docRef = doc(db, 'user_roadmaps', user.uid);
        await setDoc(docRef, {
          roadmapNodes,
          currentSkill,
          currentQuest,
          xp,
          level,
          streak,
          chatHistory,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error("Cloud synchronization mismatch error:", err);
      }
    };

    const timer = setTimeout(autoSaveState, 850);
    return () => clearTimeout(timer);
  }, [roadmapNodes, currentSkill, currentQuest, xp, level, streak, chatHistory, user]);

  // Triggers generating a roadmap from the API
  const handleGenerateRoadmap = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const targetedSkill = skillInput.trim();
    if (!targetedSkill) return;

    setIsLoadingRoadmap(true);
    setSkillInput('');
    setCurrentSkill(targetedSkill);
    
    // Add temporary loading indicator
    setChatHistory(prev => [
      ...prev,
      { from: 'forgey', text: `[SYS] RETRIEVING bluePRINT ENGINES FOR "${targetedSkill.toUpperCase()}". STAND BY.`, time: new Date().toLocaleTimeString() }
    ]);

    try {
      const response = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillName: targetedSkill })
      });
      const data = await response.json();
      if (data.roadmap && Array.isArray(data.roadmap)) {
        // Map server results to local Client roadmap node schema
        const mapped: SkillNode[] = data.roadmap.map((item: any, index: number) => ({
          id: item.id || `rm-${index+1}`,
          name: item.name,
          category: (['logic', 'aesthetic', 'agency', 'network'].includes(item.category) ? item.category : 'logic') as any,
          description: item.description,
          active: index === 0, // set first node active by default
          intensity: item.intensity || 50,
          quest: item.quest || 'Conduct a standard mastery trial'
        }));
        setRoadmapNodes(mapped);
        setCurrentQuest(mapped[0].quest || 'Fulfill the foundations');
        
        // Notify user via Forgey
        setChatHistory(prev => [
          ...prev,
          { 
            from: 'forgey', 
            text: `ROADMAP LOADED AND DEPLOYED. I have generated a custom master pipeline for ${targetedSkill.toUpperCase()}. Your primary quest is: ${mapped[0].quest}. Tap the node graph parameters to study the trajectory.`, 
            time: new Date().toLocaleTimeString() 
          }
        ]);
        setActiveSystemCard('roadmap');
      }
    } catch (err) {
      console.error("Roadmap generation failed, fallback to local blueprint:", err);
      generatePrebuiltRoadmap(targetedSkill);
    } finally {
      setIsLoadingRoadmap(false);
    }
  };

  // Triggers asking Forgey things
  const handleSendToForgey = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = chatInput.trim();
    if (!message) return;

    const timeStr = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setChatHistory(prev => [...prev, { from: 'user', text: message, time: timeStr }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: chatHistory })
      });
      const data = await response.json();
      setChatHistory(prev => [
        ...prev, 
        { 
          from: 'forgey', 
          text: data.reply || "NO RESPONSE RECEIVED COMPATIBLE FROM ENGINE.", 
          time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          sources: data.sources || []
        }
      ]);
    } catch (err) {
      console.error("Failed to query mentor:", err);
      // fallback reply
      setTimeout(() => {
        setChatHistory(prev => [
          ...prev,
          { 
            from: 'forgey', 
            text: `[SYS_WARN] Network signal distorted. Offline response: Concentrate entirely on repeating mechanical loops. Dedication beats fleeting motivation twice out of twice.`, 
            time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
          }
        ]);
      }, 1000);
    } finally {
      setIsTyping(false);
    }
  };

  const handleToggleRoadmapNode = (id: string) => {
    setRoadmapNodes(prev =>
      prev.map(node => {
        if (node.id === id) {
          const newActive = !node.active;
          if (newActive) {
            // Give XP and willpower on node activated
            const nodeXp = 35;
            const nodeWillpower = 12;
            setXp(x => x + nodeXp);
            onModifyWillpower(Math.min(100, willpower + nodeWillpower));
            setCurrentQuest(node.quest || 'Complete the level trial');
            
            // Log in the chat as system notice
            setChatHistory(curr => [
              ...curr,
              { from: 'forgey', text: `[SYS] BLUEPRINT CONDUIT IGNITED: "${node.name.toUpperCase()}". +35 XP BONUS EARNED. XP EARNED PROGRESS ACCUMULATED. Current Quest updated: "${node.quest}"`, time: new Date().toLocaleTimeString() }
            ]);

            // Trigger animation notification
            const newNotif: QuestNotification = {
              id: `node-${Date.now()}`,
              questName: node.name,
              xpEarned: nodeXp,
              willpowerEarned: nodeWillpower,
              message: `BLUEPRINT CONDUIT IGNITED! Activated the master roadmap parameters successfully.`,
              isLevelUp: false
            };
            setQuestNotifications(prev => [...prev, newNotif]);
          }
          return { ...node, active: newActive };
        }
        return node;
      })
    );
  };

  const completeActiveQuest = () => {
    const xpReward = 80;
    const willpowerReward = 25;
    
    setXp(x => x + xpReward);
    onModifyWillpower(Math.min(100, willpower + willpowerReward));
    setStreak(s => s + 1);
    
    // level up progression calculation
    const willLevelUp = (xp + xpReward >= 500 && level === 'Apprentice');
    
    if (willLevelUp) {
      setLevel('Forge Tactician');
      setChatHistory(curr => [
        ...curr,
        { from: 'forgey', text: `[LEVEL UP] ARCHETYPE ASCENSION: You have risen from apprentice. Welcome to level: FORGE TACTICIAN. Keep generating roadmaps to refine your core attributes!`, time: new Date().toLocaleTimeString() }
      ]);
    } else {
      setChatHistory(curr => [
        ...curr,
        { from: 'forgey', text: `[QUEST RESOLVED] FULFILLED: "${currentQuest}". Earned +80 XP and increased daily streak to ${streak + 1} days!`, time: new Date().toLocaleTimeString() }
      ]);
    }

    // Trigger high-fidelity animation notification
    const newNotif: QuestNotification = {
      id: `quest-${Date.now()}`,
      questName: currentQuest,
      xpEarned: xpReward,
      willpowerEarned: willpowerReward,
      message: willLevelUp 
        ? `LEVEL UP! ASCENSION FROM APPRENTICE LEVEL!` 
        : `EXCELLENT WORK! Quest parameters successfully executed. Your cognitive mastery has increased.`,
      isLevelUp: willLevelUp,
      newLevel: willLevelUp ? 'Forge Tactician' : undefined,
      streakDays: streak + 1
    };
    
    setQuestNotifications(prev => [...prev, newNotif]);
  };

  const completeSideQuest = (title: string, xpReward: number, willpowerReward: number) => {
    setXp(x => x + xpReward);
    onModifyWillpower(Math.min(100, willpower + willpowerReward));
    
    // Check if level up occurred
    const willLevelUp = (xp + xpReward >= 500 && level === 'Apprentice');
    
    if (willLevelUp) {
      setLevel('Forge Tactician');
      setChatHistory(curr => [
        ...curr,
        { from: 'forgey', text: `[LEVEL UP] ARCHETYPE ASCENSION: You have risen from apprentice. Welcome to level: FORGE TACTICIAN. Keep generating roadmaps to refine your core attributes!`, time: new Date().toLocaleTimeString() }
      ]);
    } else {
      setChatHistory(curr => [
        ...curr,
        { from: 'forgey', text: `[QUEST RESOLVED] FULFILLED SIDE QUEST: "${title}". Earned +${xpReward} XP.`, time: new Date().toLocaleTimeString() }
      ]);
    }

    // Trigger high-fidelity animation notification
    const newNotif: QuestNotification = {
      id: `quest-${Date.now()}`,
      questName: title,
      xpEarned: xpReward,
      willpowerEarned: willpowerReward,
      message: willLevelUp 
        ? `LEVEL UP! ASCENSION FROM APPRENTICE LEVEL!` 
        : `SIDE QUEST SHIVER! Your extra-curricular operational experience rate is scaling.`,
      isLevelUp: willLevelUp,
      newLevel: willLevelUp ? 'Forge Tactician' : undefined,
    };
    
    setQuestNotifications(prev => [...prev, newNotif]);
  };

  // Helper metrics count
  const activeRoadmapCount = roadmapNodes.filter(n => n.active).length;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none relative" id="awakening-container">
      
      {/* Dynamic Floating Quest Notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm sm:max-w-md w-full pointer-events-none">
        <AnimatePresence>
          {questNotifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: -45, scale: 0.9, x: 45 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(5px)', transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="pointer-events-auto w-full bg-[#050505] border-2 border-primary-container text-on-surface shadow-[0_12px_30px_rgba(255,87,26,0.3)] relative overflow-hidden"
              style={{ contentVisibility: 'auto' }}
            >
              {/* Scan overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,87,26,0.12),transparent_70%)] pointer-events-none" />
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#ff571a] via-primary-container to-primary animate-pulse" />
              
              <div className="p-4 flex items-start gap-4">
                {/* Badge Container */}
                <div className="w-12 h-12 bg-primary-container/10 border border-primary-container/35 flex flex-col items-center justify-center font-mono select-none relative shrink-0">
                  {notif.isLevelUp ? (
                    <Trophy className="w-6 h-6 text-primary-container animate-bounce" />
                  ) : (
                    <Award className="w-5 h-5 text-primary animate-pulse" />
                  )}
                  <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#ff571a]" />
                </div>

                {/* Body details */}
                <div className="flex-1 min-w-0 space-y-1 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] text-[#ff571a] font-bold uppercase tracking-widest bg-[#ff571a]/15 px-1.5 py-0.5 border border-[#ff571a]/30 animate-pulse">
                      {notif.isLevelUp ? '▲ ARCHETYPE ASCENSION' : '✔ OBJECTIVE RESOLVED'}
                    </span>
                    <button
                      onClick={() => setQuestNotifications(prev => prev.filter(n => n.id !== notif.id))}
                      className="text-outline hover:text-[#ff571a] font-mono text-[9px] uppercase cursor-pointer select-none px-1"
                    >
                      [DISMISS]
                    </button>
                  </div>

                  <h4 className="font-display text-base font-bold uppercase text-on-surface tracking-wide truncate">
                    {notif.questName}
                  </h4>
                  
                  <p className="text-xs text-outline leading-snug">
                    {notif.message}
                  </p>

                  <div className="pt-1.5 flex flex-wrap items-center gap-2 font-mono text-[9px]">
                    <div className="text-primary-container font-mono font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>+{notif.xpEarned} GENERAL XP</span>
                    </div>
                    {notif.willpowerEarned > 0 && (
                      <>
                        <div className="h-2 w-[1px] bg-outline-variant" />
                        <div className="text-primary font-mono font-bold flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-primary" />
                          <span>+{notif.willpowerEarned}% PROGRESS</span>
                        </div>
                      </>
                    )}
                    {notif.streakDays && (
                      <>
                        <div className="h-2 w-[1px] bg-outline-variant" />
                        <span className="text-[#eee] font-mono font-bold">🔥 {notif.streakDays}D STREAK</span>
                      </>
                    )}
                  </div>
                </div>

              </div>

              {/* Action progress countdown visual line */}
              <motion.div 
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 5.5, ease: "linear" }}
                className="h-1 bg-gradient-to-r from-[#ff571a] to-primary-container"
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Visual Identity Logo & Banner Header */}
      <div className="relative border border-outline bg-[#121212] p-6 overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-48 bg-primary-container/[0.04] impossible-geometry pointer-events-none" />
        <div className="absolute top-0 left-0 w-2 h-2 bg-primary-container" />
        <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#ff571a]" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="font-mono text-[9px] text-[#ff571a] font-bold uppercase tracking-widest p-1 px-3 bg-[#ff571a]/15 border border-[#ff571a]/30">
              SKILLFORGE PLATFORM CORE
            </span>
            <h1 className="font-display-hero text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase leading-none text-on-surface">
              DYNAMIC SKILL MASTER HUB
            </h1>
            <p className="text-outline text-xs sm:text-sm font-sans max-w-2xl leading-normal">
              A futuristic master system blending AI roadmaps, structural rpg quests, and real-time guidance. Ignite nodes, complete quests, and store accomplishments in the vault.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-surface-container-low border border-outline-variant p-3 shadow-md min-w-[240px]">
            <div className="w-12 h-12 border border-[#ff571a] bg-black flex items-center justify-center relative select-none">
              <span className="text-primary-container font-mono text-xs font-bold animate-pulse">RPG.v1</span>
              <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#ff571a]" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-outline">STREAK TRACKER:</div>
              <div className="text-base font-bold text-on-surface uppercase font-mono">{streak} DAYS UNBROKEN</div>
              <div className="text-[9px] font-mono text-[#ff571a] mt-0.5">🔥 INTENSE PRACTICE STREAK</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Systems Workspace vs AI Mentor chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive 6-System dashboard */}
        <div className="col-span-1 lg:col-span-8 space-y-6">
          
          {/* Quick Prebuilt Skill selectors (For instant click demos!) */}
          <div className="border border-outline-variant bg-[#111111]/80 p-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-outline uppercase tracking-wider mr-2 select-none">DEMO CHANNELS:</span>
            {['Public Speaking', 'Video Editing', 'Graphic Design', 'Guitar', 'Sales', 'Coding'].map(skill => (
              <button
                key={skill}
                onClick={() => generatePrebuiltRoadmap(skill)}
                className={`px-3 py-1 border text-[10px] font-mono tracking-wider transition-all duration-300 rounded-none cursor-pointer uppercase font-bold
                  ${currentSkill === skill 
                    ? 'border-primary bg-primary text-black' 
                    : 'border-outline-variant/50 text-outline hover:border-outline hover:text-on-surface'
                  }
                `}
              >
                {skill}
              </button>
            ))}
          </div>

          {/* Core Interactive Card Deck: The 6 required status cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            
            {/* Card 1: ROADMAP GENERATION */}
            <button
              onClick={() => setActiveSystemCard('roadmap')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'roadmap' 
                  ? 'bg-surface-container border-primary shadow-[0_0_12px_rgba(255,181,158,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-primary-container" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  <span>[ROADMAP GENERATION]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  PATHWAY ENGINE
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Generate personalized learning paths for any skill.
              </p>
            </button>

            {/* Card 2: QUEST ENGINE */}
            <button
              onClick={() => setActiveSystemCard('quests')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'quests' 
                  ? 'bg-surface-container border-[#ff571a] shadow-[0_0_12px_rgba(255,87,26,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-[#ff571a]" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>[QUEST ENGINE]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  CURRENT QUESTS
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Complete challenges and unlock progression.
              </p>
            </button>

            {/* Card 3: XP SYSTEM */}
            <button
              onClick={() => setActiveSystemCard('xp')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'xp' 
                  ? 'bg-surface-container border-[#fd7200] shadow-[0_0_12px_rgba(253,114,0,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-[#fd7200]" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>[XP SYSTEM]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  RPG LEVEL SYSTEM
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Earn experience and level up through real practice.
              </p>
            </button>

            {/* Card 4: AI MENTOR */}
            <button
              onClick={() => setActiveSystemCard('mentor')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'mentor' 
                  ? 'bg-surface-container border-primary shadow-[0_0_12px_rgba(255,181,158,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-primary" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>[AI MENTOR]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  FORGEY INTERNALS
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Get guidance tailored to your learning journey.
              </p>
            </button>

            {/* Card 5: PROGRESS TRACKING */}
            <button
              onClick={() => setActiveSystemCard('tracking')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'tracking' 
                  ? 'bg-surface-container border-[#ffb68f] shadow-[0_0_12px_rgba(255,182,143,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-[#ffb68f]" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <LineChart className="w-3.5 h-3.5" />
                  <span>[PROGRESS TRACKING]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  PROGRESS
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Visualize mastery over time.
              </p>
            </button>

            {/* Card 6: SKILL VAULT */}
            <button
              onClick={() => setActiveSystemCard('vault')}
              className={`border p-4 text-left transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] cursor-pointer
                ${activeSystemCard === 'vault' 
                  ? 'bg-surface-container border-outline shadow-[0_0_12px_rgba(173,137,126,0.15)]' 
                  : 'bg-[#151515] border-outline-variant/60 hover:border-outline'
                }
              `}
            >
              <div className="absolute top-0 right-0 w-2 h-2 bg-outline" />
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff571a] uppercase font-bold mb-1">
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>[SKILL VAULT]</span>
                </div>
                <h4 className="font-display text-sm uppercase text-on-surface tracking-wide">
                  SKILL VAULT
                </h4>
              </div>
              <p className="text-[10px] text-outline line-clamp-2 mt-1">
                Store achievements, projects, and milestones.
              </p>
            </button>

          </div>

          {/* Active Workspace Panel depending on selected Status Card */}
          <div className="border border-outline-variant bg-[#111111]/90">
            
            {/* PANEL 1: ROADMAP GENERATOR & PATHWAYS */}
            {activeSystemCard === 'roadmap' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-primary" />
                    <span className="uppercase">[PATHWAY BLUEPRINT WORKSPACE: {currentSkill}]</span>
                  </div>
                  <span className="text-[10px] text-primary">{activeRoadmapCount} / 5 NODES ACTIVE</span>
                </div>

                {/* Sub-tab selection */}
                <div className="h-11 border-b border-outline-variant/60 flex bg-[#151515] text-[10px] font-mono font-bold uppercase select-none">
                  <button
                    onClick={() => setPathwaySubTab('roadmap')}
                    className={`flex-1 flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer border-r border-outline-variant/30
                      ${pathwaySubTab === 'roadmap' 
                        ? 'bg-black/60 text-primary border-b-2 border-primary' 
                        : 'text-outline hover:text-on-surface hover:bg-white/[0.01]'
                      }
                    `}
                  >
                    <span className={`w-1.5 h-1.5 ${pathwaySubTab === 'roadmap' ? 'bg-primary' : 'bg-outline-variant'} rounded-none`} />
                    [01 // AI Progression Tree]
                  </button>
                  <button
                    onClick={() => setPathwaySubTab('resources')}
                    className={`flex-1 flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer
                      ${pathwaySubTab === 'resources' 
                        ? 'bg-black/60 text-primary border-b-2 border-primary' 
                        : 'text-outline hover:text-on-surface hover:bg-white/[0.01]'
                      }
                    `}
                  >
                    <span className={`w-1.5 h-1.5 ${pathwaySubTab === 'resources' ? 'bg-primary animate-pulse' : 'bg-outline-variant'} rounded-none`} />
                    [02 // Google Search Resource Hunter]
                  </button>
                </div>

                <div className="p-4 sm:p-6 space-y-6">
                  {pathwaySubTab === 'roadmap' ? (
                    <div className="space-y-6">
                      {/* Skill request form */}
                      <form onSubmit={handleGenerateRoadmap} className="flex gap-2">
                        <input
                          type="text"
                          maxLength={40}
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          placeholder="ENTER ANY SKILL (E.G. GUITAR, SALES, PUBLIC SPEAKING, CODING)..."
                          className="flex-1 bg-black border border-outline-variant p-3 font-mono text-xs text-on-surface uppercase outline-none focus:border-primary transition-all rounded-none placeholder:text-outline-variant/65"
                        />
                        <button
                          type="submit"
                          disabled={isLoadingRoadmap || !skillInput.trim()}
                          className="px-5 bg-primary text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-transparent hover:text-primary border-2 border-primary transition-all duration-300 cursor-pointer disabled:opacity-45 disabled:pointer-events-none rounded-none"
                        >
                          {isLoadingRoadmap ? 'GENERATING...' : 'GENERATE ROADMAP'}
                        </button>
                      </form>

                      {/* Graphical Nodes Matrix */}
                      <div className="space-y-4">
                        <p className="text-xs text-outline leading-normal border-l-2 border-outline-variant pl-3">
                          Your AI-generated learning nodes are synced below. Click nodes to toggle completion and accumulate <b>XP Earned (+12% progress)</b> & <b>Bonus XP (+35)</b>.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {roadmapNodes.map((node) => (
                            <div
                              key={node.id}
                              onClick={() => handleToggleRoadmapNode(node.id)}
                              className={`border p-4 cursor-pointer relative transition-all duration-300 flex flex-col justify-between group rounded-none
                                ${node.active 
                                  ? 'bg-surface-container border-[#ff571a] shadow-[0_0_12px_rgba(255,87,26,0.1)]' 
                                  : 'bg-black/40 border-outline-variant/50 hover:border-outline'
                                }
                              `}
                            >
                              {node.active && (
                                <div className="absolute top-0 right-0 bottom-0 w-[4px] bg-[#ff571a]" />
                              )}

                              <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <span className="text-[9px] font-mono text-[#ff571a] uppercase tracking-widest border border-outline-variant/40 p-0.5 px-2 bg-black">
                                    [{node.category}]
                                  </span>
                                  <span className={`w-2.5 h-2.5 ${node.active ? 'bg-primary-container animate-ping' : 'bg-outline-variant'}`} />
                                </div>
                                
                                <h3 className="font-display text-lg tracking-wide uppercase leading-snug text-on-surface group-hover:text-primary transition-colors duration-300">
                                  {node.name}
                                </h3>
                                
                                <p className="text-outline text-xs mt-1.5 leading-normal">
                                  {node.description}
                                </p>
                              </div>

                              <div className="mt-4 pt-3 border-t border-outline-variant/25 flex flex-col gap-1.5 font-mono text-[9px]">
                                <div className="flex items-center justify-between">
                                  <span className="text-outline">DIFFICULTY CONDUIT:</span>
                                  <span className="text-primary font-bold">{node.intensity}% INTENSITY</span>
                                </div>
                                {node.quest && (
                                  <div className="text-[10px] text-primary-container leading-snug bg-black/60 p-1.5 border border-[#ff571a]/20 mt-1">
                                    <span className="font-bold text-on-surface">QUEST: </span> "{node.quest}"
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <SearchInput defaultSkill={currentSkill} />
                  )}
                </div>
              </div>
            )}

            {/* PANEL 2: QUEST ENGINE */}
            {activeSystemCard === 'quests' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-primary" />
                    <span>[ACTIVE LEARNING QUEST CONDUIT ENGINE]</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-6">
                  <div className="border border-outline-variant bg-[#0b0b0b] p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-2 h-2 bg-[#ff571a]" />
                    <div className="space-y-3">
                      <span className="text-[9px] font-mono text-primary px-2 py-0.5 border border-primary/25 bg-primary/5 uppercase">
                        ACTIVE TARGET BLUEPRINT
                      </span>
                      <h3 className="font-display text-2xl uppercase text-on-surface tracking-wide mt-1">
                        Quest: {currentQuest}
                      </h3>
                      <p className="text-outline text-xs leading-normal font-sans">
                        Fulfilled when you practice with real-world loops, log attempts, and progress consistent streaks. Hit "MARK QUEST COMPLETE" to gain +80 XP and add +25% XP Earned progress.
                      </p>

                      <div className="flex gap-3 pt-3">
                        <button
                          onClick={completeActiveQuest}
                          className="px-5 py-2.5 border-2 border-primary-container bg-primary-container text-on-primary font-bold text-xs font-mono uppercase tracking-widest hover:bg-transparent hover:text-primary-container transition-all duration-300 cursor-pointer rounded-none"
                        >
                          MARK QUEST COMPLETE
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-mono text-xs font-bold text-outline uppercase">[AVAILABLE SIDE QUEST MODULES]</h4>
                    <div className="space-y-2">
                      {[
                        { title: "Mirror Synthesis", reward: "+30 XP", text: "Practice your focal skill points in front of a feedback surface for 5 minutes continuously.", xpVal: 30, willpowerVal: 10 },
                        { title: "Audio Capture", reward: "+40 XP", text: "Log a 60-second voice memorandum documenting your major structural blockers.", xpVal: 40, willpowerVal: 15 },
                        { title: "Mentor Audit", reward: "+50 XP", text: "Prompt Forgey three times on specific techniques and catalog his answers in your journal.", xpVal: 50, willpowerVal: 18 }
                      ].map((sq, i) => (
                        <div key={i} className="border border-outline-variant/65 p-3 flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-[#141414] rounded-none group hover:border-[#ff571a] transition-all">
                          <div>
                            <div className="text-xs font-bold text-on-surface uppercase font-sans flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-[#ff571a] group-hover:animate-ping" />
                              {sq.title}
                            </div>
                            <div className="text-[10px] text-outline mt-0.5">{sq.text}</div>
                          </div>
                          <div className="flex items-center gap-2.5 self-end sm:self-auto">
                            <span className="font-mono text-xs font-bold text-primary bg-primary/10 border border-primary/30 p-1 px-2 uppercase leading-none">
                              {sq.reward}
                            </span>
                            <button
                              onClick={() => completeSideQuest(sq.title, sq.xpVal, sq.willpowerVal)}
                              className="px-2.5 py-1 border border-primary-container bg-primary-container/10 text-primary-container hover:bg-primary-container hover:text-black font-mono font-bold text-[9px] uppercase transition-all duration-300 cursor-pointer rounded-none"
                            >
                              COMPLETE
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PANEL 3: XP SYSTEM */}
            {activeSystemCard === 'xp' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-primary" />
                    <span>[XP PROGRESSION PARAMETERS]</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="border border-outline bg-black p-5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-2 h-2 bg-primary" />
                      <div className="text-[10px] font-mono text-outline">CURRENT LEVEL ARCHETYPE:</div>
                      <div className="font-display text-3xl uppercase text-on-surface tracking-wider mt-1">{level}</div>
                      <div className="font-mono text-xs text-primary mt-2">SYS LEVEL RANK: 02</div>
                      <div className="text-[10px] text-outline/70 mt-1 uppercase">UNLOCKED VIA DYNAMIC SKILL ACQUISITION.</div>
                    </div>

                    <div className="border border-[#ff571a] bg-black p-5 relative overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-mono text-outline">TOTAL XP POINTS:</div>
                        <div className="font-display text-4xl text-primary font-mono mt-1">{xp} <span className="text-xs text-outline/50">/ 500 XP</span></div>
                      </div>
                      <div className="w-full bg-[#1e1e1e] h-3 border border-[#ff571a]/30 mt-3 relative overflow-hidden">
                        <div className="bg-[#ff571a] h-full transition-all duration-700" style={{ width: `${(xp / 500) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="border border-outline-variant/60 bg-surface-container-low/40 p-4 font-mono text-[10px] text-outline leading-relaxed uppercase">
                    🏆 LEVEL PROGRESSION ALGORITHM: LEVELS RETHINK AUTOMATICALLY WHEN COLD BOOT PASSES 500 XP INTERVALS. REACH LEVEL 3 TO UNLOCK HIGH-FREQUENCY ALUMNI FORUM ACCORDS AND ELITE AVATAR PROJECTORS.
                  </div>
                </div>
              </div>
            )}

            {/* PANEL 4: AI MENTOR DETAILED DIRECTIVES */}
            {activeSystemCard === 'mentor' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-primary" />
                    <span>[AI MENTOR INTERNAL DIAGNOSTICS]</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-4">
                  <div className="border border-outline bg-black/80 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-primary font-mono text-xs">
                      <Zap className="w-4 h-4 text-[#ff571a]" />
                      <span>FORGEY CORE PROTOCOLS ACTIVATED</span>
                    </div>
                    <p className="text-xs text-on-surface leading-relaxed">
                      I was synthesized from low-level logical constraints to act as a diagnostic block dissolver. I do not do sweet encouragement. I dissect blocks into small repeatable practices.
                    </p>
                    <div className="h-[1px] bg-outline-variant/50" />
                    <div className="text-[10px] font-mono text-outline space-y-1 leading-normal uppercase">
                      <div>- COGNITIVE LOAD REDUCTION SYSTEM: STANDBY</div>
                      <div>- AUDIT MODE: CONTINUOUSLY AGGRESSIVE</div>
                      <div>- RECOMMENDED PRACTICE FREQUENCY: 15MIN/DAY</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PANEL 5: PROGRESS VISUALIZER */}
            {activeSystemCard === 'tracking' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <LineChart className="w-4 h-4 text-primary" />
                    <span>[DYNAMIC TRACKING DATA SYSTEM]</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-6">
                  {/* Beautiful SVG spider radar or custom chart */}
                  <div className="border border-outline-variant bg-[#0c0c0c] p-6 flex flex-col items-center justify-center min-h-[220px]">
                    <div className="text-[10px] font-mono text-primary uppercase mb-4 tracking-widest">// CURRENT ATTRIBUTE BALANCE OVERVIEW</div>
                    
                    <div className="w-full max-w-sm">
                      {[
                        { title: 'LOGIC & CONCEPTUAL FLUX', val: 78, color: '#ffb59e' },
                        { title: 'AESTHETICS & INTENTION CONTRAST', val: 92, color: '#ff571a' },
                        { title: 'AGENCY & REPETITION WILLPOWER', val: 64, color: '#fd7200' },
                        { title: 'NETWORK & BROADCAST ACCESS', val: 32, color: '#ffb68f' }
                      ].map((bar, i) => (
                        <div key={i} className="mb-3 space-y-1">
                          <div className="flex justify-between text-[10px] font-mono text-outline uppercase font-bold">
                            <span>{bar.title}</span>
                            <span style={{ color: bar.color }}>{bar.val}%</span>
                          </div>
                          <div className="w-full bg-[#1b1c1c] h-2 border border-outline-variant/30">
                            <div className="h-full transition-all duration-700" style={{ width: `${bar.val}%`, backgroundColor: bar.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[10px] text-outline font-mono uppercase text-center leading-normal">
                    DATA DERIVED FROM COMPLETED CONDUITS & FORGE SYNTHESIS PURITY OVER TIME.
                  </p>
                </div>
              </div>
            )}

            {/* PANEL 6: SKILL VAULT */}
            {activeSystemCard === 'vault' && (
              <div>
                <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low font-mono text-xs font-bold text-on-surface">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-primary" />
                    <span>[SKILL VAULT ACHIEVEMENTS PREVIEW]</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-4">
                  <div className="border border-outline bg-black p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-2 h-2 bg-outline" />
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-secondary" />
                        <span className="font-display text-lg uppercase text-on-surface tracking-wide">
                          MASTER REGISTRY: ONLINE
                        </span>
                      </div>
                      <p className="text-outline text-xs leading-normal">
                        Your permanent accomplishments, mock client contracts, and forged credentials are stored inside this encrypted segment. Access SCENE 03 to weld attributes into physical artifacts, and ASCEND them in SCENE 04.
                      </p>

                      <div className="pt-2">
                        <div className="text-[10px] font-mono text-outline uppercase mb-2">Vault Locker Milestones:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10px]">
                          <div className="p-2 border border-outline-variant/40 bg-surface-container-low uppercase">
                            🔒 LEVEL 2 APPRENTICE SEAL
                          </div>
                          <div className="p-2 border border-outline-variant/40 bg-surface-container-low uppercase">
                            🔒 7-DAY CONTINUOUS IGNITION KEY
                          </div>
                          <div className="p-2 border border-outline-variant/40 bg-surface-container-low uppercase">
                            🔒 ROADMAP SYNTH MASTER: {currentSkill.toUpperCase()}
                          </div>
                          <div className="p-2 border border-outline-variant/40 bg-surface-container-low uppercase">
                            🔒 SECURE SYNDICATE BLUEPRINT SEAL
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Right Column: Persistent Forgey AI Mentor Panel */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
          
          {/* Metadata indicators */}
          <div className="border border-outline-variant bg-[#111111] p-4 space-y-4 shadow-md">
            <h4 className="font-mono text-xs font-bold text-[#ff571a] uppercase tracking-wide border-b border-outline-variant pb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <span>[FORGEY AI MENTOR PROFILE]</span>
            </h4>
            
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span className="text-outline uppercase">CURRENT SKILL:</span>
                <span className="font-bold text-on-surface uppercase">{currentSkill}</span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span className="text-outline uppercase">CURRENT QUEST:</span>
                <span className="font-bold text-primary-container uppercase truncate max-w-[150px] text-right" title={currentQuest}>
                  {currentQuest}
                </span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span className="text-outline uppercase">CURRENT LEVEL:</span>
                <span className="font-bold text-[#ff571a] uppercase">{level}</span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span className="text-outline uppercase">DAILY STREAK:</span>
                <span className="font-bold text-secondary uppercase">{streak} DAYS 🔥</span>
              </div>
            </div>
          </div>

          {/* Chat Terminal Console */}
          <div className="border border-outline-variant bg-[#0e0e0e] flex flex-col h-[400px] shadow-lg">
            <div className="h-10 border-b border-outline-variant flex items-center justify-between px-3 bg-surface-container-low font-mono text-xs font-bold text-outline">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-primary-container" />
                <span>FORGEY TERMINAL INPUT</span>
              </div>
              <div className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            </div>

            {/* Messages box */}
            <div 
              ref={chatContainerRef}
              className="flex-1 p-3 font-mono text-[10px] space-y-3.5 overflow-y-auto text-on-surface-variant max-h-[310px]"
            >
              {chatHistory.map((chat, i) => (
                <div key={i} className="leading-tight select-text selection:bg-[#ff571a] selection:text-white">
                  <div className="flex items-center justify-between text-outline-variant text-[8px] mb-0.5">
                    <span className="uppercase font-bold">{chat.from === 'forgey' ? '🤖 FORGEY_AI' : '👤 ARCHITECT_USER'}</span>
                    <span>{chat.time}</span>
                  </div>
                  <div className={`p-2 border ${chat.from === 'forgey' ? 'bg-[#121212]/90 border-outline-variant/40 text-on-surface-variant' : 'bg-[#ff571a]/10 border-[#ff571a]/30 text-on-surface'}`}>
                    <div className="whitespace-pre-wrap">{chat.text}</div>
                    {chat.from === 'forgey' && (chat as any).sources && (chat as any).sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-outline-variant/30 text-[8px] space-y-1 text-outline">
                        <div className="font-mono font-bold tracking-widest uppercase text-[7px] text-[#ff571a] flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-primary-container rounded-none" />
                          <span>GOOGLE SEARCH GROUNDING SOURCES:</span>
                        </div>
                        <div className="flex flex-wrap gap-x-2 gap-y-1 pt-1">
                          {(chat as any).sources.map((src: any, sIdx: number) => (
                            <a
                              key={sIdx}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline transition-all flex items-center gap-1 bg-black/55 px-2 py-0.5 border border-outline-variant/40 hover:text-primary-container"
                            >
                              <span>[{sIdx + 1}]</span>
                              <span className="max-w-[130px] truncate">{src.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="text-[9px] text-[#ff571a] font-mono uppercase animate-pulse">
                  🤖 FORGEY COMPILING DIRECTIVES... STAND BY
                </div>
              )}
            </div>

            {/* Persistent Prompt input with strict standard value */}
            <form onSubmit={handleSendToForgey} className="p-2 border-t border-outline-variant flex gap-2 bg-[#0d0d0d]">
              <input
                type="text"
                placeholder="Ask Forgey anything..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-surface-container-low border border-outline-variant/60 font-mono text-[10px] text-on-surface px-3 py-1.5 outline-none focus:border-primary transition-all rounded-none placeholder:text-outline-variant/70 uppercase"
              />
              <button
                type="submit"
                disabled={isTyping || !chatInput.trim()}
                className="px-3 border border-primary-container/85 text-[10px] font-mono text-primary font-bold hover:bg-primary-container/10 transition-all cursor-pointer rounded-none uppercase disabled:opacity-45"
              >
                ASK
              </button>
            </form>
          </div>

          {/* Spark Extraction metrics block */}
          <div className="border border-outline-variant bg-[#111111] p-4 space-y-4 shadow-md">
            <h4 className="font-mono text-xs font-bold text-on-surface uppercase tracking-wide font-bold text-primary">
              [XP EARNED SYSTEM]
            </h4>
            <div className="flex items-center justify-between gap-4 font-sans">
              <div className="flex-1">
                <div className="flex justify-between text-xs font-mono text-outline mb-1">
                  <span>XP PROGRESS BONUS:</span>
                  <span className="font-bold text-primary-container">{willpower}% XP PROGRESS</span>
                </div>
                <div className="w-full bg-[#1b1c1c] h-2.5 border border-outline-variant">
                  <div className="bg-primary-container h-full transition-all duration-700" style={{ width: `${willpower}%` }} />
                </div>
              </div>
              <button 
                onClick={completeActiveQuest}
                className="px-3 py-1.5 border border-[#ff571a] text-[10px] font-mono text-primary hover:bg-[#ff571a]/5 transition-all cursor-pointer font-bold rounded-none flex items-center gap-1.5 uppercase"
              >
                <Zap className="w-3.5 h-3.5 text-primary-container animate-pulse" />
                GAIN XP
              </button>
            </div>
            <p className="text-[10px] font-mono text-outline/70 leading-normal uppercase">
              XP PROGRESSION GAUGES YOUR CURRENT CAPACITY WITHIN THE SPECIALIZATION PIPELINE. EARN PROGRESS BOOSTS BY FINISHING ACTIVE QUESTS.
            </p>
          </div>

        </div>

      </div>

      {/* Navigation footer fulfilling specific xpath rules */}
      <div className="pt-8 border-t border-outline-variant/40 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 font-mono text-xs text-outline">
          <Activity className="w-4 h-4 text-primary" />
          <span>BLUEPRINT PHASE ACTIVE // CHANNELS SYSTEM INTEGRATION PRELOADED</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Target standard xpath with button: ENTER THE VOID */}
          <button 
            onClick={() => onNavigate('scene01', 'push_back')}
            className="px-5 py-2.5 bg-surface-container border border-outline text-xs font-mono font-bold hover:bg-surface-container-high transition-colors tracking-widest uppercase cursor-pointer text-outline hover:text-on-surface rounded-none"
          >
            ENTER THE VOID
          </button>
          
          <button 
            onClick={() => onNavigate('scene03', 'push')}
            className="px-5 py-2.5 bg-primary-container text-black text-xs font-mono font-bold hover:bg-primary transition-all duration-300 tracking-widest uppercase cursor-pointer rounded-none shadow-[4px_4px_0px_#000]"
          >
            PROCEED TO FORGE
          </button>
        </div>
      </div>

    </div>
  );
}
