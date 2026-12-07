import type { CoreCategoryId, QuizCategoryId, QuizQuestion, SessionQuestion } from '../types/game';

export const QUESTIONS: QuizQuestion[] = [
  // ===================== KULINER (12) =====================
  {
    id: 'food-01',
    category: 'food',
    region: 'Sumatera Barat',
    difficulty: 'easy',
    question: 'Suku manakah yang melahirkan Rendang, hidangan daging berbumbu rempah yang dimasak perlahan dalam santan?',
    options: ['Minangkabau', 'Sunda', 'Bali', 'Bugis'],
    correctAnswer: 'Minangkabau',
    culturalTerm: 'Rendang',
    funFact:
      'Dalam filosofi Minangkabau, Rendang melambangkan empat unsur masyarakat: daging melambangkan ninik mamak (pemimpin adat), santan melambangkan cendekiawan, cabai melambangkan alim ulama, dan racikan bumbu melambangkan masyarakat luas.',
  },
  {
    id: 'food-02',
    category: 'food',
    region: 'Jawa Timur',
    difficulty: 'medium',
    question: 'Bahan apakah yang memberikan warna hitam pekat serta rasa gurih khas pada kuah Rawon dari Jawa Timur?',
    options: ['Keluak (kluwek)', 'Pasta wijen hitam', 'Tinta cumi', 'Arang batok kelapa'],
    correctAnswer: 'Keluak (kluwek)',
    culturalTerm: 'Rawon & Keluak',
    funFact:
      'Biji keluak (Pangium edule) mentah mengandung senyawa beracun alami sehingga harus difermentasi dan dipendam dalam abu atau tanah selama berminggu-minggu. Setelah matang, bijinya berubah menjadi bumbu gurih nan dalam yang telah ada dalam kuliner Jawa sejak berabad-abad lalu.',
  },
  {
    id: 'food-03',
    category: 'food',
    region: 'DI Yogyakarta',
    difficulty: 'easy',
    question: 'Gudeg, sajian legendaris bercita rasa manis gurih khas Yogyakarta, dibuat dari bahan utama apa?',
    options: ['Nangka muda (gori)', 'Pepaya muda', 'Singkong manis', 'Buah sukun'],
    correctAnswer: 'Nangka muda (gori)',
    culturalTerm: 'Gudeg',
    funFact:
      'Gudeg tradisional dimasak berjam-jam bersama gula aren, santan, dan daun jati. Daun jati inilah yang secara alami memberikan rona merah kecokelatan hangat pada nangka muda.',
  },
  {
    id: 'food-04',
    category: 'food',
    region: 'Sumatera Utara',
    difficulty: 'hard',
    question: 'Meski menyandang nama "Ambon", kue bersarang keemasan Bika Ambon sebenarnya berasal dari kota mana?',
    options: ['Medan', 'Ambon', 'Makassar', 'Surabaya'],
    correctAnswer: 'Medan',
    culturalTerm: 'Bika Ambon',
    funFact:
      'Sejarah mencatat nama Bika Ambon berasal dari Jalan Ambon di Kota Medan, tempat kue ini pertama kali dijual dan populer. Fermentasi air nira arenlah yang menciptakan rongga-rongga lembut menyerupai sarang lebah.',
  },
  {
    id: 'food-05',
    category: 'food',
    region: 'Papua & Maluku',
    difficulty: 'medium',
    question: 'Papeda, pangan pokok tradisional Indonesia timur yang disantap bersama ikan kuah kuning, terbuat dari apa?',
    options: ['Pati pohon sagu', 'Beras ketan hitam', 'Talas tumbuk', 'Tepung jagung fermentasi'],
    correctAnswer: 'Pati pohon sagu',
    culturalTerm: 'Papeda',
    funFact:
      'Papeda memiliki tekstur bening dan kenyal. Secara tradisional, papeda digulung memakai sepasang sumpit kayu bernama gata-gata sebelum dicelupkan ke dalam kuah kuning berbumbu kunyit yang segar.',
  },
  {
    id: 'food-06',
    category: 'food',
    region: 'Sumatera Selatan',
    difficulty: 'easy',
    question: 'Pempek khas Palembang disajikan bersama kuah gelap bercita rasa asam, manis, dan pedas. Apa namanya?',
    options: ['Cuko', 'Petis', 'Sambal Matah', 'Bumbu Kacang'],
    correctAnswer: 'Cuko',
    culturalTerm: 'Pempek & Cuko',
    funFact:
      'Cuko memadukan gula batok (aren), asam jawa, bawang putih, cabai rawit, dan cuka. Kisah turun-temurun menyebutkan Pempek sudah dikenal sejak masa Kesultanan Palembang pada abad ke-16 di tepian Sungai Musi.',
  },
  {
    id: 'food-07',
    category: 'food',
    region: 'Jawa & Bali',
    difficulty: 'easy',
    question: 'Apa makna simbolis bentuk kerucut menjulang pada Nasi Tumpeng dalam tradisi perayaan Indonesia?',
    options: [
      'Gunung suci dan rasa syukur kepada Tuhan',
      'Layar kapal perang Majapahit',
      'Payung kebesaran raja',
      'Atap lumbung hasil panen',
    ],
    correctAnswer: 'Gunung suci dan rasa syukur kepada Tuhan',
    culturalTerm: 'Nasi Tumpeng',
    funFact:
      'Dalam upacara selamatan, puncak nasi kuning tumpeng dipotong pertama kali lalu diberikan kepada sosok paling dihormati atau tetua sebagai ungkapan hormat, kerendahan hati, dan terima kasih.',
  },
  {
    id: 'food-08',
    category: 'food',
    region: 'Bali',
    difficulty: 'medium',
    question: 'Sambal segar mentah khas Bali yang memadukan irisan bawang merah, serai, daun jeruk, cabai, dan minyak kelapa adalah...',
    options: ['Sambal Matah', 'Sambal Bajak', 'Sambal Roa', 'Sambal Ijo'],
    correctAnswer: 'Sambal Matah',
    culturalTerm: 'Sambal Matah',
    funFact:
      'Dalam bahasa Bali, kata "matah" berarti mentah. Berbeda dari sambal ulek, seluruh bahan Sambal Matah diiris halus dengan tangan agar aroma rempahnya tetap harum dan segar saat mendampingi ikan bakar atau Ayam Betutu.',
  },
  {
    id: 'food-09',
    category: 'food',
    region: 'DKI Jakarta',
    difficulty: 'medium',
    question: 'Kerak Telor, jajanan gurih khas Betawi, dimasak dengan telur bebek, ebi, bawang goreng, dan bahan pokok apa?',
    options: ['Beras ketan putih', 'Biji jawawut sangrai', 'Jelai rebus', 'Mi beras tumbuk'],
    correctAnswer: 'Beras ketan putih',
    culturalTerm: 'Kerak Telor',
    funFact:
      'Pedagang Kerak Telor membalik wajan besi kecil menghadap bara arang agar permukaan atasnya matang sedikit gosong dan harum, lalu menaburinya dengan serundeng kelapa sangrai serta ebi.',
  },
  {
    id: 'food-10',
    category: 'food',
    region: 'Sulawesi Selatan',
    difficulty: 'medium',
    question: 'Kuah kental gurih pada Coto Makassar diperkaya dengan kacang sangrai yang dihaluskan. Kacang apakah itu?',
    options: ['Kacang tanah', 'Kacang mede', 'Kacang makadamia', 'Kacang almon'],
    correctAnswer: 'Kacang tanah',
    culturalTerm: 'Coto Makassar',
    funFact:
      'Berakar sejak masa Kerajaan Gowa pada abad ke-16, Coto Makassar otentik memadukan puluhan rempah lokal serta air tajin (air cucian beras), dan lazim dinikmati bersama burasa atau ketupat.',
  },
  {
    id: 'food-11',
    category: 'food',
    region: 'Bali',
    difficulty: 'hard',
    question: 'Ayam Betutu khas Bali diisi bumbu lengkap basa genep dan secara tradisional dimasak dengan cara apa?',
    options: [
      'Dibungkus daun pisang lalu dipanggang lambat dalam sekam membara',
      'Digoreng rendam dalam minyak kelapa beraroma kunyit',
      'Dikukus dalam tabung bambu muda bersama rumput laut',
      'Dijemur lalu dibakar di atas kulit kayu manis',
    ],
    correctAnswer: 'Dibungkus daun pisang lalu dipanggang lambat dalam sekam membara',
    culturalTerm: 'Ayam Betutu',
    funFact:
      'Sering disajikan saat upacara Odalan dan hari besar di Bali, Betutu tradisional ditanam di bawah bara api sekam padi selama hingga delapan jam sampai dagingnya sangat empuk dan bumbu meresap ke tulang.',
  },
  {
    id: 'food-12',
    category: 'food',
    region: 'Sulawesi Utara',
    difficulty: 'hard',
    question: 'Tinutuan atau Bubur Manado dikenal sebagai sarapan sehat kaya warna yang berisi paduan apa?',
    options: [
      'Beras dimasak bersama labu kuning, jagung manis, dan sayuran hijau',
      'Ketan hitam manis disiram saus durian kental',
      'Gandum direbus dalam kaldu ikan cakalang asap',
      'Sagu mutiara direndam santan harum cengkeh',
    ],
    correctAnswer: 'Beras dimasak bersama labu kuning, jagung manis, dan sayuran hijau',
    culturalTerm: 'Tinutuan',
    funFact:
      'Mencerminkan keharmonisan masyarakat Manado, Tinutuan memadukan labu kuning, kangkung, bayam, singkong, jagung, dan kemangi, lalu disajikan dengan ikan asin serta Sambal Roa yang harum berasap.',
  },

  // ===================== BUSANA (12) =====================
  {
    id: 'cloth-01',
    category: 'clothing',
    region: 'Jawa',
    difficulty: 'easy',
    question: 'Apa nama alat tradisional bercorong tembaga yang digunakan untuk menorehkan malam (lilin panas) pada Batik Tulis?',
    options: ['Canting', 'Teropong tenun', 'Pahat ukir', 'Tatah'],
    correctAnswer: 'Canting',
    culturalTerm: 'Canting & Batik Tulis',
    funFact:
      'Sehelai kain Batik Tulis halus dapat memakan waktu tiga hingga dua belas bulan pengerjaan. Perajin menorehkan lilin panas dengan canting, mencelup warna, melorod lilin, lalu mengulanginya untuk setiap lapisan warna.',
  },
  {
    id: 'cloth-02',
    category: 'clothing',
    region: 'Yogyakarta & Solo',
    difficulty: 'medium',
    question: 'Motif batik Jawa kuno manakah yang berciri garis diagonal bergelombang menyerupai huruf S dan dahulu khusus bagi kalangan keraton?',
    options: ['Batik Parang', 'Batik Kawung', 'Batik Sekar Jagad', 'Batik Truntum'],
    correctAnswer: 'Batik Parang',
    culturalTerm: 'Batik Parang',
    funFact:
      'Berasal dari kata "pereng" (lereng) dan terinspirasi ombak laut yang tak pernah berhenti menghantam karang, garis diagonal Batik Parang melambangkan keteguhan hati, pantang menyerah, dan jalinan kekeluargaan yang tak putus.',
  },
  {
    id: 'cloth-03',
    category: 'clothing',
    region: 'Jawa Tengah',
    difficulty: 'easy',
    question: 'Empat bulatan lonjong yang saling bertaut pada motif Batik Kawung terinspirasi dari irisan buah apa?',
    options: ['Buah aren (kolang-kaling)', 'Belimbing manis', 'Buah delima', 'Manggis'],
    correctAnswer: 'Buah aren (kolang-kaling)',
    culturalTerm: 'Batik Kawung',
    funFact:
      'Terekam pada relief arca candi Jawa abad ke-13, Batik Kawung melambangkan kesucian hati, keadilan, dan pengendalian diri—sebagaimana pohon aren yang seluruh bagiannya bermanfaat bagi kehidupan manusia.',
  },
  {
    id: 'cloth-04',
    category: 'clothing',
    region: 'Cirebon, Jawa Barat',
    difficulty: 'medium',
    question: 'Batik Mega Mendung yang tersohor dari Cirebon sangat mudah dikenali dari gradasi motif berbentuk apa?',
    options: ['Awan mendung berarak', 'Ekor burung merak', 'Kelopak bunga teratai', 'Puncak gunung berapi'],
    correctAnswer: 'Awan mendung berarak',
    culturalTerm: 'Mega Mendung',
    funFact:
      'Lahir dari akulturasi budaya pesisir Jawa dan Tionghoa pada abad ke-16, tujuh hingga sembilan tingkat gradasi warna pada Mega Mendung melambangkan jiwa yang sabar, teduh, dan mampu meredam amarah layaknya awan pembawa hujan.',
  },
  {
    id: 'cloth-05',
    category: 'clothing',
    region: 'Sumatera Selatan',
    difficulty: 'easy',
    question: 'Songket, kain tenun mewah khas Palembang dan Minangkabau, ditenun menggunakan benang tambahan dari apa?',
    options: ['Benang emas atau perak', 'Serat pelepah pisang', 'Rambut kuda pintal', 'Manik-manik kaca'],
    correctAnswer: 'Benang emas atau perak',
    culturalTerm: 'Kain Songket',
    funFact:
      'Kata "songket" berasal dari "sungkit" yang berarti mengait atau menyisipkan benang. Sejak era Kemaharajaan Sriwijaya, Songket Palembang menjadi lambang kehormatan, kemuliaan, dan doa keberkahan dalam pesta pernikahan.',
  },
  {
    id: 'cloth-06',
    category: 'clothing',
    region: 'Sumatera Utara',
    difficulty: 'easy',
    question: 'Dalam adat Batak di Sumatera Utara, kain tenun tradisional apakah yang disematkan di bahu saat kelahiran, pernikahan, dan kedukaan?',
    options: ['Ulos', 'Lurik', 'Gringsing', 'Tapis'],
    correctAnswer: 'Ulos',
    culturalTerm: 'Kain Ulos',
    funFact:
      'Kearifan leluhur Batak mengajarkan ada tiga hal yang menghangatkan manusia: matahari, api, dan Ulos. Memberikan kain Ulos (mangulosi) bermakna menyalurkan kehangatan kasih, perlindungan, dan restu.',
  },
  {
    id: 'cloth-07',
    category: 'clothing',
    region: 'Nusa Tenggara Timur',
    difficulty: 'medium',
    question: 'Pada tradisi Tenun Ikat dari Sumba dan Flores, kata "ikat" merujuk pada proses apa?',
    options: [
      'Mengikat dan mencelup warna benang sebelum ditenun',
      'Menyulam cangkang kerang di atas beludru',
      'Melipat kain katun dengan rol bambu panas',
      'Melukis pigmen mineral di atas sutra jadi',
    ],
    correctAnswer: 'Mengikat dan mencelup warna benang sebelum ditenun',
    culturalTerm: 'Tenun Ikat',
    funFact:
      'Para penenun Sumba memanfaatkan pewarna alami seperti daun nila, akar mengkudu, dan lumpur. Pembuatan sehelai kain pusaka Hinggi dapat melewati lebih dari empat puluh tahapan teliti selama setahun penuh.',
  },
  {
    id: 'cloth-08',
    category: 'clothing',
    region: 'Sulawesi Selatan',
    difficulty: 'hard',
    question: 'Diakui sebagai salah satu busana tradisional tertua di dunia, Baju Bodo yang tipis dan berpotongan segi empat berasal dari suku mana?',
    options: ['Bugis-Makassar', 'Dayak', 'Sasak', 'Betawi'],
    correctAnswer: 'Bugis-Makassar',
    culturalTerm: 'Baju Bodo',
    funFact:
      'Secara tradisional terbuat dari kain kasa tipis dan dipadukan dengan sarung sutra, warna Baju Bodo dahulu menandakan usia serta status pemakainya—seperti jingga untuk anak perempuan, merah untuk perempuan dewasa, dan ungu bagi janda.',
  },
  {
    id: 'cloth-09',
    category: 'clothing',
    region: 'Jawa',
    difficulty: 'easy',
    question: 'Apa nama penutup kepala tradisional dari kain batik yang dikenakan pria Jawa?',
    options: ['Blangkon', 'Peci', 'Tanjak', 'Destar'],
    correctAnswer: 'Blangkon',
    culturalTerm: 'Blangkon',
    funFact:
      'Blangkon gaya Yogyakarta memiliki tonjolan bulat di belakang bernama mondolan—awalnya untuk menyimpan gelungan rambut panjang pria—sedangkan blangkon gaya Surakarta (Solo) berbentuk pipih merapat di tengkuk.',
  },
  {
    id: 'cloth-10',
    category: 'clothing',
    region: 'Bali',
    difficulty: 'hard',
    question: 'Desa Tenganan di Bali terkenal menghasilkan Tenun Gringsing, salah satu dari sedikit kain di dunia yang dibuat dengan teknik apa?',
    options: ['Ikat ganda (benang lungsi dan pakan sama-sama diikat-celup)', 'Rajut kawat emas murni', 'Pukulan kulit kayu beringin', 'Sulam brokat sutra berlapis'],
    correctAnswer: 'Ikat ganda (benang lungsi dan pakan sama-sama diikat-celup)',
    culturalTerm: 'Tenun Gringsing',
    funFact:
      'Nama "Gringsing" berasal dari kata "gring" (sakit) dan "sing" (tidak), yang berarti kain penolak bala. Menyatukan pola benang lungsi dan pakan yang keduanya telah diikat-celup membutuhkan ketekunan bertahun-tahun.',
  },
  {
    id: 'cloth-11',
    category: 'clothing',
    region: 'Bali',
    difficulty: 'easy',
    question: 'Apa nama ikat kepala bersimpul khas yang dikenakan pria Bali saat persembahyangan di pura dan upacara adat?',
    options: ['Udeng', 'Siger', 'Selendang', 'Kemben'],
    correctAnswer: 'Udeng',
    culturalTerm: 'Udeng Bali',
    funFact:
      'Bentuk Udeng yang asimetris—dengan sisi kanan sedikit lebih tinggi dari sisi kiri—melambangkan dorongan untuk mengutamakan perbuatan baik, sementara simpul di tengah dahi melambangkan pemusatan pikiran.',
  },
  {
    id: 'cloth-12',
    category: 'clothing',
    region: 'Lampung',
    difficulty: 'hard',
    question: 'Kain adat kebanggaan Lampung manakah yang memadukan tenun katun bergaris dengan sulaman rumit benang emas?',
    options: ['Kain Tapis', 'Kain Endek', 'Kain Sasirangan', 'Kain Jumputan'],
    correctAnswer: 'Kain Tapis',
    culturalTerm: 'Kain Tapis',
    funFact:
      'Dipadukan bersama mahkota emas Siger dalam upacara adat dan pernikahan Lampung, Kain Tapis menyulam kisah harmoni semesta—mulai dari kapal, pohon hayat, hingga flora yang disulam halus memakai benang emas.',
  },

  // ===================== ALAT MUSIK (12) =====================
  {
    id: 'inst-01',
    category: 'instruments',
    region: 'Jawa Barat',
    difficulty: 'easy',
    question: 'Bagaimana cara memainkan alat musik bambu Angklung asal Sunda untuk membawakan satu lagu utuh?',
    options: [
      'Dimainkan bersama dengan menggoyangkan tiap bingkai bambu bernada tunggal secara harmonis',
      'Satu pemusik memukul 24 tabung bambu memakai stik kayu',
      'Ditiup melintasi deretan pipa bambu vertikal',
      'Dipetik dawainya di atas tabung resonansi labu',
    ],
    correctAnswer: 'Dimainkan bersama dengan menggoyangkan tiap bingkai bambu bernada tunggal secara harmonis',
    culturalTerm: 'Angklung',
    funFact:
      'Diakui UNESCO sebagai Warisan Budaya Takbenda pada 2010, setiap Angklung hanya menghasilkan satu nada tertentu. Karena melodi baru tercipta jika dimainkan bersama, Angklung mencerminkan semangat gotong royong Indonesia.',
  },
  {
    id: 'inst-02',
    category: 'instruments',
    region: 'Nusa Tenggara Timur',
    difficulty: 'medium',
    question: 'Sasando, alat musik petik merdu dari Pulau Rote, menggunakan bahan alam apa sebagai wadah resonansi melengkungnya?',
    options: ['Anyaman lipatan daun lontar', 'Batang kelapa yang dilubangi', 'Cangkang penyu kering', 'Keranjang rotan terbuka'],
    correctAnswer: 'Anyaman lipatan daun lontar',
    culturalTerm: 'Sasando',
    funFact:
      'Nama Sasando berasal dari bahasa Rote "sasandu" yang berarti alat yang bergetar. Kipas daun lontar berlipat yang mengelilingi tabung bambu berdawai hingga 36 senar ini tampak anggun bagai lingkaran cahaya.',
  },
  {
    id: 'inst-03',
    category: 'instruments',
    region: 'Jawa & Bali',
    difficulty: 'easy',
    question: 'Dua sistem tangga nada tradisional apakah yang membentuk keindahan melodi Gamelan Jawa dan Bali?',
    options: ['Slendro dan Pelog', 'Mayor dan Dorian', 'Raga dan Tala', 'Gagaku dan Yo'],
    correctAnswer: 'Slendro dan Pelog',
    culturalTerm: 'Gamelan (Slendro & Pelog)',
    funFact:
      'Slendro memiliki lima nada dengan jarak hampir seragam yang menghadirkan nuansa cerah dan gagah, sedangkan Pelog bertangga tujuh nada dengan kesan tenang dan syahdu. Uniknya, setiap perangkat Gamelan memiliki laras khas tersendiri.',
  },
  {
    id: 'inst-04',
    category: 'instruments',
    region: 'Papua & Maluku',
    difficulty: 'easy',
    question: 'Apa nama gendang tradisional berbentuk menyerupai jam pasir yang dipahat dari sebatang kayu di Papua dan Maluku?',
    options: ['Tifa', 'Bedug', 'Rebana', 'Dol'],
    correctAnswer: 'Tifa',
    culturalTerm: 'Tifa',
    funFact:
      'Dipahat dari kayu lenggua atau kayu susu dengan membran kulit biawak atau rusa, badan Tifa kerap diukir motif leluhur dan dimainkan untuk mengiringi tari penyambutan, pesta panen, serta upacara adat.',
  },
  {
    id: 'inst-05',
    category: 'instruments',
    region: 'Sulawesi Utara',
    difficulty: 'medium',
    question: 'Kolintang milik masyarakat Minahasa merupakan alat musik pukul melodis yang tersusun dari bilah bahan apa?',
    options: ['Kayu lokal ringan pilihan', 'Kuningan tempa', 'Batu basal vulkanik', 'Tanduk kerbau belah'],
    correctAnswer: 'Kayu lokal ringan pilihan',
    culturalTerm: 'Kolintang',
    funFact:
      'Nama Kolintang menirukan bunyi bilahnya saat dipukul: "tong" untuk nada rendah, "ting" untuk nada tinggi, dan "tang" untuk nada tengah—yang dalam ajakan bahasa Minahasa menjadi "maimo kumolintang".',
  },
  {
    id: 'inst-06',
    category: 'instruments',
    region: 'Kalimantan Timur',
    difficulty: 'medium',
    question: 'Alat musik petik berbentuk perahu berukir yang dimainkan masyarakat Dayak di Kalimantan adalah...',
    options: ['Sape (Sampek)', 'Gambus', 'Rebab', 'Hasapi'],
    correctAnswer: 'Sape (Sampek)',
    culturalTerm: 'Sape (Sampek)',
    funFact:
      'Diukir dari kayu meranti atau adau dan dihiasi motif burung enggang serta naga, alunan Sape yang lembut sejak dahulu dimainkan di rumah panjang (lamin) untuk upacara penyembuhan maupun pertemuan warga di malam hari.',
  },
  {
    id: 'inst-07',
    category: 'instruments',
    region: 'Jawa & Bali',
    difficulty: 'medium',
    question: 'Dalam orkestra Gamelan, instrumen manakah yang berperan sebagai pemimpin tempo, peralihan irama, dan aba-aba penari?',
    options: ['Kendang (gendang bermuka dua)', 'Saron', 'Suling bambu', 'Kenong'],
    correctAnswer: 'Kendang (gendang bermuka dua)',
    culturalTerm: 'Kendang',
    funFact:
      'Tanpa tongkat dirigen, pengrawit Kendang memandu percepatan, jeda, hingga penutupan gending hanya melalui pola tepukan telapak tangan dan ujung jari yang dipahami seluruh pemusik serta penari.',
  },
  {
    id: 'inst-08',
    category: 'instruments',
    region: 'Sumatera Barat',
    difficulty: 'hard',
    question: 'Pemain Saluang (seruling bambu khas Minangkabau) sanggup meniup melodi panjang tanpa terputus berkat teknik apa?',
    options: ['Pernapasan melingkar (manyisiahan angok)', 'Getaran lidah ganda', 'Dengung tenggorokan harmonik', 'Pompa angin kaki'],
    correctAnswer: 'Pernapasan melingkar (manyisiahan angok)',
    culturalTerm: 'Saluang',
    funFact:
      'Terbuat dari bambu talang tipis dengan hanya empat lubang nada, peniup Saluang mahir menggunakan teknik manyisiahan angok (menyisihkan napas) sehingga mampu mengiringi syair dendang dari awal hingga akhir tanpa jeda.',
  },
  {
    id: 'inst-09',
    category: 'instruments',
    region: 'Sumatera Barat',
    difficulty: 'medium',
    question: 'Gong kecil berbahan kuningan yang dipegang berpasangan atau ditata di bingkai untuk mengiringi Tari Piring disebut...',
    options: ['Talempong', 'Bonang', 'Ceng-Ceng', 'Kempul'],
    correctAnswer: 'Talempong',
    culturalTerm: 'Talempong',
    funFact:
      'Dalam tradisi Talempong Pacik, tiga pemusik berjalan beriringan sambil masing-masing memegang dua gong kecil dan saling menyahut dengan ritme cepat—menciptakan denting meriah dalam arak-arakan pernikahan dan pesta rakyat.',
  },
  {
    id: 'inst-10',
    category: 'instruments',
    region: 'Jawa & Bali',
    difficulty: 'easy',
    question: 'Apa peran utama Gong Ageng yang digantung besar dalam sebuah komposisi Gamelan Jawa?',
    options: [
      'Menandai akhir sekaligus awal siklus irama terpanjang',
      'Memainkan melodi tercepat secara terus-menerus',
      'Menirukan bunyi petir khusus adegan perang',
      'Menyetem suara paduan sinden sebelum diam',
    ],
    correctAnswer: 'Menandai akhir sekaligus awal siklus irama terpanjang',
    culturalTerm: 'Gong Ageng',
    funFact:
      'Dihormati sebagai jantung spiritual perangkat Gamelan, diameter Gong Ageng dapat mencapai hampir satu meter. Sebagai wujud tata krama, para pemain Gamelan pantang melangkahi instrumen, terlebih Gong.',
  },
  {
    id: 'inst-11',
    category: 'instruments',
    region: 'Jawa Barat',
    difficulty: 'hard',
    question: 'Ansambel klasik Tembang Sunda yang menenangkan memadukan suling bambu dengan alat musik petik berbentuk perahu bernama...',
    options: ['Kacapi', 'Celempung', 'Siter', 'Panteng'],
    correctAnswer: 'Kacapi',
    culturalTerm: 'Kacapi Suling',
    funFact:
      'Biasanya dua kacapi saling berdialog: Kacapi Indung ("ibu") yang berukuran lebih besar menjaga fondasi harmoni tenang, sementara Kacapi Rincik ("anak") merangkai nada tinggi berkilau bak gemericik air pegunungan.',
  },
  {
    id: 'inst-12',
    category: 'instruments',
    region: 'Jawa Tengah',
    difficulty: 'hard',
    question: 'Alat musik gesek berdawai dua apakah yang menuntun alur melodi lembut menyerupai suara manusia dalam Gamelan Jawa?',
    options: ['Rebab', 'Gender', 'Slenthem', 'Gambang'],
    correctAnswer: 'Rebab',
    culturalTerm: 'Rebab',
    funFact:
      'Masuk melalui jalur perdagangan maritim berabad-abad silam lalu diselaraskan oleh budaya keraton Jawa, badan Rebab yang menyerupai hati dilapisi kulit tipis dan dimainkan tegak bertumpu di lantai.',
  },

  // ===================== TARI (12) =====================
  {
    id: 'dance-01',
    category: 'dance',
    region: 'Aceh',
    difficulty: 'easy',
    question: 'Dijuluki "Tarian Seribu Tangan", tarian asal Aceh manakah yang mengandalkan tepuk dada, tepuk tangan, dan syair serempak tanpa alat musik?',
    options: ['Tari Saman', 'Tari Seudati', 'Tari Zapin', 'Tari Piring'],
    correctAnswer: 'Tari Saman',
    culturalTerm: 'Tari Saman',
    funFact:
      'Diciptakan oleh masyarakat Gayo di dataran tinggi Aceh, Tari Saman diawali tempo pelan nan khidmat lalu berangsur cepat luar biasa dengan komando satu pemimpin di tengah barisan bernama syekh.',
  },
  {
    id: 'dance-02',
    category: 'dance',
    region: 'Bali',
    difficulty: 'easy',
    question: 'Dalam pertunjukan Tari Kecak yang memukau saat senja di Bali, apa yang menjadi pengiring ritmis saat puluhan penari berseru "cak-cak-cak"?',
    options: [
      'Paduan suara manusia saling bersahutan tanpa instrumen',
      'Empat puluh gong perunggu di balik pura',
      'Keping bambu yang diikat di pergelangan kaki',
      'Tabuhan gendang perang raksasa',
    ],
    correctAnswer: 'Paduan suara manusia saling bersahutan tanpa instrumen',
    culturalTerm: 'Tari Kecak',
    funFact:
      'Dikembangkan pada tahun 1930-an dari paduan suara ritual Sanghyang di Desa Bona, Tari Kecak mementaskan kisah epik Ramayana—dan sangat tersohor dipentaskan di tebing laut Pura Uluwatu.',
  },
  {
    id: 'dance-03',
    category: 'dance',
    region: 'Sumatera Barat',
    difficulty: 'easy',
    question: 'Benda apakah yang diseimbangkan dan diputar cepat di telapak tangan para penari Minangkabau dalam Tari Piring?',
    options: ['Piring keramik', 'Pelita kuningan', 'Kendi tanah liat', 'Nampan teh bambu'],
    correctAnswer: 'Piring keramik',
    culturalTerm: 'Tari Piring',
    funFact:
      'Berawal dari tarian syukur atas panen padi yang melimpah, penari Tari Piring mengenakan cincin kecil untuk menghasilkan bunyi denting ritmis pada piring—bahkan kerap ditutup dengan menari lincah di atas pecahan beling.',
  },
  {
    id: 'dance-04',
    category: 'dance',
    region: 'Jawa Timur',
    difficulty: 'medium',
    question: 'Dalam Reog Ponorogo, topeng Dadak Merak raksasa berhias bulu merak seberat lebih dari 40 kg diangkat terutama menggunakan apa?',
    options: [
      'Kekuatan gigitan rahang dan otot leher penari',
      'Egrang kayu tersembunyi di pinggang',
      'Dua asisten yang berjalan di belakang',
      'Katrol bambu dari atas panggung',
    ],
    correctAnswer: 'Kekuatan gigitan rahang dan otot leher penari',
    culturalTerm: 'Reog Ponorogo',
    funFact:
      'Penari Pembarong menggigit pegangan bambu berlapis kulit di bagian dalam kepala singa barong, menyeimbangkan mahkota merak setinggi dua meter sembari melompat dan berputar dengan penuh tenaga.',
  },
  {
    id: 'dance-05',
    category: 'dance',
    region: 'Bali',
    difficulty: 'easy',
    question: 'Tari penyambutan anggun khas Bali yang ditutup dengan menaburkan kelopak bunga kamboja dan gumitir dari bokor perak adalah...',
    options: ['Tari Pendet', 'Tari Baris', 'Tari Topeng', 'Tari Janger'],
    correctAnswer: 'Tari Pendet',
    culturalTerm: 'Tari Pendet',
    funFact:
      'Mulanya merupakan tarian pemujaan sakral di pura untuk menyambut kehadiran para dewa dan leluhur, Tari Pendet kemudian digubah pada pertengahan abad ke-20 menjadi simbol keramahan Bali menyambut tamu.',
  },
  {
    id: 'dance-06',
    category: 'dance',
    region: 'Jawa Barat',
    difficulty: 'medium',
    question: 'Diciptakan pada 1970-an oleh koreografer Gugum Gumbira, tari Sunda enerjik yang memadukan ketuk tilu, wayang, dan pencak silat adalah...',
    options: ['Tari Jaipong', 'Tari Merak', 'Tari Topeng Cirebon', 'Tari Ronggeng'],
    correctAnswer: 'Tari Jaipong',
    culturalTerm: 'Tari Jaipong',
    funFact:
      'Jaipongan memikat masyarakat Indonesia dengan gerak percaya diri, hentakan kendang dinamis, serta ayunan bahu dan jemari yang ekspresif—merayakan semangat ceria seni rakyat Sunda.',
  },
  {
    id: 'dance-07',
    category: 'dance',
    region: 'Sumatera Utara',
    difficulty: 'easy',
    question: 'Tarian adat masyarakat Batak yang bergerak serasi mengikuti tabuhan ansambel Gondang Sabangunan adalah...',
    options: ['Tari Tor-Tor', 'Tari Lengger', 'Tari Maengket', 'Tari Gending Sriwijaya'],
    correctAnswer: 'Tari Tor-Tor',
    culturalTerm: 'Tari Tor-Tor',
    funFact:
      'Nama Tor-Tor berasal dari bunyi hentakan kaki penari di atas lantai papan rumah adat Batak. Setiap gerakan telapak tangan yang menengadah perlahan melambangkan penghormatan, doa, dan eratnya kekerabatan.',
  },
  {
    id: 'dance-08',
    category: 'dance',
    region: 'Sulawesi Selatan',
    difficulty: 'medium',
    question: 'Tari Kipas Pakarena dari Kerajaan Gowa memadukan tabuhan gendang yang menggelegar dengan gaya gerak penari wanita yang bagaimana?',
    options: [
      'Gerak kipas yang sangat lembut, tenang, dan mengalir',
      'Lompatan akrobatik dan putaran pedang cepat',
      'Hentakan tumit melingkar dengan tempo cepat',
      'Siluet duduk menyerupai wayang kulit',
    ],
    correctAnswer: 'Gerak kipas yang sangat lembut, tenang, dan mengalir',
    culturalTerm: 'Tari Kipas Pakarena',
    funFact:
      'Kontras puitis ini mencerminkan filosofi Bugis-Makassar: tabuhan Gandrang yang keras melambangkan ketangguhan dan kerasnya pelayaran, sedangkan ayunan kipas yang tenang melambangkan kebijaksanaan, kesetiaan, dan keteduhan jiwa.',
  },
  {
    id: 'dance-09',
    category: 'dance',
    region: 'Yogyakarta & Solo',
    difficulty: 'hard',
    question: 'Di dalam lingkungan Keraton Jawa Tengah, Tari Bedhaya yang sangat sakral secara klasik dibawakan oleh berapa orang penari wanita?',
    options: ['Sembilan', 'Tiga', 'Dua belas', 'Enam'],
    correctAnswer: 'Sembilan',
    culturalTerm: 'Tari Bedhaya',
    funFact:
      'Setiap pola lantai sembilan penari Bedhaya menyimpan makna kosmologis—melambangkan sembilan lubang indera manusia, arah mata angin, serta kisah ikatan spiritual antara raja-raja Mataram dan Laut Selatan.',
  },
  {
    id: 'dance-10',
    category: 'dance',
    region: 'Bali',
    difficulty: 'medium',
    question: 'Apa sebutan untuk gerakan lirikan mata tajam ke samping secara serempak yang menjadi ciri khas penari Bali dalam Tari Legong?',
    options: ['Seledet', 'Agem', 'Sembah', 'Srisig'],
    correctAnswer: 'Seledet',
    culturalTerm: 'Legong & Seledet',
    funFact:
      'Dilatih sejak usia belia, Tari Legong menyatukan busana prada emas berkilau, lirikan seledet yang lincah, dan getaran halus jemari tangan yang selaras hingga sepersekian detik dengan tabuhan gamelan.',
  },
  {
    id: 'dance-11',
    category: 'dance',
    region: 'Maluku',
    difficulty: 'hard',
    question: 'Tari Cakalele adalah tarian perang tradisional dari Kepulauan Maluku yang memakai perisai salawaku dan parang sebagai simbol apa?',
    options: [
      'Keberanian, perlindungan, dan penghormatan bagi leluhur',
      'Musim penangkapan ikan tuna saat fajar',
      'Menganyam keranjang panen cengkeh',
      'Musyawarah pernikahan antarbangsawan',
    ],
    correctAnswer: 'Keberanian, perlindungan, dan penghormatan bagi leluhur',
    culturalTerm: 'Tari Cakalele',
    funFact:
      'Dahulu ditarikan sebelum pelaut berangkat atau menjaga pesisir, kini Cakalele dengan busana merah-kuning mencolok dan perisai salawaku bertatahkan kulit kerang mutiara digelar untuk menyambut tamu kehormatan dan mempererat persatuan.',
  },
  {
    id: 'dance-12',
    category: 'dance',
    region: 'Bali',
    difficulty: 'medium',
    question: 'Tari Barong dari Bali menggambarkan keseimbangan abadi antara sosok Barong pelindung kebajikan melawan roh kuat bernama...',
    options: ['Rangda', 'Garuda', 'Hanoman', 'Gatotkaca'],
    correctAnswer: 'Rangda',
    culturalTerm: 'Tari Barong',
    funFact:
      'Alih-alih berakhir dengan kehancuran mutlak salah satu pihak, Tari Barong mencerminkan konsep Rwa Bhineda dalam filsafat Bali—keyakinan bahwa terang dan gelap senantiasa berdampingan dalam keseimbangan.',
  },
];

export const QUESTIONS_PER_SESSION = 10;
export const SECONDS_PER_QUESTION = 15;
export const STARTING_LIVES = 3;

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getQuestionsForCategory(category: CoreCategoryId): QuizQuestion[] {
  return QUESTIONS.filter((q) => q.category === category);
}

export function buildQuizSession(categoryId: QuizCategoryId): SessionQuestion[] {
  let pool: QuizQuestion[];

  if (categoryId === 'mixed') {
    const perCat = (['food', 'clothing', 'instruments', 'dance'] as CoreCategoryId[]).map((cat) =>
      shuffleArray(getQuestionsForCategory(cat)),
    );
    const chosen: QuizQuestion[] = [
      ...perCat[0].slice(0, 3),
      ...perCat[1].slice(0, 3),
      ...perCat[2].slice(0, 2),
      ...perCat[3].slice(0, 2),
    ];
    pool = shuffleArray(chosen);
  } else {
    pool = shuffleArray(getQuestionsForCategory(categoryId)).slice(0, QUESTIONS_PER_SESSION);
  }

  return pool.map((q) => ({
    ...q,
    shuffledOptions: shuffleArray(q.options),
  }));
}
