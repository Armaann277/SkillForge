import React, { useState, useEffect } from 'react';
import { SceneId, TransitionType, ForgedItem } from '../types';
import { Sparkles, Trophy, Anchor, Volume2, Shield, Gem, ListRestart, HelpCircle } from 'lucide-react';

interface AscensionSceneProps {
  onNavigate: (target: SceneId, transitionOverride?: TransitionType) => void;
  craftedItems: ForgedItem[];
}

export default function AscensionScene({ onNavigate, craftedItems }: AscensionSceneProps) {
  const [selectedItem, setSelectedItem] = useState<ForgedItem | null>(null);
  const [isMeditating, setIsMeditating] = useState(false);
  const [synapticAccord, setSynapticAccord] = useState(84);
  const [projectionPower, setProjectionPower] = useState(250); // MW power output

  useEffect(() => {
    // Select first item by default if available
    if (craftedItems.length > 0 && !selectedItem) {
      setSelectedItem(craftedItems[0]);
    }
  }, [craftedItems, selectedItem]);

  const handleSelectItem = (item: ForgedItem) => {
    setSelectedItem(item);
    // Project different power output based on purity and alloy formula
    const basePower = item.purity * 2.5;
    const formulaWeight = (item.alloy.knowledge * 1.5) + (item.alloy.mindset * 2);
    setProjectionPower(Math.round(basePower + formulaWeight));
    setSynapticAccord(Math.min(100, Math.max(40, Math.round(70 + (item.purity / 4)))));
  };

  const triggerMeditationPulse = () => {
    setIsMeditating(true);
    setSynapticAccord(prev => Math.min(100, prev + 2));
    setTimeout(() => {
      setIsMeditating(false);
    }, 2000);
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none" id="ascension-container">
      
      {/* Cinematic header - Refactored for SkillForge */}
      <div className="text-center space-y-2 py-4 border-b border-outline-variant max-w-3xl mx-auto">
        <span className="font-mono text-xs text-primary font-bold uppercase tracking-widest">[SYSTEM.SECTOR_04 // ASCENSION CONDUIT]</span>
        <h1 className="font-display-hero text-4xl sm:text-5xl md:text-6xl tracking-widest text-on-surface uppercase leading-none">
          THE CRYSTALLIZATION CHAMBER
        </h1>
        <p className="text-outline text-xs sm:text-sm font-sans mx-auto max-w-xl">
          Observe your accumulated xp achievements, crystallize completed skill milestones, and align project components inside the ultimate structural presentation node.
        </p>
      </div>

      {/* Main Alignment Chamber split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
        
        {/* Left Column: Aligned Pillar Core & Sound Meditations */}
        <div className="col-span-1 lg:col-span-6 space-y-6 flex flex-col items-center">
          
          {/* Visual Ascension Pillar Core */}
          <div className="border border-outline-variant bg-[#0b0b0b] w-full p-8 flex flex-col items-center relative overflow-hidden min-h-[440px] justify-between">
            {/* Celestial cross grid lines */}
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-outline-variant/20 -translate-x-1/2" />
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-outline-variant/20 -translate-y-1/2" />
            
            {/* Top cosmic coords */}
            <div className="absolute top-3 left-4 font-mono text-[9px] text-outline">
              [VAULT.AZIMUTH_04]
            </div>
            <div className="absolute top-3 right-4 font-mono text-[9px] text-outline">
              HARMONY: SUCCESS
            </div>

            <div className="text-center z-10">
              <span className="text-[10px] font-mono text-secondary tracking-widest uppercase border border-secondary/20 p-1 px-3 bg-black/60">
                ACTIVE FOCUS CYLINDER
              </span>
            </div>

            {/* Interactive Visual Aligned Item Pillar with Pulsating Glow */}
            <div className="relative my-8 flex items-center justify-center w-full h-56">
              
              {/* Spinning orbital geometric rings */}
              <div className={`absolute w-44 h-44 rounded-full border border-dashed border-primary-container/25 transition-transform duration-1000 ${isMeditating ? 'rotate-90 animate-spin' : 'animate-pulse'}`} />
              <div className="absolute w-28 h-28 rounded-full border border-double border-secondary/20 animate-pulse" />
              
              {/* Aligned beam pillar vertical line */}
              <div 
                className={`w-[6px] h-full bg-gradient-to-t from-transparent via-primary-container to-transparent blur-[2px] transition-all duration-700`}
                style={{
                  boxShadow: isMeditating 
                    ? '0 0 35px #ff571a, 0 0 75px #fd7200' 
                    : selectedItem 
                      ? `0 0 20px ${selectedItem.color}` 
                      : '0 0 10px rgba(255,87,26,0.2)'
                }}
              />

              {/* Central Projecting Glyph Emblem */}
              {selectedItem ? (
                <div 
                  className="absolute w-12 h-12 bg-[#0e0e0e] border-2 rotate-45 flex items-center justify-center transition-all duration-500 hover:rotate-90"
                  style={{ borderColor: selectedItem.color }}
                >
                  <Gem 
                    className="w-5 h-5 -rotate-45" 
                    style={{ color: selectedItem.color }} 
                  />
                  {/* Internal floating sparks */}
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white rounded-none" />
                </div>
              ) : (
                <div className="absolute w-10 h-10 bg-[#0e0e0e] border border-outline-variant rotate-45 flex items-center justify-center animate-pulse">
                  <Anchor className="w-4 h-4 -rotate-45 text-outline" />
                </div>
              )}

              {/* Sound waves emanating if meditating */}
              {isMeditating && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="absolute w-36 h-36 border border-primary bg-primary/5 select-none animate-ping rounded-none opacity-40" />
                  <div className="absolute w-60 h-60 border border-secondary select-none animate-ping rounded-none opacity-20" />
                </div>
              )}
            </div>

            {/* Bottom active alignment indicators */}
            <div className="w-full z-10 text-center space-y-2">
              <div className="text-[10px] font-mono text-outline uppercase tracking-wider">
                {selectedItem ? `PROJECTION SYSTEM: "${selectedItem.name.toUpperCase()}"` : 'NO ACTIVE PROJECTION CAPTURED'}
              </div>
              <div className="font-mono text-xs font-bold text-on-surface">
                RESONANT FREQ: {projectionPower} <span className="text-primary-container">MW</span> // CODES_SYNDICATE
              </div>
            </div>

          </div>

          {/* Sound / Focus Meditation Controls Panel */}
          <div className="border border-outline-variant bg-[#111111] p-5 w-full space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-mono text-xs font-bold text-on-surface uppercase tracking-wide">
                [MEDITATION LOOP SIGNAL]
              </h4>
              <Volume2 className="w-4 h-4 text-outline" />
            </div>
            
            <p className="text-[11px] text-outline leading-relaxed">
              Synthesize a calming, visual frequency loop to align scatter thoughts. Click below to emit sound chimes and stabilize your brain accord state.
            </p>

            <button
              onClick={triggerMeditationPulse}
              disabled={isMeditating}
              className={`
                w-full py-2.5 border text-xs font-mono font-bold tracking-widest uppercase transition-all duration-300 cursor-pointer rounded-none
                ${isMeditating 
                  ? 'bg-primary border-primary text-black animate-pulse' 
                  : 'bg-surface-container border-outline/70 text-outline hover:border-primary hover:text-on-surface'
                }
              `}
            >
              {isMeditating ? 'EMITTING SONIC PULSE wave...' : 'TRIGGER MEDITATION PULSE'}
            </button>
          </div>

        </div>

        {/* Right Column: Injected Relic Archives List & projected logs */}
        <div className="col-span-1 lg:col-span-6 space-y-6">
          
          {/* Aligned statistics card */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-outline bg-[#0e0e0e] p-4 font-mono text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-primary" />
              <div className="text-[9px] text-outline">SYNAPTIC ACCORD</div>
              <div className="text-3xl font-bold text-on-surface mt-1">{synapticAccord}%</div>
              <div className="text-[8px] text-outline/50 mt-1">[STABILITY: LOCKED]</div>
            </div>
            
            <div className="border border-outline bg-[#0e0e0e] p-4 font-mono text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-secondary" />
              <div className="text-[9px] text-outline">EMISSION CAPACITY</div>
              <div className="text-3xl font-bold text-secondary mt-1">{projectionPower} MW</div>
              <div className="text-[8px] text-outline/50 mt-1">[OUTPUT RATE: IDEAL]</div>
            </div>
          </div>

          {/* Select and Aligned Item Projection Specs - Refactored for SkillForge */}
          <div className="border border-outline-variant bg-[#111111]/85">
            <div className="h-11 border-b border-outline-variant bg-surface-container-low flex items-center px-4 font-mono text-xs font-bold text-outline">
              <span>SELECT EARNED MILESTONE TO EVALUATE</span>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              {craftedItems.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-[11px] text-outline leading-snug">
                    Select any completed skill project or milestone achievement from your secure Skill Vault inventory. Projecting them onto the calibration laser evaluates depth and validates your accumulated credentials.
                  </p>

                  {/* Horizontal Scroll / Stack of Crafted items */}
                  <div className="flex flex-wrap gap-2.5 max-h-[140px] overflow-y-auto pr-2">
                    {craftedItems.map((item) => {
                      const isSelected = selectedItem?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectItem(item)}
                          className={`
                            px-3 py-2 border font-mono text-xs text-left transition-all duration-300 flex items-center gap-2 relative rounded-none cursor-pointer
                            ${isSelected 
                              ? 'bg-surface-container border-primary text-primary shadow-[inset_0_0_8px_rgba(255,181,158,0.06)]' 
                              : 'bg-surface-container-lowest border-outline-variant/60 text-outline hover:border-outline hover:text-on-surface'
                            }
                          `}
                        >
                          <span className="w-1.5 h-1.5 rounded-none" style={{ backgroundColor: item.color }} />
                          <span className="font-bold">{item.name.replace('AETHER [', '').replace(']', '')}</span>
                          <span className="text-[9px] text-outline/70">({item.purity}%)</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Projected Details Module */}
                  {selectedItem && (
                    <div className="border border-outline-variant bg-[#0c0c0c] p-4 space-y-3 relative overflow-hidden animate-fade-in-down">
                      <div className="absolute top-0 right-0 w-2 h-2" style={{ backgroundColor: selectedItem.color }} />
                      
                      <div className="flex justify-between items-center pb-2 border-b border-outline-variant/30">
                        <span className="font-mono text-[10px] text-outline uppercase">[ALIGNMENT STATUS: MAX]</span>
                        <span className="font-mono text-[10px] text-on-surface" style={{ color: selectedItem.color }}>
                          {selectedItem.archetype.toUpperCase()} CONFIG
                        </span>
                      </div>

                      <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 font-mono text-[10px]">
                        <div>
                          <span className="text-outline block">KNOWLEDGE:</span>
                          <span className="text-on-surface font-bold">{selectedItem.alloy.knowledge}%</span>
                        </div>
                        <div>
                          <span className="text-outline block">REPETITION:</span>
                          <span className="text-on-surface font-bold">{selectedItem.alloy.repetition}%</span>
                        </div>
                        <div>
                          <span className="text-outline block">MINDSET:</span>
                          <span className="text-on-surface font-bold">{selectedItem.alloy.mindset}%</span>
                        </div>
                        <div>
                          <span className="text-outline block">NETWORK:</span>
                          <span className="text-on-surface font-bold">{selectedItem.alloy.network}%</span>
                        </div>
                      </div>

                      <p className="text-xs text-on-surface-variant font-sans leading-relaxed pt-2">
                        "{selectedItem.lore}"
                      </p>

                      <div className="pt-2 flex items-center justify-between text-[9px] font-mono text-outline/65">
                        <span>BluePRINT LOCK: {selectedItem.id.toUpperCase()}</span>
                        <span>FORGED AT {selectedItem.forgedAt}</span>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="py-12 border border-dashed border-outline-variant/40 bg-surface-container-low/10 text-center font-sans">
                  <Trophy className="w-8 h-8 text-outline-variant mx-auto mb-2" />
                  <p className="font-mono text-xs font-bold uppercase mb-1">INVENTORY SYSTEM SECURE</p>
                  <p className="text-xs text-outline max-w-sm mx-auto p-4">
                    There are no forged artifacts inside this database context. Go back to SCENE 03 to weld custom alloys first.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Navigation footer layout mapping xpaths */}
      <div className="pt-8 border-t border-outline-variant/45 flex flex-col sm:flex-row justify-between items-center gap-4">
        <button 
          onClick={() => onNavigate('scene02', 'push_back')}
          className="px-5 py-2.5 bg-surface-container border border-outline text-xs font-mono font-bold hover:bg-surface-container-high transition-colors tracking-widest uppercase cursor-pointer text-outline hover:text-on-surface rounded-none"
        >
          RETURN TO BLUEPRINTS (SCENE 02)
        </button>

        <button 
          onClick={() => onNavigate('scene03', 'push_back')}
          className="px-5 py-2.5 bg-surface-container border border-outline text-xs font-mono font-bold hover:bg-surface-container-high transition-colors tracking-widest uppercase cursor-pointer text-outline hover:text-on-surface rounded-none"
        >
          RETURN TO FORGE (SCENE 03)
        </button>
      </div>

    </div>
  );
}
