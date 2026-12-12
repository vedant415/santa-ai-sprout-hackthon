import type { ElfId } from '../types/workshop';

export interface CharacterProfile {
  id: ElfId | 'santa';
  name: string;
  givenName: string;
  roleTitle: string;
  personality: string;
  focusAreas: string[];
  motto: string;
  imagePath: string;
  accentColor: string;
  subtleBorderClass: string;
  subtleTintClass: string;
  textAccentClass: string;
}

export const WORKSHOP_HERO_IMAGE = '/src/assets/images/workshop_hero_scene_1796921682549.jpg';

export const ELF_PROFILES: Record<ElfId, CharacterProfile> = {
  practical: {
    id: 'practical',
    name: 'Practical Elf',
    givenName: 'Alden',
    roleTitle: 'Alden · Master of Craft & Value',
    personality: 'Intelligent, logical, economical',
    focusAreas: ['Budget discipline', 'Everyday usefulness', 'Build quality', 'Long-term value'],
    motto: 'A great gift still earns its place on a Tuesday afternoon six months from now.',
    imagePath: '/src/assets/images/elf_practical_portrait_1796921682818.jpg',
    accentColor: '#4ADE80',
    subtleBorderClass: 'border-emerald-400/25',
    subtleTintClass: 'bg-emerald-950/35',
    textAccentClass: 'text-emerald-300',
  },
  sentimental: {
    id: 'sentimental',
    name: 'Sentimental Elf',
    givenName: 'Clara',
    roleTitle: 'Clara · Keeper of Memories',
    personality: 'Warm, thoughtful, deeply emotional',
    focusAreas: ['Personal meaning', 'Recipient interests', 'Shared memories', 'Emotional resonance'],
    motto: 'The finest wrapping cannot rival a gift that quietly says: I truly know you.',
    imagePath: '/src/assets/images/elf_sentimental_portrait_1796921682651.jpg',
    accentColor: '#FB7185',
    subtleBorderClass: 'border-rose-400/25',
    subtleTintClass: 'bg-rose-950/30',
    textAccentClass: 'text-rose-300',
  },
  chaotic: {
    id: 'chaotic',
    name: 'Chaotic Elf',
    givenName: 'Pippin',
    roleTitle: 'Pippin · Architect of Delight',
    personality: 'Funny, unpredictable, wildly creative',
    focusAreas: ['Unusual discoveries', 'Playful creativity', 'Unexpected pairings', 'Pure entertainment'],
    motto: 'If nobody laughs or gasps when the ribbon comes off, we left magic on the table.',
    imagePath: '/src/assets/images/elf_chaotic_portrait_1796921683225.jpg',
    accentColor: '#FBBF24',
    subtleBorderClass: 'border-amber-400/30',
    subtleTintClass: 'bg-amber-950/30',
    textAccentClass: 'text-amber-300',
  },
};

export const SANTA_PROFILE: CharacterProfile = {
  id: 'santa',
  name: 'Santa Claus',
  givenName: 'Nicholas',
  roleTitle: 'Chief Gift Steward',
  personality: 'Wise, humorous, decisive',
  focusAreas: ['Weighs all three proposals', 'Guards your budget', 'Honors recipient fit', 'Delivers one verdict'],
  motto: 'Three sharp minds make for a lively table—and one unmistakably right choice.',
  imagePath: '/src/assets/images/santa_claus_portrait_1796921686065.jpg',
  accentColor: '#DAB358',
  subtleBorderClass: 'border-[#dab358]/40',
  subtleTintClass: 'bg-[#2a1518]/40',
  textAccentClass: 'text-[#f0cf7b]',
};

export const ORDERED_ELVES: CharacterProfile[] = [
  ELF_PROFILES.practical,
  ELF_PROFILES.sentimental,
  ELF_PROFILES.chaotic,
];

const MYSTERY_LETTERS = ['A', 'B', 'C'] as const;

export function getMysteryElfLabel(
  elfId: ElfId,
  blindOrder: ElfId[]
): { letter: string; title: string; shortTag: string } {
  const idx = blindOrder.indexOf(elfId);
  const letter = MYSTERY_LETTERS[idx >= 0 ? idx : 0];
  return {
    letter,
    title: `Mystery Elf ${letter}`,
    shortTag: `Elf ${letter}`,
  };
}
