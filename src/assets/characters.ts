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
    name: 'Kenz',
    skinUrl: staticFile('skins/char1.png'),
    armStyle: 'classic', // ubah ke 'slim' jika skin memakai lengan 3px (Alex)
    pupilColor: '#800000', // merah maroon
  },
  char2: {
    id: 'char2',
    name: 'Kasya',
    skinUrl: staticFile('skins/char2.png'),
    armStyle: 'classic',
    pupilColor: '#D8A0D8', // magenta pudar
  },
  char3: {
    id: 'char3',
    name: 'Kairo',
    skinUrl: staticFile('skins/char3.png'),
    armStyle: 'slim',
    pupilColor: '#2B1D14', // cokelat default
  },
  char4: {
    id: 'char4',
    name: 'Rian',
    skinUrl: staticFile('skins/char4.png'),
    armStyle: 'classic',
    pupilColor: '#1E3A8A', // biru tua
  },
};
