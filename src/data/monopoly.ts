import type { CoreCategoryId } from '../types/game';

export type MonopolyGroupId = 'sumatera' | 'jabar' | 'jateng' | 'timur' | 'bali';

export type MonopolyTileType =
  | 'start'
  | 'property'
  | 'rezeki'
  | 'hikayat'
  | 'tax'
  | 'semadi'
  | 'balai'
  | 'quiz'
  | 'goto_semadi';

export interface MonopolyTile {
  id: number;
  type: MonopolyTileType;
  name: string;
  shortName: string;
  subtitle: string;
  group?: MonopolyGroupId;
  price?: number;
  rents?: [number, number, number]; // [Dasar, Sanggar Lv1, Keraton Lv2]
  upgradeCost?: number;
  quizCategory?: CoreCategoryId;
  trivia: string;
}

export interface MonopolyGroupMeta {
  id: MonopolyGroupId;
  name: string;
  barClass: string;
  badgeTextClass: string;
  tileIds: number[];
}

export const MONOPOLY_GROUPS: Record<MonopolyGroupId, MonopolyGroupMeta> = {
  sumatera: {
    id: 'sumatera',
    name: 'Sumatera',
    barClass: 'bg-[#A62639]',
    badgeTextClass: 'text-[#FDA4AF]',
    tileIds: [1, 3],
  },
  jabar: {
    id: 'jabar',
    name: 'Sunda & Betawi',
    barClass: 'bg-[#1D6A8F]',
    badgeTextClass: 'text-[#7DD3FC]',
    tileIds: [6, 7, 9],
  },
  jateng: {
    id: 'jateng',
    name: 'Jawa & Mataram',
    barClass: 'bg-[#B8872E]',
    badgeTextClass: 'text-[#F0CA75]',
    tileIds: [11, 12, 14],
  },
  timur: {
    id: 'timur',
    name: 'Sulawesi',
    barClass: 'bg-[#1F7A5B]',
    badgeTextClass: 'text-[#6EE7B7]',
    tileIds: [16],
  },
  bali: {
    id: 'bali',
    name: 'Bali & Timur',
    barClass: 'bg-[#73428C]',
    badgeTextClass: 'text-[#D8B4FE]',
    tileIds: [18, 19],
  },
};

export const STARTING_COINS = 1200;
export const PASS_START_BONUS = 200;
export const TAX_AMOUNT = 100;
export const SEMADI_BAIL = 80;
export const QUIZ_DISCOUNT_RATE = 0.3; // 30% discount if quiz answered correctly

/**
 * 20-tile clockwise perimeter on a 6×6 board:
 * Bottom row (r=5): c=5 (0) -> c=0 (5)
 * Left col   (c=0): r=4 (6) -> r=0 (10)
 * Top row    (r=0): c=1 (11) -> c=5 (15)
 * Right col  (c=5): r=1 (16) -> r=4 (19)
 */
