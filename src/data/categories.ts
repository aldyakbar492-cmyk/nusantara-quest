import type { CategoryMeta, CoreCategoryId } from '../types/game';

export const HERO_BANNER_IMAGE = '/src/assets/images/nusantara_hero_banner_1796440792736.jpg';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'food',
    name: 'Kuliner',
    indonesianName: 'Rasa Nusantara',
    shortDesc: 'Olahan rempah kaya rasa, tumpeng perayaan, dan resep pusaka lintas pulau.',
    regionsHint: 'Sumatera · Jawa · Bali · Sulawesi',
    imagePath: '/src/assets/images/cat_food_culinary_1796440794204.jpg',
    imageAlt: 'Nasi Tumpeng kuning Indonesia lengkap dengan rendang daging, sate, dan sambal di atas kain batik nila',
    accentGradient: 'from-[#8F1D2C]/80 via-[#0B162C]/65 to-[#0B162C]/95',
  },
  {
    id: 'clothing',
    name: 'Busana',
    indonesianName: 'Wastra Adat',
    shortDesc: 'Motif batik tulis sarat makna, tenun songket emas, dan pakaian upacara adat.',
    regionsHint: 'Yogyakarta · Palembang · NTT · Sumatera Utara',
    imagePath: '/src/assets/images/cat_clothing_batik_1796440795389.jpg',
    imageAlt: 'Kain sutra Batik Tulis tradisional Indonesia berwarna nila, merah marun, dan emas prada di samping canting tembaga',
    accentGradient: 'from-[#172B4F]/75 via-[#0B162C]/65 to-[#0B162C]/95',
  },
  {
    id: 'instruments',
    name: 'Alat Musik',
    indonesianName: 'Gema Tradisi',
    shortDesc: 'Dentang gong gamelan perunggu, alunan angklung bambu, hingga petikan dawai pulau.',
    regionsHint: 'Jawa Barat · Jawa Tengah · Rote · Maluku',
    imagePath: '/src/assets/images/cat_instruments_gamelan_1796440795885.jpg',
    imageAlt: 'Seperangkat bonang gamelan perunggu Jawa dan alat musik bambu Angklung di dalam pendopo ukir',
    accentGradient: 'from-[#8F6822]/65 via-[#0B162C]/70 to-[#0B162C]/95',
  },
  {
    id: 'dance',
    name: 'Tari',
    indonesianName: 'Gerak Pusaka',
    shortDesc: 'Tepuk serempak yang memukau, keanggunan tari keraton, dan tarian sakral pura.',
    regionsHint: 'Aceh · Bali · Sumatera Barat · Jawa Timur',
    imagePath: '/src/assets/images/cat_dance_heritage_1796440796671.jpg',
    imageAlt: 'Mahkota gelungan penari klasik Bali berlapis emas berhias bunga kamboja di samping kain songket merah marun',
    accentGradient: 'from-[#6E1321]/75 via-[#0B162C]/65 to-[#0B162C]/95',
  },
];

export const CATEGORY_MAP: Record<CoreCategoryId, CategoryMeta> = {
  food: CATEGORIES[0],
  clothing: CATEGORIES[1],
  instruments: CATEGORIES[2],
  dance: CATEGORIES[3],
};
