export type SceneId = 'scene01' | 'scene02' | 'scene03' | 'scene04';

export type TransitionType = 'push' | 'push_back' | 'none';

export interface ForgerAlloy {
  knowledge: number;
  repetition: number;
  mindset: number;
  network: number;
}

export interface ForgedItem {
  id: string;
  name: string;
  archetype: 'Monolith' | 'Prism' | 'Spark Terminal' | 'Axiom Spear';
  alloy: ForgerAlloy;
  purity: number;
  lore: string;
  color: string;
  forgedAt: string;
}

export interface SkillNode {
  id: string;
  name: string;
  category: 'logic' | 'aesthetic' | 'agency' | 'network';
  description: string;
  active: boolean;
  intensity: number;
  quest?: string;
}