export const MONOPOLY_TILES: MonopolyTile[] = [
  {
    id: 0,
    type: 'start',
    name: 'Sunda Kelapa',
    shortName: 'MULAI',
    subtitle: '+200 Koin',
    trivia: 'Pelabuhan niaga bersejarah tempat kapal-kapal pinisi berlayar menghubungkan seluruh Nusantara.',
  },
  {
    id: 1,
    type: 'property',
    name: 'Aceh · Tari Saman',
    shortName: 'Aceh',
    subtitle: 'Tari Saman',
    group: 'sumatera',
    price: 120,
    rents: [30, 75, 150],
    upgradeCost: 60,
    quizCategory: 'dance',
    trivia: 'Tarian seribu tangan asal dataran tinggi Gayo yang memadukan syair, tepuk dada, dan kekompakan tanpa alat musik.',
  },
  {
    id: 2,
    type: 'rezeki',
    name: 'Dana Desa',
    shortName: 'Rezeki',
    subtitle: 'Kartu Adat',
    trivia: 'Tradisi gotong royong dan lumbung bersama yang selalu menjaga keseimbangan hidup warga kampung.',
  },
  {
    id: 3,
    type: 'property',
    name: 'Padang · Rendang',
    shortName: 'Padang',
    subtitle: 'Rendang',
    group: 'sumatera',
    price: 140,
    rents: [35, 85, 175],
    upgradeCost: 70,
    quizCategory: 'food',
    trivia: 'Hidangan daging rempah kebanggaan Minangkabau yang dimasak perlahan dalam santan hingga kaya cita rasa.',
  },
  {
    id: 4,
    type: 'tax',
    name: 'Upeti Pelabuhan',
    shortName: 'Pajak',
    subtitle: '-100 Koin',
    trivia: 'Setoran 100 Koin masuk ke Kas Nusantara di Balai Gotong Royong untuk diperebutkan pemain berikutnya.',
  },
  {
    id: 5,
    type: 'semadi',
    name: 'Semadi Gunung',
    shortName: 'SEMADI',
    subtitle: 'Singgah',
    trivia: 'Tempat menenangkan diri. Aman jika hanya melintas; bila terkena sanksi, jawab kuis atau bayar 80 Koin untuk bebas.',
  },
  {
    id: 6,
    type: 'property',
    name: 'Bandung · Angklung',
    shortName: 'Bandung',
    subtitle: 'Angklung',
    group: 'jabar',
    price: 160,
    rents: [40, 95, 195],
    upgradeCost: 80,
    quizCategory: 'instruments',
    trivia: 'Instrumen bambu Sunda warisan UNESCO di mana satu bingkai hanya menghasilkan satu nada untuk dimainkan bersama.',
  },
  {
    id: 7,
    type: 'property',
    name: 'Jakarta · Kerak Telor',
    shortName: 'Jakarta',
    subtitle: 'Kerak Telor',
    group: 'jabar',
    price: 180,
    rents: [45, 110, 220],
    upgradeCost: 90,
    quizCategory: 'food',
    trivia: 'Kudapan legendaris Betawi dari ketan putih, telur bebek, ebi, dan serundeng kelapa yang dipanggang di atas bara.',
  },
  {
    id: 8,
    type: 'hikayat',
    name: 'Kartu Hikayat',
    shortName: 'Hikayat',
    subtitle: 'Peluang',
    trivia: 'Kisah perjalanan tak terduga di lautan Nusantara—bisa membawa angin buritan atau tantangan baru.',
  },
  {
    id: 9,
    type: 'property',
    name: 'Cirebon · Mega Mendung',
    shortName: 'Cirebon',
    subtitle: 'Mega Mendung',
    group: 'jabar',
    price: 200,
    rents: [55, 125, 250],
    upgradeCost: 100,
    quizCategory: 'clothing',
    trivia: 'Motif batik pesisir bergradasi awan yang melambangkan kesabaran dan keteduhan jiwa pemimpin.',
  },
  {
    id: 10,
    type: 'balai',
    name: 'Balai Gotong Royong',
    shortName: 'BALAI',
    subtitle: 'Kas Aman',
    trivia: 'Petak aman! Pemain yang singgah di sini berhak menerima seluruh tabungan Kas Nusantara (minimal 50 Koin).',
  },
  {
    id: 11,
    type: 'property',
    name: 'Yogyakarta · Batik Parang',
    shortName: 'Yogya',
    subtitle: 'Batik Parang',
    group: 'jateng',
    price: 220,
    rents: [60, 140, 280],
    upgradeCost: 110,
    quizCategory: 'clothing',
    trivia: 'Motif diagonal bergelombang dari keraton Jawa yang melambangkan keteguhan hati dan semangat pantang menyerah.',
  },
  {
    id: 12,
    type: 'property',
    name: 'Ponorogo · Reog',
    shortName: 'Ponorogo',
    subtitle: 'Tari Reog',
    group: 'jateng',
    price: 240,
    rents: [65, 155, 305],
    upgradeCost: 120,
    quizCategory: 'dance',
    trivia: 'Seni tari megah dari Jawa Timur dengan mahkota merak Dadak Merak seberat lebih dari 40 kilogram.',
  },
  {
    id: 13,
    type: 'quiz',
    name: 'Pendopo Kuis',
    shortName: 'Kuis',
    subtitle: '+120 Koin',
    trivia: 'Uji wawasan budayamu! Jawab benar untuk meraih +120 Koin & +20 XP; jika keliru, sumbang 40 Koin ke Kas.',
  },
  {
    id: 14,
    type: 'property',
    name: 'Surabaya · Rawon',
    shortName: 'Surabaya',
    subtitle: 'Rawon',
    group: 'jateng',
    price: 260,
    rents: [70, 165, 330],
    upgradeCost: 130,
    quizCategory: 'food',
    trivia: 'Sup daging berkuah hitam pekat khas Jawa Timur berkat fermentasi biji keluak yang gurih nan dalam.',
  },
  {
    id: 15,
    type: 'goto_semadi',
    name: 'Menuju Semadi',
    shortName: 'EVALUASI',
    subtitle: 'Ke Semadi',
    trivia: 'Badai muson menghadang pelayaran. Mundur sementara ke petak Semadi Gunung untuk menata langkah.',
  },
  {
    id: 16,
    type: 'property',
    name: 'Makassar · Baju Bodo',
    shortName: 'Makassar',
    subtitle: 'Baju Bodo',
    group: 'timur',
    price: 280,
    rents: [85, 195, 370],
    upgradeCost: 140,
    quizCategory: 'clothing',
    trivia: 'Salah satu busana tradisional tertua di dunia milik suku Bugis-Makassar, terkenal dengan kain tipis penuh warna.',
  },
  {
    id: 17,
    type: 'rezeki',
    name: 'Dana Desa',
    shortName: 'Rezeki',
    subtitle: 'Kartu Adat',
    trivia: 'Kejutan berkah dari tradisi berbagi masyarakat desa Nusantara.',
  },
  {
    id: 18,
    type: 'property',
    name: 'Bali · Tari Kecak',
    shortName: 'Bali',
    subtitle: 'Subak & Kecak',
    group: 'bali',
    price: 320,
    rents: [95, 220, 420],
    upgradeCost: 160,
    quizCategory: 'dance',
    trivia: 'Perpaduan sawah terasering Subak yang adil dan paduan suara dramatis Tari Kecak saat senja di Uluwatu.',
  },
  {
    id: 19,
    type: 'property',
    name: 'NTT & Papua · Sasando',
    shortName: 'Sasando',
    subtitle: 'Sasando & Tifa',
    group: 'bali',
    price: 360,
    rents: [110, 255, 480],
    upgradeCost: 180,
    quizCategory: 'instruments',
    trivia: 'Harmoni dawai Sasando berdaun lontar asal Pulau Rote bersama dentuman gendang Tifa dari Papua dan Maluku.',
  },
];

