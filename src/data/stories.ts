import type { CulturalStory } from '../types/game';

export const STORIES: CulturalStory[] = [
  {
    id: 'story-saman-aceh',
    chapterNumber: '01',
    title: 'Janji di Tengah Tempo Saman',
    regionLabel: 'Aceh · Dataran Tinggi Gayo',
    heritageLabel: 'Tari Saman',
    quote: 'Satu ketukan telat, satu barisan ikut goyah.',
    paragraphs: [
      'Malam itu udara dataran tinggi Gayo menusuk tulang, tapi ruang balai terasa panas oleh semangat belasan pemuda yang duduk bersaf lutut bertemu lutut. Raka baru tiga minggu ikut latihan Tari Saman untuk acara desa. Tangannya masih sering kaku saat harus menepuk dada lalu menepuk bahu tetangga di sebelahnya dalam hitungan sepersekian detik.',
      'Di tengah latihan, syair syek mulai melaju kencang. Jantung Raka berdegup seirama tepukan yang makin rapat. Ia sempat hampir salah arah ketika tubuh harus miring ke kiri, tapi lirikan singkat dari pemimpin barisan di sampingnya membuat ia cepat menyatu kembali. Saat tempo memuncak dan puluhan telapak tangan beradu serempak seperti satu mesin hidup, Raka sadar: Saman bukan soal menonjol sendirian, melainkan menyerahkan ego demi satu irama bersama.',
    ],
    culturalLesson:
      'Tari Saman yang diakui UNESCO sebagai Warisan Budaya Takbenda (2011) menanamkan kekompakan, saling percaya, dan kesetaraan dalam barisan tanpa iringan alat musik apa pun.',
    keyTerms: [
      { term: 'Syek (Syekh)', meaning: 'Pemimpin di tengah barisan yang mengatur tempo dan syair.' },
      { term: 'Gayo', meaning: 'Masyarakat adat pegunungan Aceh tempat lahirnya Tari Saman.' },
    ],
    linkedCategory: 'dance',
    xpReward: 25,
    readMinutes: 2,
    imagePath: '/src/assets/images/story_saman_aceh_1796443963584.jpg',
    imageAlt:
      'Ilustrasi barisan pemuda penari Tari Saman Aceh duduk rapat lutut bertemu lutut dalam balai kayu berhias cahaya pelita hangat',
  },
  {
    id: 'story-wayang-jawa',
    chapterNumber: '02',
    title: 'Dalang Muda dan Lakon Senja',
    regionLabel: 'Jawa',
    heritageLabel: 'Wayang Kulit & Gamelan',
    quote: 'Lampu kelir menyala, dan semua orang sepakat percaya pada bayangan.',
    paragraphs: [
      'Hujan rintik baru saja reda ketika halaman balai warga mulai dipenuhi tikar. Di balik kelir putih, Baskara—seorang dalang muda yang baru pertama kali memimpin pentas penuh—menarik napas panjang. Di depannya berjajar tokoh-tokoh kulit kerbau yang diukir halus, menunggu giliran diberi nyawa.',
      'Begitu gamelan pembuka mengalun pelan, Baskara menancapkan kayon. Suaranya berubah-ubah: berat dan berwibawa saat memerankan raja, lirih dan penuh getir ketika tokoh rakyat kecil menyampaikan keluh kesahnya. Menjelang tengah malam, konflik cerita memanas—bukan sekadar adu sakti, melainkan pilihan sulit antara ambisi kekuasaan dan menjaga amanah. Penonton terpaku hingga fajar menyingsing, pulang membawa pertanyaan yang terus terngiang di kepala.',
    ],
    culturalLesson:
      'Pertunjukan wayang kulit semalam suntuk memadukan sastra lisan, seni tatah sungging, karawitan gamelan, dan perenungan moral tentang kepemimpinan serta kebijaksanaan hidup.',
    keyTerms: [
      { term: 'Kelir', meaning: 'Layar kain putih tempat bayangan tokoh wayang dipantulkan.' },
      { term: 'Kayon (Gunungan)', meaning: 'Wayang berbentuk gunung sebagai penanda buka, jeda, dan tutup lakon.' },
    ],
    linkedCategory: 'instruments',
    xpReward: 25,
    readMinutes: 2,
    imagePath: '/src/assets/images/story_wayang_jawa_1796443964462.jpg',
    imageAlt:
      'Ilustrasi dalang muda di balik kelir putih mengangkat wayang gunungan kayon diterangi lampu blencong setelah hujan',
  },
  {
    id: 'story-batik-canting',
    chapterNumber: '03',
    title: 'Malam yang Menunggu di Ujung Canting',
    regionLabel: 'Jawa · Tradisi Wastra',
    heritageLabel: 'Batik Tulis',
    quote: 'Tangan boleh lelah, tapi napas harus tetap tenang.',
    paragraphs: [
      'Di sudut teras rumah yang teduh, Bu Ratna meniup pelan ujung canting tembaga untuk memastikan cairan malam tidak terlalu panas atau terlalu beku. Di hadapannya terbentang kain mori putih yang sudah digambar pola sulur dan isen-isen super halus.',
      'Cucunya, Tari, duduk memperhatikannya sambil sesekali mengeluh karena punggungnya pegal baru sepuluh menit mencoba. Bu Ratna tersenyum tipis tanpa melepas pandangannya dari kain. "Kalau buru-buru, malamnya menetes ke bagian yang tidak seharusnya," katanya pelan. "Membatik itu melatih sabar. Kamu tidak sedang memaksa kain menurut, kamu sedang berdialog dengannya." Satu garis demi garis tersambung pelan—menjadi cerita kesabaran yang baru selesai setelah berminggu-minggu.',
    ],
    culturalLesson:
      'Setiap helai Batik Tulis adalah wujud kesabaran lintas generasi—mengajarkan ketenangan batin, ketelitian, serta penghormatan terhadap proses yang tidak bisa dipercepat.',
    keyTerms: [
      { term: 'Canting & Malam', meaning: 'Alat tembaga bercorong dan lilin panas perintang warna batik.' },
      { term: 'Isen-isen', meaning: 'Titik, garis, dan ornamen halus pengisi bidang utama motif batik.' },
    ],
    linkedCategory: 'clothing',
    xpReward: 25,
    readMinutes: 2,
    imagePath: '/src/assets/images/cat_clothing_batik_1796440795389.jpg',
    imageAlt:
      'Kain Batik Tulis bermotif Kawung dan Parang warna nila, marun, dan emas di samping canting tembaga di atas meja kayu jati',
  },
  {
    id: 'story-subak-bali',
    chapterNumber: '04',
    title: 'Air yang Mengalir Tanpa Berebut',
    regionLabel: 'Bali',
    heritageLabel: 'Sistem Irigasi Subak',
    quote: 'Di sawah bertingkat, tetangga di atas adalah penjaga tetangga di bawah.',
    paragraphs: [
      'Pagi masih berkabut ketika Pak Made berjalan menyusuri pematang sawah yang berundak-undak. Gemericik air dari saluran irigasi terdengar jelas, membelah hamparan hijau yang mulai menguning di beberapa petak. Musim kemarau kali ini datang lebih cepat dari biasanya, dan beberapa warga khawatir pasokan air akan menipis.',
      'Namun di pertemuan krama subak, perdebatan cepat mereda ketika giliran air diatur ulang berdasarkan luas lahan dan kebutuhan tanam—bukan siapa yang paling dekat dengan pintu air. Pak Made membuka sekat kecil agar air mengalir lancar ke petak milik warga di bawahnya. Baginya, sawah bukan sekadar tempat mencari untung, melainkan ruang menjaga keseimbangan antara manusia, air, dan restu alam.',
    ],
    culturalLesson:
      'Berlandaskan filosofi Tri Hita Karana sejak abad ke-9, sistem pengairan Subak di Bali diakui UNESCO (2012) sebagai contoh agung keadilan ekologis dan musyawarah pangan.',
    keyTerms: [
      { term: 'Krama Subak', meaning: 'Perkumpulan para petani anggota subak yang bermusyawarah mengatur air.' },
      { term: 'Tri Hita Karana', meaning: 'Harmoni hubungan manusia dengan Tuhan, sesama, dan alam.' },
    ],
    linkedCategory: 'food',
    xpReward: 25,
    readMinutes: 2,
    imagePath: '/src/assets/images/story_subak_bali_1796443964531.jpg',
    imageAlt:
      'Panorama fajar berkabut di sawah terasering Subak Bali dengan seorang petani membuka sekat saluran air irigasi tradisional',
  },
  {
    id: 'story-seren-taun-sunda',
    chapterNumber: '05',
    title: 'Lumbung yang Penuh Karena Berbagi',
    regionLabel: 'Sunda · Jawa Barat',
    heritageLabel: 'Upacara Seren Taun',
    quote: 'Panen bukan garis akhir, melainkan awal untuk saling menguatkan.',
    paragraphs: [
      'Menjelang puncak Seren Taun, suasana kampung terasa meriah sekaligus khidmat. Aroma beras baru, kue tradisional, dan asap kemenyan tipis berbaur di udara sejuk pegunungan. Anak-anak berlarian membawa obor bambu kecil, sementara para orang tua menyiapkan hasil panen terbaik untuk diarak bersama.',
      'Bagi keluarga Dadan, panen tahun ini cukup lumayan—meski sempat ada hama di awal tanam. Alih-alih menyimpan semuanya sendiri, sebagian hasil panen dibawa ke acara adat dan disisihkan untuk lumbung bersama. Saat gabah diikat rapi dan dibawa beriringan dengan iringan angklung dan doglo, ada rasa lega yang sulit dijelaskan: bahwa selama warga mau saling jaga dan menghormati tanah kelahiran, musim sulit pun akan selalu punya jalan keluar.',
    ],
    culturalLesson:
      'Tradisi Seren Taun masyarakat Sunda merayakan syukur panen sekaligus membangun ketahanan pangan kolektif melalui lumbung desa (leuit) agar tak seorang pun kekurangan di masa paceklik.',
    keyTerms: [
      { term: 'Seren Taun', meaning: 'Upacara syukur panen tahunan masyarakat agraris Sunda.' },
      { term: 'Leuit', meaning: 'Lumbung padi tradisional dari kayu dan bambu untuk cadangan bersama.' },
    ],
    linkedCategory: 'mixed',
    xpReward: 25,
    readMinutes: 2,
    imagePath: '/src/assets/images/story_seren_taun_1796443966025.jpg',
    imageAlt:
      'Ilustrasi arak-arakan panen Seren Taun Sunda saat senja dengan obor bambu, ikatan padi keemasan, angklung, dan lumbung leuit',
  },
];
