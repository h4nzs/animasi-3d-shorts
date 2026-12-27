import { staticFile } from 'remotion';
import type { FaceConfig } from './expressions';

export type ArmStyle = 'classic' | 'slim';

export type CharacterId =
  | 'char1'
  | 'char2'
  | 'char3'
  | 'char4'
  | 'char5'
  | 'char6'
  | 'char7'
  | 'char8'
  | 'char9'
  | 'char10'
  | 'char11'
  | 'char12'
  | 'char13'
  | 'char14'
  | 'char15'
  | 'char16'
  | 'char17'
  | 'char18'
  | 'char19';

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
  char5: {
    id: 'char5',
    name: 'Maren',
    skinUrl: staticFile('skins/char5.png'),
    armStyle: 'slim',
    pupilColor: '#2E1D26',
    skinColor: '#E4C0C4',
    face: {
      pupilColor: '#2E1D26',
      skinColor: '#E4C0C4',
      browColor: '#1B1418',
      eyeWidth: 1.85,
      eyeHeight: 1.65,
      eyeSpacing: 1.8,
      eyeY: 2.05,
      mouthY: 0.8,
      mouthWidth: 1.55,
      showShine: true,
    },
  },
  char6: {
    id: 'char6',
    name: 'Silas',
    skinUrl: staticFile('skins/char6.png'),
    armStyle: 'slim',
    pupilColor: '#1B1310',
    skinColor: '#F4C9AE',
    face: {
      pupilColor: '#1B1310',
      skinColor: '#F4C9AE',
      browColor: '#0F0D0C',
      eyeWidth: 0.95,
      eyeHeight: 0.62,
      pupilWidth: 0.62,
      pupilHeight: 0.45,
      eyeSpacing: 0.95,
      eyeY: 0.95,
      mouthY: 0.28,
      mouthWidth: 0.85,
      showShine: false,
      showBrows: false,
    },
  },
  char7: {
    id: 'char7',
    name: 'Ingrid',
    skinUrl: staticFile('skins/char7.png'),
    armStyle: 'slim',
    pupilColor: '#3B2A22',
    skinColor: '#D4A698',
    face: {
      pupilColor: '#3B2A22',
      skinColor: '#D4A698',
      browColor: '#4A342B',
      eyeWidth: 1.85,
      eyeHeight: 1.75,
      eyeSpacing: 1.8,
      eyeY: 2.0,
      mouthY: 0.8,
      mouthWidth: 1.65,
      showShine: true,
    },
  },
  char8: {
    id: 'char8',
    name: 'Noelle',
    skinUrl: staticFile('skins/char8.png'),
    armStyle: 'slim',
    pupilColor: '#4B2038',
    skinColor: '#DCC7CE',
    face: {
      pupilColor: '#4B2038',
      skinColor: '#DCC7CE',
      browColor: '#3B1728',
      eyeWidth: 1.8,
      eyeHeight: 1.7,
      eyeSpacing: 1.75,
      eyeY: 2.0,
      mouthY: 0.78,
      mouthWidth: 1.5,
      showShine: true,
    },
  },
  char9: {
    id: 'char9',
    name: 'Soren',
    skinUrl: staticFile('skins/char9.png'),
    armStyle: 'slim',
    pupilColor: '#3D5E78',
    skinColor: '#EEF2F5',
    face: {
      pupilColor: '#3D5E78',
      skinColor: '#EEF2F5',
      eyeWhiteColor: '#DCE8F2',
      browColor: '#2B333D',
      eyeWidth: 1.85,
      eyeHeight: 1.7,
      eyeSpacing: 1.8,
      eyeY: 1.95,
      mouthY: 0.78,
      mouthWidth: 1.55,
      showShine: true,
    },
  },
  char10: {
    id: 'char10',
    name: 'Lucian',
    skinUrl: staticFile('skins/char10.png'),
    armStyle: 'slim',
    pupilColor: '#3D3D46',
    skinColor: '#F0E2DC',
    face: {
      pupilColor: '#3D3D46',
      skinColor: '#F0E2DC',
      browColor: '#A9A9B2',
      eyeWidth: 1.85,
      eyeHeight: 1.75,
      eyeSpacing: 1.8,
      eyeY: 1.95,
      mouthY: 0.78,
      mouthWidth: 1.55,
      showShine: true,
    },
  },
  char11: {
    id: 'char11',
    name: 'Devon',
    skinUrl: staticFile('skins/char11.png'),
    armStyle: 'slim',
    pupilColor: '#3E2A20',
    skinColor: '#DDA68A',
    face: {
      pupilColor: '#3E2A20',
      skinColor: '#DDA68A',
      browColor: '#2B1D17',
      eyeWidth: 1.85,
      eyeHeight: 1.75,
      eyeSpacing: 1.8,
      eyeY: 2.05,
      mouthY: 0.8,
      mouthWidth: 1.65,
      showShine: true,
    },
  },
  char12: {
    id: 'char12',
    name: 'Dorian',
    skinUrl: staticFile('skins/char12.png'),
    armStyle: 'slim',
    pupilColor: '#2B1D14',
    skinColor: '#ECC0AE',
    face: {
      pupilColor: '#2B1D14',
      skinColor: '#ECC0AE',
      browColor: '#231D1B',
      eyeWidth: 1.9,
      eyeHeight: 2.0,
      eyeSpacing: 1.85,
      eyeY: 2.45,
      mouthY: 0.9,
      mouthWidth: 1.75,
      showShine: true,
    },
  },
  char13: {
    id: 'char13',
    name: 'Kasper',
    skinUrl: staticFile('skins/char13.png'),
    armStyle: 'classic',
    pupilColor: '#241C15',
    skinColor: '#A68062',
    face: {
      pupilColor: '#241C15',
      skinColor: '#A68062',
      browColor: '#1F1A15',
      mouthColor: '#232525',
      eyeWidth: 1.75,
      eyeHeight: 1.35,
      eyeSpacing: 1.8,
      eyeY: 3.0,
      mouthY: 1.3,
      mouthWidth: 1.2,
      showShine: true,
    },
  },
  char14: {
    id: 'char14',
    name: 'Oskar',
    skinUrl: staticFile('skins/char14.png'),
    armStyle: 'classic',
    pupilColor: '#3A2B22',
    skinColor: '#F5D3B0',
    face: {
      pupilColor: '#3A2B22',
      skinColor: '#F5D3B0',
      browColor: '#5A4030',
      mouthColor: '#4B4B4B',
      eyeWidth: 1.85,
      eyeHeight: 1.75,
      eyeSpacing: 1.8,
      eyeY: 5.15,
      mouthY: 1.7,
      mouthWidth: 1.1,
      showShine: true,
    },
  },
  char15: {
    id: 'char15',
    name: 'Tobias',
    skinUrl: staticFile('skins/char15.png'),
    armStyle: 'slim',
    pupilColor: '#3C4654',
    skinColor: '#F0C8BC',
    face: {
      pupilColor: '#3C4654',
      skinColor: '#F0C8BC',
      browColor: '#5A5F66',
      eyeWidth: 1.75,
      eyeHeight: 1.65,
      eyeSpacing: 1.75,
      eyeY: 1.9,
      mouthY: 0.78,
      mouthWidth: 1.5,
      showShine: true,
    },
  },
  char16: {
    id: 'char16',
    name: 'Elise',
    skinUrl: staticFile('skins/char16.png'),
    armStyle: 'slim',
    pupilColor: '#4A2F22',
    skinColor: '#DBA482',
    face: {
      pupilColor: '#4A2F22',
      skinColor: '#DBA482',
      browColor: '#3A261E',
      eyeWidth: 1.8,
      eyeHeight: 1.7,
      eyeSpacing: 1.72,
      eyeY: 1.9,
      mouthY: 0.75,
      mouthWidth: 1.45,
      showShine: true,
    },
  },
  char17: {
    id: 'char17',
    name: 'Juno',
    skinUrl: staticFile('skins/char17.png'),
    armStyle: 'slim',
    pupilColor: '#3B4A59',
    skinColor: '#D4A59B',
    face: {
      pupilColor: '#3B4A59',
      skinColor: '#D4A59B',
      browColor: '#6E6E76',
      mouthColor: '#DDDDDF',
      eyeWidth: 1.75,
      eyeHeight: 1.35,
      eyeSpacing: 1.75,
      eyeY: 2.9,
      mouthY: 0.85,
      mouthWidth: 1.1,
      showShine: true,
    },
  },
  char18: {
    id: 'char18',
    name: 'Roan',
    skinUrl: staticFile('skins/char18.png'),
    armStyle: 'classic',
    pupilColor: '#3F2B1D',
    skinColor: '#F0C6A8',
    face: {
      pupilColor: '#3F2B1D',
      skinColor: '#F0C6A8',
      browColor: '#33241B',
      eyeWidth: 1.8,
      eyeHeight: 1.55,
      eyeSpacing: 1.8,
      eyeY: 2.55,
      mouthY: 0.68,
      mouthWidth: 1.9,
      showShine: true,
    },
  },
  char19: {
    id: 'char19',
    name: 'Onyx',
    skinUrl: staticFile('skins/char19.png'),
    armStyle: 'slim',
  },
};