export interface MonopolyCard {
  id: string;
  deck: 'rezeki' | 'hikayat';
  title: string;
  description: string;
  effect:
    | { kind: 'coins'; amount: number; toPotIfNegative?: boolean }
    | { kind: 'move'; targetTileId: number; collectStartBonus: boolean }
    | { kind: 'move_rel'; steps: number }
    | { kind: 'semadi' }
    | { kind: 'collect_each'; amount: number }
    | { kind: 'xp_and_coins'; coins: number; xp: number };
}

export const REZEKI_CARDS: MonopolyCard[] = [
  {
    id: 'rez-1',
    deck: 'rezeki',
    title: 'Panen Raya Seren Taun',
    description: 'Lumbung desa melimpah dan warga berbagi hasil panen terbaik.',
    effect: { kind: 'coins', amount: 150 },
  },
  {
    id: 'rez-2',
    deck: 'rezeki',
    title: 'Festival Batik Tulis',
    description: 'Karya batik parang dan kawungmu dipuji wisatawan mancanegara.',
    effect: { kind: 'xp_and_coins', coins: 120, xp: 15 },
  },
  {
    id: 'rez-3',
    deck: 'rezeki',
    title: 'Iuran Perbaikan Balai',
    description: 'Warga bergotong royong merenovasi atap pendopo kampung.',
    effect: { kind: 'coins', amount: -70, toPotIfNegative: true },
  },
  {
    id: 'rez-4',
    deck: 'rezeki',
    title: 'Hadiah Lomba Gamelan',
    description: 'Kelompok karawitanmu tampil memukau pada malam perayaan adat.',
    effect: { kind: 'coins', amount: 180 },
  },
  {
    id: 'rez-5',
    deck: 'rezeki',
    title: 'Kenduri Nasi Tumpeng',
    description: 'Kamu ikut menyumbang bahan rempah untuk syukuran desa.',
    effect: { kind: 'coins', amount: -50, toPotIfNegative: true },
  },
  {
    id: 'rez-6',
    deck: 'rezeki',
    title: 'Undang Pentas Wayang',
    description: 'Setiap pemain memberi tanda apresiasi 40 Koin untuk pertunjukanmu.',
    effect: { kind: 'collect_each', amount: 40 },
  },
];

