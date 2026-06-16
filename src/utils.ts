import { ForgedItem, ForgerAlloy, SkillNode } from './types';

export const ARCHETYPES = [
  {
    name: 'Monolith of Will',
    archetype: 'Monolith' as const,
    color: '#ff571a',
    lore: 'A dense slab of silicon-carbon composite, engineered to absorb high mental torque and ground chaotic visual inputs.',
  },
  {
    name: 'The Archon Prism',
    archetype: 'Prism' as const,
    color: '#ffb59e',
    lore: 'A crystalline prism that refracts uniform raw information into multiple specialized skill frequencies without decay.',
  },
  {
    name: 'The Spark Terminal',
    archetype: 'Spark Terminal' as const,
    color: '#fd7200',
    lore: 'A resonant transceiver that intercepts fleeting thoughts and structures them as permanent digital blueprints.',
  },
  {
    name: 'The Axiom Spear',
    archetype: 'Axiom Spear' as const,
    color: '#ffb68f',
    lore: 'A hyper-focused shaft of concentrated logic, capable of dissecting blockages and cutting through complex problems.',
  },
];

export const generateForgedItem = (alloy: ForgerAlloy, customName?: string): ForgedItem => {
  const sum = alloy.knowledge + alloy.repetition + alloy.mindset + alloy.network;
  const ratioKnowledge = alloy.knowledge / sum;
  const ratioRepetition = alloy.repetition / sum;
  const ratioMindset = alloy.mindset / sum;
  
  // Pick an archetype based on the dominant alloy element
  let selected = ARCHETYPES[0];
  if (ratioKnowledge > 0.35) {
    selected = ARCHETYPES[1]; // Prism
  } else if (ratioRepetition > 0.35) {
    selected = ARCHETYPES[3]; // Axiom Spear
  } else if (ratioMindset > 0.35) {
    selected = ARCHETYPES[2]; // Spark Terminal
  }
  
  const id = `forge-${Math.random().toString(36).substr(2, 9)}`;
  const dateStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  // calculation of "purity" based on optimization of ratios (balanced yet intense)
  const purityVal = Math.round(80 + (sum / 400) * 15 + Math.random() * 5);
  const purity = Math.min(100, Math.max(50, purityVal));

  return {
    id,
    name: customName || `AETHER [${selected.archetype.toUpperCase()}] // ${id.toUpperCase()}`,
    archetype: selected.archetype,
    alloy: { ...alloy },
    purity,
    lore: selected.lore,
    color: selected.color,
    forgedAt: dateStr,
  };
};

export const INITIAL_SKILL_NODES: SkillNode[] = [
  // Logic
  { id: 'n1', name: 'Syntactic Logic', category: 'logic', description: 'Understanding absolute coding directives, type checking, and operational constraints.', active: true, intensity: 85, quest: 'Establish clean TypeScript schema models for your project data storage.' },
  { id: 'n2', name: 'Algorithmic Synthesis', category: 'logic', description: 'Deconstructing dynamic problems and reassembling them inside low-level loops.', active: false, intensity: 40, quest: 'Write a memoized search function to locate active database nodes in constant time.' },
  
  // Aesthetic
  { id: 'n3', name: 'Brutalist Contrast', category: 'aesthetic', description: 'Applying striking typographic scale, high-value colors, and deliberate spacing metrics.', active: true, intensity: 90, quest: 'Design a web frame with generous negative space and a high-contrast theme layout.' },
  { id: 'n4', name: 'Dynamic Motion Playback', category: 'aesthetic', description: 'Guiding user vision via timed physics impulses, sliding paths, and smooth ease transitions.', active: false, intensity: 30, quest: 'Implement an enter-transition layout with standard framer-motion slide offsets.' },
  
  // Agency
  { id: 'n5', name: 'Willpower Extraction', category: 'agency', description: 'Channeling internal restlessness into tangible modules, codebases, and digital assets.', active: true, intensity: 75, quest: 'Set a Pomodoro sprint timer to complete your critical task list without logging off.' },
  { id: 'n6', name: 'Axiom Execution', category: 'agency', description: 'Completing full product loops without hesitating, ignoring distractions or fatigue.', active: false, intensity: 50, quest: 'Implement the full functional API pipeline from the client form down to server controllers.' },

  // Network
  { id: 'n7', name: 'Resonant Mentorship', category: 'network', description: 'Connecting node endpoints with experienced minds to pull external knowledge packets.', active: false, intensity: 20, quest: 'Perform an active mentor Q&A chat to audit your system security structure.' },
  { id: 'n8', name: 'Broadcast Value', category: 'network', description: 'Streaming built solutions outwards to match available economic demands.', active: false, intensity: 15, quest: 'Publish a public GitHub repository with comprehensive project setup instructions.' },
];
