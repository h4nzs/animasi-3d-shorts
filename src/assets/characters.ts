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
    skinColor: '#EFE3EE',
    face: {
      pupilColor: '#800000',
      skinColor: '#EFE3EE',
      eyeWidth: 2,
      eyeHeight: 1,
      eyeY: 2.0, // baris pixel kedua dari bawah, dinaikkan 0.5 px (grid 8x8)
      mouthY: 0.8,
      showShine: false,
    },
  },
  char2: {
    id: 'char2',
    name: 'Kasya',
    skinUrl: staticFile('skins/char2.png'),
    armStyle: 'classic',
    pupilColor: '#D8A0D8', // magenta pudar
    skinColor: '#F5C6AE',
    face: {
      pupilColor: '#D8A0D8',
      skinColor: '#F5C6AE',
      eyeWidth: 2,
      eyeHeight: 2,
      eyeY: 1.9, // diturunkan 1 px dari 2.9
      mouthY: 0.8, // sedikit lebih bawah dari Kairo/Rian
      showShine: true,
    },
  },
  char3: {
    id: 'char3',
    name: 'Kairo',
    skinUrl: staticFile('skins/char3.png'),
    armStyle: 'slim',
    pupilColor: '#2B1D14', // cokelat default
    skinColor: '#DAA691',
    face: {
      pupilColor: '#2B1D14',
      skinColor: '#DAA691',
      eyeWidth: 2,
      eyeHeight: 2,
      eyeY: 3.1,
      mouthY: 0.95, // atas pixel baris pertama dari bawah
      showShine: true,
    },
  },
  char4: {
    id: 'char4',
    name: 'Rian',
    skinUrl: staticFile('skins/char4.png'),
    armStyle: 'classic',
    pupilColor: '#1E3A8A', // biru tua
    skinColor: '#EBAE80',
    face: {
      pupilColor: '#1E3A8A',
      skinColor: '#EBAE80',
      eyeWidth: 2,
      eyeHeight: 2,
      eyeY: 2.6, // diturunkan 0.5 px dari 3.1
      mouthY: 0.95, // sama seperti Kairo
      showShine: true,
    },
  },
};
