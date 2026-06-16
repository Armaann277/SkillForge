import React, { useState, useEffect } from 'react';
import { SceneId, TransitionType, ForgerAlloy, ForgedItem } from '../types';
import { generateForgedItem, ARCHETYPES } from '../utils';
import { 
  Flame, 
  Cpu, 
  ShieldCheck, 
  Thermometer, 
  Sliders, 
  Play, 
  Save, 
  Trash2, 
  ArrowRight,
  Sparkles,
  Loader2,
  X,
  RefreshCw,
  Zap,
  HelpCircle
} from 'lucide-react';

interface ForgeSceneProps {
  onNavigate: (target: SceneId, transitionOverride?: TransitionType) => void;
  craftedItems: ForgedItem[];
  onAddCraftedItem: (item: ForgedItem) => void;
  onUpdateCraftedItem?: (item: ForgedItem) => void;
  onRemoveCraftedItem: (id: string) => void;
  willpower: number;
  onModifyWillpower: (val: number) => void;
}

export default function ForgeScene({
  onNavigate,
  craftedItems,
  onAddCraftedItem,
  onUpdateCraftedItem,
  onRemoveCraftedItem,
  willpower,
  onModifyWillpower
}: ForgeSceneProps) {
  const [alloy, setAlloy] = useState<ForgerAlloy>({
    knowledge: 50,
    repetition: 40,
    mindset: 40,
    network: 20,
  });

  const [customName, setCustomName] = useState('');
  const [temp, setTemp] = useState(380); // base temperature
  const [isForging, setIsForging] = useState(false);
  const [feedbackItem, setFeedbackItem] = useState<ForgedItem | null>(null);

  // Gemini Synthesis configuration states
  const [useGemini, setUseGemini] = useState<boolean>(true);
  const [activeSkill, setActiveSkill] = useState<string>('Digital Mastery');

  // Interactive Refinement states
  const [selectedRefineItem, setSelectedRefineItem] = useState<ForgedItem | null>(null);
  const [isConnectingRefiner, setIsConnectingRefiner] = useState<boolean>(false);
  const [refinerCritique, setRefinerCritique] = useState<string>('');
  const [refinementPrompt, setRefinementPrompt] = useState<string>('');
  const [refinementName, setRefinementName] = useState<string>('');
  const [refinementLore, setRefinementLore] = useState<string>('');
  const [isCommitingRefinement, setIsCommitingRefinement] = useState<boolean>(false);
  const [refinementStatusMsg, setRefinementStatusMsg] = useState<string>('');

  // Load active skill from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('skillforge_active_skill');
    if (saved) {
      setActiveSkill(saved);
    }
  }, []);

  // Slowly fluctuate base temperature
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isForging) {
        setTemp(prev => {
          const delta = Math.floor(Math.random() * 6) - 3;
          return Math.min(410, Math.max(350, prev + delta));
        });
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [isForging]);

  const handleAlloyChange = (key: keyof ForgerAlloy, val: number) => {
    setAlloy((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  // Predict the predicted archetype based on dominant ingredient
  const sum = alloy.knowledge + alloy.repetition + alloy.mindset + alloy.network;
  const ratioKnowledge = alloy.knowledge / sum;
  const ratioRepetition = alloy.repetition / sum;
  const ratioMindset = alloy.mindset / sum;

  let activeArchetype = ARCHETYPES[0];
  if (ratioKnowledge > 0.35) {
    activeArchetype = ARCHETYPES[1]; // Prism
  } else if (ratioRepetition > 0.35) {
    activeArchetype = ARCHETYPES[3]; // Axiom Spear
  } else if (ratioMindset > 0.35) {
    activeArchetype = ARCHETYPES[2]; // Spark Terminal
  }

  // Ignite forge with either local synthesis or high-fidelity Gemini synthesis
  const handleIgniteForge = async () => {
    if (willpower < 15) {
      alert('WARNING: Insufficient XP progress. You must have accumulated at least 15% XP Earned progress to forge skill artifacts. Go back to SCENE 02 to complete quests and earn more XP!');
      return;
    }

    setIsForging(true);
    setFeedbackItem(null);

    // Dynamic temperature thermal rise and flare animation
    let count = 0;
    const interval = setInterval(() => {
      setTemp(prev => Math.min(1850, prev + 250));
      count++;
      if (count > 5) {
        clearInterval(interval);
      }
    }, 120);

    try {
      let finalItem: ForgedItem;
      
      if (useGemini) {
        // High-Intelligence synthesis via Gemini proxy API
        const response = await fetch('/api/forge-item', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            skillName: activeSkill,
            alloy,
            customName: customName.trim(),
            archetype: activeArchetype.archetype
          })
        });

        if (!response.ok) {
          throw new Error("Conduit synthesis error returned.");
        }

        const data = await response.json();
        const id = `forge-${Math.random().toString(36).substr(2, 9)}`;
        finalItem = {
          id,
          name: data.name || customName.trim() || `CYPHER_${id.toUpperCase()}`,
          archetype: activeArchetype.archetype,
          alloy: { ...alloy },
          purity: data.purity || 85,
          lore: data.lore || "A dynamic cyber-academic relic encapsulating structural growth.",
          color: activeArchetype.color,
          forgedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
      } else {
        // Classic offline synthesis fallback
        finalItem = generateForgedItem(alloy, customName.trim() || undefined);
      }

      onAddCraftedItem(finalItem);
      setFeedbackItem(finalItem);
      onModifyWillpower(Math.max(0, willpower - 15)); // deduct willpower
      setCustomName('');
    } catch (err: any) {
      console.warn("Synthesis conduit locked. Falling back to default matrix calculation:", err);
      const generated = generateForgedItem(alloy, customName.trim() || undefined);
      onAddCraftedItem(generated);
      setFeedbackItem(generated);
      onModifyWillpower(Math.max(0, willpower - 15));
      setCustomName('');
    } finally {
      // Cool down
      setTimeout(() => {
        setIsForging(false);
        let cooldownCount = 0;
        const cooldownInterval = setInterval(() => {
          setTemp(prev => Math.max(390, prev - 180));
          cooldownCount++;
          if (cooldownCount > 8) {
            clearInterval(cooldownInterval);
          }
        }, 100);
      }, 1500);
    }
  };

  // Launch Gemini assessor for selected relic
  const handleOpenRefiner = async (item: ForgedItem) => {
    setSelectedRefineItem(item);
    setIsConnectingRefiner(true);
    setRefinerCritique('');
    setRefinementPrompt('');
    setRefinementName(item.name);
    setRefinementLore(item.lore);
    setRefinementStatusMsg('');

    try {
      const response = await fetch('/api/analyze-relic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          originalItem: item,
          activeSkill,
          instructionPrompt: ''
        })
      });

      if (!response.ok) throw new Error("Faulty analysis return.");
      const data = await response.json();
      setRefinerCritique(data.critique);
      setRefinementName(data.refinedName || item.name);
      setRefinementLore(data.refinedLore || item.lore);
    } catch (err) {
      console.error("Gemini refiner assessor failure:", err);
      setRefinerCritique("COMMUNICATION BLOCKED: Gemini telemetry connection timed out. However, you can still modify properties or provide manual instructions manually.");
    } finally {
      setIsConnectingRefiner(false);
    }
  };

  // Trigger Gemini-powered prompt editor
  const handleRefineSynthesis = async () => {
    if (!selectedRefineItem) return;
    setIsCommitingRefinement(true);
    setRefinementStatusMsg('');

    try {
      const response = await fetch('/api/analyze-relic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          originalItem: {
            ...selectedRefineItem,
            name: refinementName,
            lore: refinementLore
          },
          activeSkill,
          instructionPrompt: refinementPrompt
        })
      });

      if (!response.ok) throw new Error("Synthesis error.");
      const data = await response.json();
      setRefinerCritique(data.critique);
      setRefinementName(data.refinedName || refinementName);
      setRefinementLore(data.refinedLore || refinementLore);
      setRefinementStatusMsg("REGENERATION SENSORS READY. APPLIED REFINEMENT COMMAND!");
    } catch (err) {
      console.error(err);
      setRefinementStatusMsg("ERROR: Could not fetch automatic refinement. Saved manual edits instead.");
    } finally {
      setIsCommitingRefinement(false);
    }
  };

  // Commit edited changes back to App states and Firestore
  const handleCommitRefinedItem = () => {
    if (!selectedRefineItem) return;
    
    const updated: ForgedItem = {
      ...selectedRefineItem,
      name: refinementName.toUpperCase(),
      lore: refinementLore
    };

    if (onUpdateCraftedItem) {
      onUpdateCraftedItem(updated);
    }
    
    // Close modal
    setSelectedRefineItem(null);
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none" id="forge-container">
      
      {/* Title block */}
      <div className="border-b border-outline-variant pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs text-primary-container font-bold uppercase tracking-widest">[SYSTEM.CHAMBER_03]</span>
          <h1 className="font-display-hero text-4xl sm:text-5xl tracking-wide uppercase leading-none text-on-surface">
            THE DIGITAL FORGE
          </h1>
          <p className="text-outline text-xs sm:text-sm max-w-xl font-sans mt-1">
            Synthesize blueprints into concentrated certificates and emblems. Inject Gemini Intelligence to code-generate cinematic lore matched strictly to your active skill goals.
          </p>
        </div>

        {/* Progress telemetry */}
        <div className="border border-outline-variant p-2.5 px-4 bg-[#0e0e0e] flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] font-mono text-outline block">TARGET SKILL:</span>
            <span className="text-xs font-bold text-primary font-mono block uppercase">{activeSkill}</span>
          </div>
          <div className="border border-outline-variant/60 h-8 w-[1px]" />
          <div className="text-right">
            <span className="text-[10px] font-mono text-outline block">PROGRESS:</span>
            <span className="text-base font-bold text-primary-container font-mono">{willpower}% XP EARNED</span>
          </div>
          <div className="w-12 h-12 border border-primary-container/40 flex items-center justify-center relative bg-surface-container">
            <Flame className={`w-6 h-6 text-primary-container ${willpower > 30 ? 'animate-bounce' : 'animate-pulse'}`} />
          </div>
        </div>
      </div>

      {/* Main Grid: Alloy Synthesis Controls vs Temperature Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Sliders and Crafting Trigger */}
        <div className="col-span-1 lg:col-span-8 space-y-6">
          <div className="border border-outline-variant bg-[#111111]/80">
            <div className="h-11 border-b border-outline-variant bg-surface-container-low flex items-center px-4 justify-between font-mono text-xs font-bold text-outline">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-primary" />
                <span>DYNAMIC ALLOY RATIOS // WEAPON MAKER</span>
              </div>
              <span className="text-primary-container">[ACTIVE_STATION]</span>
            </div>

            <div className="p-4 sm:p-6 space-y-6">
              
              {/* Sliders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Knowledge */}
                <div className="space-y-2 border border-outline-variant/30 p-3 bg-surface-container-low">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-on-surface font-bold">KNOWLEDGE (THEORY)</span>
                    <span className="text-primary font-mono">{alloy.knowledge}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={alloy.knowledge}
                    disabled={isForging}
                    onChange={(e) => handleAlloyChange('knowledge', parseInt(e.target.value))}
                    className="w-full accent-primary bg-[#202020] h-1.5 outline-none rounded-none cursor-pointer"
                  />
                  <p className="text-[10px] text-outline">Increases Prism clarity. Derived from textbooks, study, and logic parameters.</p>
                </div>

                {/* Repetition */}
                <div className="space-y-2 border border-outline-variant/30 p-3 bg-surface-container-low">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-on-surface font-bold">REPETITION (PRACTICE)</span>
                    <span className="text-primary font-mono">{alloy.repetition}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={alloy.repetition}
                    disabled={isForging}
                    onChange={(e) => handleAlloyChange('repetition', parseInt(e.target.value))}
                    className="w-full accent-primary-container bg-[#202020] h-1.5 outline-none rounded-none cursor-pointer"
                  />
                  <p className="text-[10px] text-outline">Hardens local structural density. Created by building repeatedly and failing fast.</p>
                </div>

                {/* Mindset */}
                <div className="space-y-2 border border-outline-variant/30 p-3 bg-surface-container-low">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-on-surface font-bold">MINDSET (AGENCY)</span>
                    <span className="text-primary font-mono">{alloy.mindset}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={alloy.mindset}
                    disabled={isForging}
                    onChange={(e) => handleAlloyChange('mindset', parseInt(e.target.value))}
                    className="w-full accent-secondary bg-[#202020] h-1.5 outline-none rounded-none cursor-pointer"
                  />
                  <p className="text-[10px] text-outline">Defines the emission range of Terminal transceivers. Derived from focus and willpower.</p>
                </div>

                {/* Network */}
                <div className="space-y-2 border border-outline-variant/30 p-3 bg-surface-container-low">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-on-surface font-bold">NETWORK (ACCESS)</span>
                    <span className="text-primary font-mono">{alloy.network}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={alloy.network}
                    disabled={isForging}
                    onChange={(e) => handleAlloyChange('network', parseInt(e.target.value))}
                    className="w-full accent-primary bg-[#202020] h-1.5 outline-none rounded-none cursor-pointer"
                  />
                  <p className="text-[10px] text-outline">Allows broader broadcasting of forged assets to match real industry channels.</p>
                </div>

              </div>

              {/* Crafting Setup panel */}
              <div className="pt-4 border-t border-outline-variant/45 grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Custom Label Relic */}
                <div className="space-y-2">
                  <label className="font-mono text-xs text-outline block uppercase">[NAMING_RELIC_COSMOS]</label>
                  <input
                    type="text"
                    maxLength={32}
                    value={customName}
                    disabled={isForging}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="E.G. BRUTALIST AETHER_SPIKE..."
                    className="w-full bg-[#0c0c0c] border border-outline-variant p-3 font-mono text-xs text-on-surface uppercase outline-none focus:border-primary transition-all rounded-none placeholder:text-outline-variant/60"
                  />
                  <div className="text-[9px] font-mono text-outline/70">
                    IF LEFT BLANK, GEMINI INTELLIGENCE WILL DERIVE A DEEP, HIGH-VALUE CYPHER LABEL DIRECTLY.
                  </div>
                </div>

                {/* Dynamic Predicted Archetype Display */}
                <div className="border border-outline-variant/50 p-3 bg-surface-container flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary-container/[0.04] transform rotate-45 translate-x-8 -translate-y-8" />
                  
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-primary-container px-1 bg-primary-container/10 border border-primary-container/20">
                      PREDICTED OUTCOME // ARCHETYPE
                    </span>
                    <h4 className="font-display text-xl tracking-wide uppercase text-on-surface leading-tight mt-1">
                      {activeArchetype.name}
                    </h4>
                    <p className="text-[10px] text-outline">
                      Dominant blend indicates synthesis targeting {activeArchetype.archetype} configuration.
                    </p>
                  </div>
                </div>

              </div>

              {/* Gemini Synthesis Toggle Segment */}
              <div className="pt-4 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/40 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-primary uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>[GEMINI REAL-TIME COGNITIVE INTELLIGENCE]</span>
                  </div>
                  <p className="text-[11px] text-outline leading-tight">
                    Inject active skill profile ({activeSkill.toUpperCase()}) and matrix slider ratios into Gemini to generate premium, context-specific names, stats, and lore.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUseGemini(!useGemini)}
                  className={`p-2 px-4 font-mono text-xs font-bold uppercase transition-all duration-300 border cursor-pointer rounded-none select-none shrink-0
                    ${useGemini 
                      ? 'border-primary bg-primary/10 text-white shadow-[0_0_8px_rgba(255,87,26,0.15)]' 
                      : 'border-outline-variant/65 text-outline-variant/75 hover:border-outline'
                    }
                  `}
                >
                  {useGemini ? 'GEMINI INJECTED: YES' : 'GEMINI INJECTED: NO'}
                </button>
              </div>

              {/* ACTION: Ignite Force Combustion button */}
              <div className="pt-4">
                <button
                  onClick={handleIgniteForge}
                  disabled={isForging}
                  className={`
                    w-full py-4 text-center font-display-hero text-2xl tracking-widest uppercase transition-all duration-300 relative overflow-hidden select-none cursor-pointer rounded-none shadow-[6px_6px_0px_#000]
                    ${isForging 
                      ? 'bg-neutral-800 text-outline border border-[#333]' 
                      : 'bg-primary-container text-black hover:bg-primary border-0'
                    }
                  `}
                >
                  {isForging ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-2.5 h-2.5 bg-primary rounded-none animate-ping" />
                      CREATING MASTERY EMBLEM USING {useGemini ? 'GEMINI AI' : 'OFFLINE VECTOR'}... STAND BY
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Flame className="w-6 h-6 text-black animate-pulse" />
                      START JOURNEY (-15% XP EARNED)
                    </span>
                  )}
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Right Column: Temperature Monitor & Live Output Relic */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
          
          {/* Temperature Widget */}
          <div className="border border-outline-variant bg-[#0e0e0e] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-outline uppercase font-bold tracking-wide">[CHAMBER temperature]</span>
              <Thermometer className="w-5 h-5 text-primary-container" />
            </div>

            <div className="relative h-20 bg-surface-container-lowest border border-outline-variant/60 flex items-center justify-center text-center overflow-hidden">
              {/* Glow pulses */}
              <div 
                className="absolute inset-0 bg-primary-container/10 transition-opacity duration-300" 
                style={{ opacity: temp > 1000 ? 0.8 : temp > 600 ? 0.3 : 0.05 }} 
              />
              
              <div>
                <div className="font-display text-4xl sm:text-5xl tracking-widest text-on-surface leading-none font-mono font-bold">
                  {temp}°<span className="text-primary-container">C</span>
                </div>
                <div className="text-[9px] font-mono text-outline tracking-wider mt-1 uppercase">
                  {temp > 1500 ? 'THERMAL SYNTHESIS COMBUSTION ACTIVE' : 'FUSION AMBIENT STATE'}
                </div>
              </div>
            </div>

            {/* Simulated Thermocouple grid bar */}
            <div className="grid grid-cols-10 gap-1 h-2 bg-[#202020] border border-outline-variant/30 overflow-hidden">
              {Array.from({ length: 10 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-full transition-colors duration-300`}
                  style={{
                    backgroundColor: temp > (i * 180 + 100) ? '#ff571a' : '#1b1c1c'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Success synthesis display banner */}
          <div className="border border-outline bg-[#111111] p-4 relative overflow-hidden min-h-[220px] flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-12 h-12 bg-primary-container/[0.03] pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-outline uppercase tracking-wider mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span>FORGE RESULT PANEL</span>
              </div>

              {feedbackItem ? (
                <div className="space-y-3 animate-fade-in-down">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-xl uppercase tracking-wide leading-none text-primary">
                      {feedbackItem.name}
                    </h4>
                    <span className="font-mono text-xs font-bold text-on-surface bg-primary-container/20 border border-primary-container/35 px-1.5">
                      PURITY {feedbackItem.purity}%
                    </span>
                  </div>
                  
                  <div className="text-[10px] p-2 bg-[#0d0d0d] border border-outline-variant/50 font-mono text-outline uppercase leading-snug">
                    RELIC_BLUEPRINT: {feedbackItem.id.toUpperCase()} // AT {feedbackItem.forgedAt}
                  </div>

                  <p className="text-xs sm:text-sm text-on-surface-variant font-sans leading-normal">
                    "{feedbackItem.lore}"
                  </p>
                </div>
              ) : (
                <div className="h-28 flex flex-col items-center justify-center text-center text-outline/50 p-4 border border-dashed border-outline-variant/40 bg-surface-container-lowest">
                  <Cpu className="w-8 h-8 text-outline-variant mb-2 animate-pulse" />
                  <p className="font-mono text-[9px] max-w-[170px] uppercase">
                    CHAMBER DORMANT. READY BLUEPRINT ELEMENTS ABOVE AND CLICK START JOURNEY.
                  </p>
                </div>
              )}
            </div>

            <p className="text-[9px] font-mono text-outline/50 mt-4 leading-normal uppercase">
              RETAIN SPARK SYMBOLS OR ACCESS THE ALTAR ARCHIVES TO ASCEND THEM BEYOND MORTALITY IN SCENE 04.
            </p>
          </div>

        </div>

      </div>

      {/* SKILL VAULT: Achievements, Projects & Milestones Registry Section */}
      <div className="border border-outline-variant bg-[#111111]/90 mt-8" id="skill-vault-section">
        <div className="h-11 border-b border-outline-variant flex items-center justify-between px-4 bg-surface-container-low">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            SKILL VAULT DIRECT MATRIX COMPILATION ({craftedItems.length} ACTIVE ACHIEVEMENTS & MILESTONES)
          </span>
          <span className="text-[10px] font-mono text-[#ff571a] p-0.5 px-2 bg-[#ff571a]/10 border border-[#ff571a]/25">
            VAULT STATUS: SECURE
          </span>
        </div>

        <div className="p-4 sm:p-6">
          {craftedItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs text-outline border-collapse select-text">
                <thead>
                  <tr className="border-b border-outline-variant text-[10px] font-mono uppercase tracking-wider text-on-surface">
                    <th className="pb-3 text-outline">MILESTONE ID</th>
                    <th className="pb-3 text-outline">COMPLETED PROJECT OR EMBLEM</th>
                    <th className="pb-3 text-outline">ACQUIRED ATTRIBUTE ARCHETYPE</th>
                    <th className="pb-3 text-outline">MASTERY PURITY INDEX</th>
                    <th className="pb-3 text-outline">ACCREDITATION DATE</th>
                    <th className="pb-3 text-right">SECURE STORAGE OPERATION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {craftedItems.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="py-3 font-mono text-[10px] text-[#ff571a]">{item.id.toUpperCase()}</td>
                      <td className="py-3 font-bold text-on-surface uppercase tracking-tight">{item.name}</td>
                      <td className="py-3">
                        <span 
                          className="font-mono text-[9px] p-0.5 px-1.5 border uppercase bg-black"
                          style={{ borderColor: item.color, color: item.color }}
                        >
                          {item.archetype} TYPE
                        </span>
                      </td>
                      <td className="py-3 font-mono font-bold text-on-surface-variant">{item.purity}% PURITY</td>
                      <td className="py-3 font-mono text-[10px] text-outline/70">{item.forgedAt}</td>
                      <td className="py-3 text-right flex items-center justify-end gap-2">
                        {/* GEMINI REFINENENT TRIGGER */}
                        <button
                          onClick={() => handleOpenRefiner(item)}
                          className="p-1 px-2.5 border border-primary/45 hover:border-primary text-primary text-[10px] font-mono bg-primary/5 hover:bg-primary/10 transition-all cursor-pointer rounded-none flex items-center gap-1 uppercase"
                          title="Contact Gemini to analyze and edit/reshape relic story"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>ANALYZE & REFINE</span>
                        </button>
                        
                        <button
                          onClick={() => onRemoveCraftedItem(item.id)}
                          className="p-1 px-2 border border-error/20 hover:border-error text-error text-[10px] font-mono bg-surface-container-lowest transition-all hover:bg-error/10 cursor-pointer rounded-none"
                          title="Purge milestone registry and recycle bits"
                        >
                          PURGE RECORD
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-outline/65 font-sans border border-dashed border-outline-variant/40 bg-surface-container-low/10 max-w-lg mx-auto">
              <p className="font-mono text-xs font-bold uppercase mb-1">SKILL VAULT SECURE & VACANT</p>
              <p className="text-xs max-w-sm mx-auto">
                No active projects, milestones, or achievements have been loaded yet. Fine-tune your skill multipliers on the active dashboard above and tap Start Journey to store achievements!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* DYNAMIC OVERLAY: GEMINI ALCHEMICAL REFINER & ASSESSOR */}
      {selectedRefineItem && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="border border-primary-container bg-[#111111] max-w-2xl w-full relative overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Tech micro line indicator */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary animate-pulse" />
            
            {/* Modal Header */}
            <div className="h-12 border-b border-outline-variant/50 flex items-center justify-between px-4 bg-surface-container-low select-none font-mono">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase">
                <Sparkles className="w-4 h-4 animate-spin text-[#ff571a]" style={{ animationDuration: '4s' }} />
                <span>[03.R // GEMINI ALCHEMICAL ASSESSOR]</span>
              </div>
              <button 
                onClick={() => setSelectedRefineItem(null)}
                className="text-outline hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto w-full">
              
              {/* Active Relic Snapshot */}
              <div className="border border-outline-variant/40 bg-black/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] px-1 bg-white/5 text-outline uppercase">[SOURCE_RELICT] ID: {selectedRefineItem.id.toUpperCase()}</span>
                  <span className="font-mono text-[9px] text-[#ff571a] font-bold">MUTABILITY INDEX: 100% UNLOCKED</span>
                </div>
                
                <div className="flex items-baseline gap-2.5">
                  <h3 className="font-display font-bold text-xl text-white tracking-wider uppercase">
                    {selectedRefineItem.name}
                  </h3>
                  <span className="font-mono text-xs text-[#eed5cf]">({selectedRefineItem.archetype} TYPE)</span>
                </div>

                <div className="text-[11px] font-sans text-outline leading-relaxed bg-[#0b0b0b] p-3 border-l border-primary/25">
                  "{selectedRefineItem.lore}"
                </div>

                {/* Relic Attributes */}
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {Object.entries(selectedRefineItem.alloy).map(([key, value]) => (
                    <div key={key} className="border border-outline-variant/20 bg-surface-container-low p-1.5 text-center">
                      <span className="text-[8px] font-mono text-outline block uppercase tracking-wider">{key}</span>
                      <span className="text-[10px] font-mono font-bold text-on-surface">{value}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gemini Live Diagnostics Critique */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-mono text-[10px] text-primary uppercase font-bold tracking-wider">
                  <Zap className="w-3.5 h-3.5" />
                  <span>[GEMINI CLINICAL CRITIQUE & NEXT ACTIONS]</span>
                </div>

                {isConnectingRefiner ? (
                  <div className="border border-outline-variant/45 bg-[#0e0e0e] p-5 flex flex-col items-center justify-center gap-2 font-mono text-[11px] text-outline">
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    <span className="uppercase tracking-widest text-[9px]">[ANALYZING ATOM SPECIFICATIONS...]</span>
                  </div>
                ) : (
                  <div className="border border-outline-variant/50 bg-[#0c0c0c] p-4 text-xs font-sans text-on-surface-variant leading-relaxed font-semibold italic border-l-2 border-[#ff571a]">
                    {refinerCritique || "No analysis generated. Tap refine below to compute properties."}
                  </div>
                )}
              </div>

              {/* Interaction Edit Form */}
              <div className="space-y-3.5 pt-2 border-t border-outline-variant/20">
                <div className="space-y-1">
                  <label className="font-mono text-[10px] text-outline uppercase font-bold block">
                    [1] DIRECT REWRITING PROMPT / CUSTOM CHALLENGE INSTRUCTIONS
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={refinementPrompt}
                    onChange={(e) => setRefinementPrompt(e.target.value)}
                    placeholder="E.G. 'ADD SPECIFIC RUST CODE CHALLENGES', 'MAKE IT SOUND EXTREMELY CYBERPUNK', 'I LAUNCHED IT'"
                    className="w-full bg-black border border-outline-variant p-3 font-mono text-xs uppercase text-on-surface outline-none focus:border-primary transition-all rounded-none placeholder:text-outline-variant/50"
                  />
                  <span className="text-[9px] font-mono text-outline/65 block">
                    Instructions will instruct Gemini to rewrite description details dynamically.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-mono text-[10px] text-outline uppercase font-bold block">[2] REFINED TITLE LABELS</label>
                    <input
                      type="text"
                      maxLength={36}
                      value={refinementName}
                      onChange={(e) => setRefinementName(e.target.value)}
                      className="w-full bg-black border border-outline-variant/60 p-2.5 font-mono text-xs uppercase text-[#ff571a] outline-none focus:border-primary transition-all rounded-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-mono text-[10px] text-outline uppercase font-bold block">[3] CUSTOMIZED LORE STORYLINE</label>
                    <textarea
                      rows={2}
                      value={refinementLore}
                      onChange={(e) => setRefinementLore(e.target.value)}
                      className="w-full bg-black border border-outline-variant/60 p-2.5 font-sans text-xs text-on-surface outline-none focus:border-primary transition-all rounded-none resize-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Status information banner */}
              {refinementStatusMsg && (
                <div className="font-mono text-[9px] text-primary-container bg-primary-container/10 border border-primary-container/20 p-2 uppercase">
                  {refinementStatusMsg}
                </div>
              )}

            </div>

            {/* Modal Actions */}
            <div className="border-t border-outline-variant/50 p-4 bg-surface-container-low flex flex-col sm:flex-row justify-between items-center gap-3 select-none">
              <button
                onClick={handleRefineSynthesis}
                disabled={isCommitingRefinement}
                className="w-full sm:w-auto p-2.5 px-5 bg-black border border-primary-container text-primary text-xs font-mono font-bold uppercase hover:bg-primary/5 transition-all cursor-pointer flex items-center justify-center gap-1.5 rounded-none"
              >
                {isCommitingRefinement ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>RECODING BLUEPRINT STATS...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>GENERATE REFINEMENT (GEMINI)</span>
                  </>
                )}
              </button>

              <div className="flex gap-2 w-full sm:w-auto shrink-0 select-none">
                <button
                  onClick={() => setSelectedRefineItem(null)}
                  className="p-2.5 px-4 bg-transparent border border-outline-variant text-[#a5a3a1] hover:text-white transition-colors text-xs font-mono rounded-none uppercase cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleCommitRefinedItem}
                  className="p-2.5 px-6 bg-primary-container hover:bg-primary text-black font-mono text-xs font-bold uppercase transition-all rounded-none cursor-pointer"
                >
                  COMMIT TO VAULT
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Navigation footer layout */}
      <div className="pt-8 border-t border-outline-variant/40 flex flex-col sm:flex-row justify-between items-center gap-4">
        <button 
          onClick={() => onNavigate('scene02', 'push_back')}
          className="px-5 py-2.5 bg-surface-container border border-outline text-xs font-mono font-bold hover:bg-surface-container-high transition-colors tracking-widest uppercase cursor-pointer text-outline hover:text-on-surface rounded-none"
        >
          RETURN TO BLUEPRINT (SCENE 02)
        </button>

        <button
          onClick={() => onNavigate('scene04', 'push')}
          disabled={craftedItems.length === 0}
          className={`
            px-5 py-2.5 text-xs font-mono font-bold tracking-widest uppercase cursor-pointer rounded-none shadow-[4px_4px_0px_#000]
            ${craftedItems.length > 0 
              ? 'bg-secondary text-black hover:bg-primary transition-all duration-300' 
              : 'bg-neutral-800 text-outline border border-[#333]'
            }
          `}
        >
          {craftedItems.length > 0 ? 'GO TO ASCENSION PILLAR (SCENE 04)' : 'FORGE 1 ARTIFACT TO UNLOCK ASCENSION'}
        </button>
      </div>

    </div>
  );
}