export const HIKAYAT_CARDS: MonopolyCard[] = [
  {
    id: 'hik-1',
    deck: 'hikayat',
    title: 'Angin Muson Timur',
    description: 'Kapal pinisimu melaju kencang kembali ke Pelabuhan Sunda Kelapa!',
    effect: { kind: 'move', targetTileId: 0, collectStartBonus: true },
  },
  {
    id: 'hik-2',
    deck: 'hikayat',
    title: 'Undangan Senja di Bali',
    description: 'Berlayar langsung menuju Bali untuk menyaksikan Tari Kecak.',
    effect: { kind: 'move', targetTileId: 18, collectStartBonus: true },
  },
  {
    id: 'hik-3',
    deck: 'hikayat',
    title: 'Singgah di Keraton Yogya',
    description: 'Maju menuju Yogyakarta untuk melihat pameran Batik Parang.',
    effect: { kind: 'move', targetTileId: 11, collectStartBonus: true },
  },
  {
    id: 'hik-4',
    deck: 'hikayat',
    title: 'Langkah Kilat Saman',
    description: 'Semangat irama mendorong langkahmu maju 3 petak ke depan.',
    effect: { kind: 'move_rel', steps: 3 },
  },
  {
    id: 'hik-5',
    deck: 'hikayat',
    title: 'Perbaiki Layar Pinisi',
    description: 'Ombak tinggi membuatmu perlu mengeluarkan 90 Koin ke Kas Nusantara.',
    effect: { kind: 'coins', amount: -90, toPotIfNegative: true },
  },
  {
    id: 'hik-6',
    deck: 'hikayat',
    title: 'Menenangkan Diri',
    description: 'Saatnya rehat sejenak dan menuju petak Semadi Gunung.',
    effect: { kind: 'semadi' },
  },
  {
    id: 'hik-7',
    deck: 'hikayat',
    title: 'Temuan Naskah Lontar',
    description: 'Kamu menyelamatkan catatan budaya kuno dan mendapat penghargaan.',
    effect: { kind: 'xp_and_coins', coins: 140, xp: 20 },
  },
];

export interface TokenPreset {
  id: 'gunungan' | 'mahkota' | 'angklung' | 'tumpeng';
  label: string;
  colorHex: string;
  ringClass: string;
  bgClass: string;
  textClass: string;
}

export const TOKEN_PRESETS: TokenPreset[] = [
  {
    id: 'gunungan',
    label: 'Emas',
    colorHex: '#F0CA75',
    ringClass: 'ring-[#F0CA75]',
    bgClass: 'bg-[#D9A441]',
    textClass: 'text-[#0B162C]',
  },
  {
    id: 'mahkota',
    label: 'Marun',
    colorHex: '#E84A5F',
    ringClass: 'ring-[#FDA4AF]',
    bgClass: 'bg-[#C83246]',
    textClass: 'text-white',
  },
  {
    id: 'angklung',
    label: 'Zamrud',
    colorHex: '#34D399',
    ringClass: 'ring-[#6EE7B7]',
    bgClass: 'bg-[#1F8A65]',
    textClass: 'text-white',
  },
  {
    id: 'tumpeng',
    label: 'Nilam',
    colorHex: '#38BDF8',
    ringClass: 'ring-[#7DD3FC]',
    bgClass: 'bg-[#0284C7]',
    textClass: 'text-white',
  },
];

export const DEFAULT_BOT_NAMES = ['Dewi', 'Raka', 'Bima', 'Tari'] as const;

/**
 * Returns 1-based CSS grid coordinates (row 1..6, col 1..6) for each of the 20 tiles.
 */
export function getTileGridPosition(tileId: number): { row: number; col: number } {
  if (tileId >= 0 && tileId <= 5) {
    return { row: 6, col: 6 - tileId };
  }
  if (tileId >= 6 && tileId <= 10) {
    return { row: 6 - (tileId - 5), col: 1 };
  }
  if (tileId >= 11 && tileId <= 15) {
    return { row: 1, col: 1 + (tileId - 10) };
  }
  return { row: 1 + (tileId - 15), col: 6 };
}

export function getLevelLabel(level: number): string {
  if (level >= 2) return 'Keraton Agung';
  if (level === 1) return 'Sanggar Budaya';
  return 'Wilayah Adat';
}

export function ownsFullGroup(
  tile: MonopolyTile,
  ownerId: string,
  ownership: Record<number, { ownerId: string; level: number }>,
): boolean {
  if (!tile.group) return false;
  const ids = MONOPOLY_GROUPS[tile.group].tileIds;
  // Require at least 2 tiles in a group to grant monopoly bonus
  if (ids.length < 2) return false;
  return ids.every((id) => ownership[id]?.ownerId === ownerId);
}

export function computeTileRent(
  tile: MonopolyTile,
  ownership: Record<number, { ownerId: string; level: number }>,
): number {
  const deed = ownership[tile.id];
  if (!deed || !tile.rents) return 0;
  const base = tile.rents[Math.min(2, Math.max(0, deed.level))];
  const isMono = ownsFullGroup(tile, deed.ownerId, ownership);
  return isMono ? Math.round(base * 1.5) : base;
}

export function computeNetWorth(
  playerId: string,
  coins: number,
  ownership: Record<number, { ownerId: string; level: number }>,
): number {
  let assets = coins;
  for (const tile of MONOPOLY_TILES) {
    const deed = ownership[tile.id];
    if (deed && deed.ownerId === playerId && tile.price) {
      assets += tile.price + deed.level * (tile.upgradeCost ?? 0);
    }
  }
  return assets;
}
