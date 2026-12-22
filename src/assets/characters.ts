import { staticFile } from 'remotion';
import type { FaceConfig } from './expressions';

export type ArmStyle = 'classic' | 'slim';

export type CharacterId = 'char1' | 'char2' | 'char3' | 'char4';

export type CharacterConfig = {
  id: CharacterId;
  name: string;
  skinUrl: string;
  armStyle: ArmStyle;
  pupilColor?: string;
  skinColor?: string; // dipakai kelopak mata saat berkedip
  face?: FaceConfig;
};

export const CHARACTERS: Record<CharacterId, CharacterConfig> = {
  char1: {
    id: 'char1',
    name: 'Karakter 1',
    skinUrl: staticFile('skins/char1.png'),
    armStyle: 'classic', // ubah ke 'slim' jika skin memakai lengan 3px (Alex)
  },
  char2: {
    id: 'char2',
    name: 'Karakter 2',
    skinUrl: staticFile('skins/char2.png'),
    armStyle: 'classic',
  },
  char3: {
    id: 'char3',
    name: 'Karakter 3',
    skinUrl: staticFile('skins/char3.png'),
    armStyle: 'slim',
  },
  char4: {
    id: 'char4',
    name: 'Karakter 4',
    skinUrl: staticFile('skins/char4.png'),
    armStyle: 'classic',
  },
};
