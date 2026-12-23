import type { Pack } from './grow.ts';

export type Look = { id: string; name: string; at: number; pack?: Pack };
export type Eye = 'dot' | 'big' | 'sleepy' | 'one' | 'x' | 'heart' | 'star' | 'money' | 'tiny' | 'side';
export type Mouth = 'smile' | 'teeth' | 'fangs' | 'o' | 'tongue' | 'flat' | 'lips' | 'wobble';
export type Extra = 'brows' | 'monocle' | 'nose' | 'tear' | 'blush' | 'stache' | 'shades';
export type Face = Look & { eye: Eye; mouth: Mouth; extra?: Extra[] };
export type Flour = Look & { fill: string; edge: string; spots?: string[]; bands?: string[] };
const m = { at: 0, pack: 'moods' } as const, f = { at: 0, pack: 'flours' } as const;
export const FACES: Face[] = [
  { id: 'plain', name: 'Hungry', at: 0, eye: 'big', mouth: 'smile' },
  { id: 'angry', name: 'Hangry', at: 3, eye: 'big', mouth: 'teeth', extra: ['brows'] },
  { id: 'sleepy', name: 'Proofing', at: 9, eye: 'sleepy', mouth: 'o' },
  { id: 'silly', name: 'Silly', at: 15, eye: 'side', mouth: 'tongue', extra: ['blush'] },
  { id: 'cyclops', name: 'Cyclops', at: 21, eye: 'one', mouth: 'teeth' },
  { id: 'gone', name: 'Overfed', at: 27, eye: 'x', mouth: 'wobble' },
  { id: 'vampire', name: 'Count Crust', ...m, eye: 'big', mouth: 'fangs', extra: ['brows'] },
  { id: 'clown', name: 'Bad Clown', ...m, eye: 'star', mouth: 'teeth', extra: ['nose', 'blush'] },
  { id: 'fancy', name: 'Sir Loaf', ...m, eye: 'big', mouth: 'flat', extra: ['monocle', 'stache'] },
  { id: 'love', name: 'In Love', ...m, eye: 'heart', mouth: 'lips', extra: ['blush'] },
  { id: 'rich', name: 'Big Dough', ...m, eye: 'money', mouth: 'teeth' },
  { id: 'cool', name: 'Too Cool', ...m, eye: 'big', mouth: 'flat', extra: ['shades'] },
  { id: 'cry', name: 'Drama', ...m, eye: 'big', mouth: 'wobble', extra: ['tear'] },
  { id: 'beans', name: 'Bean Eyes', ...m, eye: 'tiny', mouth: 'flat', extra: ['blush'] },
  { id: 'dad', name: 'Dad', ...m, eye: 'dot', mouth: 'smile', extra: ['stache', 'brows'] },
  { id: 'spy', name: 'Undercover', ...m, eye: 'side', mouth: 'lips', extra: ['shades', 'stache'] },
];
export const FLOURS: Flour[] = [
  { id: 'plain', name: 'Plain', at: 0, fill: '#FFCB57', edge: '#F29A2E' },
  { id: 'berry', name: 'Strawberry', at: 6, fill: '#FF7DB0', edge: '#E8437F', spots: ['#FFF3B0'] },
  { id: 'choc', name: 'Chocolate', at: 12, fill: '#A8623A', edge: '#7C3F22', spots: ['#5A2A14'] },
  { id: 'mint', name: 'Mint Chip', at: 18, fill: '#6FF0C0', edge: '#27C48F', spots: ['#4A2A1E'] },
  { id: 'blue', name: 'Blueberry', at: 24, fill: '#6FA8FF', edge: '#3F6FE8', spots: ['#2B3FA8', '#C9DDFF'] },
  { id: 'slime', name: 'Slime', ...f, fill: '#B4FF3C', edge: '#5FCB1F', spots: ['#E6FFB0'] },
  { id: 'galaxy', name: 'Galaxy', ...f, fill: '#5B2BD9', edge: '#2E0F8C', spots: ['#FFFFFF', '#FF7DF0', '#7DF0FF'] },
  { id: 'rainbow', name: 'Rainbow', ...f, fill: '#FF5C5C', edge: '#C92A5C', bands: ['#FF9F2E', '#FFE14D', '#5CE08A', '#4DB8FF', '#A06BFF'] },
  { id: 'lava', name: 'Lava', ...f, fill: '#FF5A1F', edge: '#8A1408', spots: ['#FFD23F', '#FFF3B0'] },
  { id: 'cow', name: 'Cow', ...f, fill: '#FFFFFF', edge: '#C9CDE8', spots: ['#22203A'] },
  { id: 'candy', name: 'Cotton', ...f, fill: '#FFB3F0', edge: '#E57BD9', bands: ['#C9B0FF', '#9FD8FF'] },
];
export const faceOf = (id: string) => FACES.find((x) => x.id === id) ?? FACES[0];
export const flourOf = (id: string) => FLOURS.find((x) => x.id === id) ?? FLOURS[0];
