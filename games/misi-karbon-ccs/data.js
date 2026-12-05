// Campaign Scenarios, Curriculum Modules, and Quiz for Misi Karbon: CCS Commander

const SCENARIOS = [
  // ================= ACT I: CAPTURE =================
  {
    id: 'cap_tech',
    act: 1,
    actLabel: 'EVENT PILIHAN • ACT I: CAPTURE',
    kind: 'capture',
    title: 'Teknologi Penangkapan di Pabrik Semen Pesisir',
    subtitle: 'Anda memimpin instalasi unit penangkapan karbon pertama di Jawa. Pilih arsitektur penangkapan yang akan dipasang pada cerobong pabrik.',
    question: 'Teknologi penangkapan mana yang Anda pilih untuk tahap awal?',
    optionA: {
      title: 'Post-Combustion (Amine Scrubber)',
      sub: 'Mudah dipasang di pabrik eksisting • Biaya lebih hemat',
      effects: { budget: -8, co2: 120, trust: 6, pressure: 4 },
      techTag: 'Post-Combustion Amine',
      explain: 'Post-Combustion Amine Scrubber dapat langsung di-retrofit pada pabrik eksisting tanpa membongkar boiler utama, menjaga anggaran tetap sehat.',
    },
    optionB: {
      title: 'Oxy-Fuel Combustion',
      sub: 'Kemurnian CO₂ >95% • Investasi awal lebih besar',
      effects: { budget: -16, co2: 185, trust: 4, pressure: 6 },
      techTag: 'Oxy-Fuel',
      explain: 'Pembakaran dengan oksigen murni menghasilkan gas buang yang hampir seluruhnya CO₂ dan uap air sehingga pemisahan lebih efisien jangka panjang.',
    },
  },
  {
    id: 'cap_energy',
    act: 1,
    actLabel: 'EVENT PILIHAN • ACT I: CAPTURE',
    kind: 'capture',
    title: 'Lonjakan Energy Penalty',
    subtitle: 'Menjalankan amine scrubber pada kapasitas 95% menyedot daya listrik jaringan lokal secara signifikan.',
    question: 'Bagaimana Anda mengatasi beban energi unit penangkapan?',
    optionA: {
      title: 'Bangun Microgrid Surya / Gas Khusus',
      sub: '-Anggaran • +CO₂ Tersimpan • +Kepercayaan Publik',
      effects: { budget: -15, co2: 140, trust: 10, pressure: 5 },
      flag: 'microgrid',
      explain: 'Microgrid surya-gas menjaga pasokan listrik warga tetap stabil sekaligus memastikan unit penangkapan beroperasi penuh 24 jam!',
    },
    optionB: {
      title: 'Turunkan Laju Penangkapan Saat Jam Puncak',
      sub: '+Anggaran • -CO₂ Tersimpan • Kepercayaan Netral',
      effects: { budget: 8, co2: 65, trust: 0, pressure: 2 },
      explain: 'Mengurangi beban saat jam puncak menghemat biaya operasional dan melindungi jaringan lokal, namun volume CO₂ yang tertangkap ikut berkurang.',
    },
  },
  {
    id: 'cap_purity',
    act: 1,
    actLabel: 'EVENT PILIHAN • ACT I: CAPTURE',
    kind: 'capture',
    title: 'Dehidrasi & Pemurnian Gas CO₂',
    subtitle: 'Gas hasil tangkapan masih mengandung uap air dan jejak SOₓ yang dapat memicu korosi pada tahap berikutnya.',
    question: 'Standar pemurnian apa yang Anda terapkan sebelum kompresi?',
    optionA: {
      title: 'Pasang Unit Dehidrasi Multi-Tahap',
      sub: 'Standar pipa superkritikal • Bebas korosi jangka panjang',
      effects: { budget: -10, co2: 110, trust: 8, pressure: 3 },
      explain: 'Menghilangkan uap air mencegah terbentuknya asam karbonat korosif, meningkatkan keamanan seluruh rantai CCS.',
    },
    optionB: {
      title: 'Pemurnian Standar Minimum',
      sub: 'Hemat biaya awal • Risiko perawatan lebih tinggi',
      effects: { budget: 4, co2: 85, trust: -6, pressure: 5 },
      explain: 'Biaya awal lebih ringan, namun pengawasan korosi harus diperketat agar tidak memicu kebocoran di masa depan.',
    },
  },

  // ================= ACT II: TRANSPORT =================
  {
    id: 'trans_archipelago',
    act: 2,
    actLabel: 'EVENT PILIHAN • ACT II: TRANSPORT',
    kind: 'transport',
    title: 'Logistik Kepulauan Nusantara',
    subtitle: 'Reservoir penyimpanan berada 180 km lepas pantai melintasi jalur pelayaran yang sibuk.',
    question: 'Bagaimana Anda mengangkut CO₂ cair ke formasi geologi bawah laut?',
    optionA: {
      title: 'Bangun Pipa Bawah Laut (Subsea Pipeline)',
      sub: '--Anggaran awal • ++CO₂ Tersimpan jangka panjang',
      effects: { budget: -20, co2: 210, trust: 5, pressure: 8 },
      techTag: 'Pipa Bawah Laut',
      explain: 'Pipa bawah laut bertekanan superkritikal memiliki kapasitas angkut masif dan biaya per ton paling rendah dalam jangka panjang.',
    },
    optionB: {
      title: 'Carter Kapal Tanker CO₂ Cair Modular',
      sub: '+Fleksibilitas Anggaran • -Kapasitas CO₂ Tersimpan',
      effects: { budget: -6, co2: 120, trust: 6, pressure: 4 },
      flag: 'ship',
      techTag: 'Kapal Tanker CO₂',
      explain: 'Kapal tanker CO₂ cair sangat cocok untuk geografi kepulauan Indonesia karena fleksibel melayani beberapa pelabuhan sumber emisi.',
    },
  },
  {
    id: 'trans_community',
    act: 2,
    actLabel: 'EVENT PILIHAN • ACT II: TRANSPORT',
    kind: 'transport',
    title: 'Konsultasi Jalur Pesisir & Nelayan',
    subtitle: 'Komunitas nelayan lokal khawatir koridor transportasi lepas pantai akan mengganggu zona tangkap ikan tradisional.',
    question: 'Langkah apa yang Anda ambil untuk menjaga dukungan publik?',
    optionA: {
      title: 'Rekayasa Rute Ulang & Dana Kemitraan Nelayan',
      sub: '-Anggaran • ++Kepercayaan Publik • Operasi Lancar',
      effects: { budget: -11, co2: 95, trust: 16, pressure: 2 },
      explain: 'Transparansi AMDAL dan kompensasi jalur tangkap membangun kepercayaan publik yang kuat terhadap proyek CCS.',
    },
    optionB: {
      title: 'Pertahankan Rute Terpendek Sesuai Jadwal',
      sub: 'Hemat Anggaran • -Kepercayaan Publik',
      effects: { budget: 5, co2: 115, trust: -16, pressure: 4 },
      explain: 'Konstruksi tetap cepat dan hemat, namun protes komunitas pesisir menurunkan kepercayaan publik secara tajam.',
    },
  },
  {
    id: 'trans_compression',
    act: 2,
    actLabel: 'EVENT PILIHAN • ACT II: TRANSPORT',
    kind: 'transport',
    title: 'Stasiun Booster Kompresi Superkritikal',
    subtitle: 'CO₂ harus ditekan di atas 73,8 bar agar tetap berada pada fase superkritikal yang padat selama perjalanan.',
    question: 'Pilih konfigurasi stasiun booster:',
    optionA: {
      title: 'Kompresor Ganda dengan Sensor Kebocoran Real-Time',
      sub: 'Keamanan maksimal • Efisiensi aliran tinggi',
      effects: { budget: -10, co2: 125, trust: 9, pressure: 5 },
      explain: 'Pemantauan tekanan real-time mendeteksi anomali dalam hitungan detik dan menjaga fase superkritikal tetap stabil.',
    },
    optionB: {
      title: 'Kompresor Tunggal Kapasitas Standar',
      sub: 'Anggaran terjaga • Aliran sedikit terbatas',
      effects: { budget: 3, co2: 80, trust: -3, pressure: 6 },
      explain: 'Stasiun tunggal cukup untuk fase awal, tetapi membutuhkan pengawasan ketat saat laju aliran dinaikkan.',
    },
  },

  // ================= ACT III: STORAGE =================
  {
    id: 'stor_site',
    act: 3,
    actLabel: 'EVENT PILIHAN • ACT III: STORAGE',
    kind: 'storage',
    title: 'Pemilihan Formasi Penyimpanan Geologi',
    subtitle: 'Saatnya menyuntikkan CO₂ jauh ke bawah permukaan laut (>800 meter) agar terperangkap secara permanen.',
    question: 'Formasi geologi mana yang Anda pilih sebagai hub utama?',
    optionA: {
      title: 'Deep Saline Aquifer (Akuifer Asin Dalam)',
      sub: 'Kapasitas penyimpanan raksasa • Butuh karakterisasi ekstra',
      effects: { budget: -12, co2: 195, trust: 4, pressure: 12 },
      techTag: 'Deep Saline Aquifer',
      explain: 'Deep Saline Aquifer di cekungan sedimen Indonesia memiliki kapasitas ratusan gigaton, ideal untuk hub CCS nasional.',
    },
    optionB: {
      title: 'Depleted Oil & Gas Reservoir',
      sub: 'Data geologi sudah lengkap • Biaya karakterisasi lebih rendah',
      effects: { budget: -5, co2: 145, trust: 8, pressure: 5 },
      techTag: 'Depleted Reservoir',
      explain: 'Lapangan migas tua sudah terbukti memiliki batuan penudung (caprock) yang kedap dan data sumur yang sangat lengkap.',
    },
  },
  {
    id: 'stor_seismic',
    act: 3,
    actLabel: 'EVENT PILIHAN • ACT III: STORAGE',
    kind: 'storage',
    title: 'Peringatan Mikro-Seismik Caprock!',
    subtitle: 'Sensor bawah permukaan mendeteksi peningkatan tekanan pori di lapisan batuan penudung (caprock) akuifer.',
    question: 'Bagaimana respons darurat Anda sebagai Komandan CCS?',
    optionA: {
      title: 'Hentikan Injeksi & Lakukan Audit Seismik 3D',
      sub: '-Anggaran • -CO₂ Tersimpan • ++Kepercayaan Publik',
      effects: { budget: -14, co2: -35, trust: 16, pressure: -26 },
      explain: 'Keamanan geologi adalah prioritas nomor satu! Audit seismik 3D memetakan penyebaran plume CO₂ dan menstabilkan tekanan caprock.',
    },
    optionB: {
      title: 'Turunkan Tekanan Injeksi Secara Bertahap',
      sub: 'Anggaran Netral • -CO₂ Tersimpan • -Kepercayaan Publik',
      effects: { budget: 0, co2: 45, trust: -14, pressure: -6 },
      explain: 'Injeksi tetap berjalan perlahan, namun publik menilai respons Anda kurang transparan terhadap risiko kebocoran.',
    },
  },
  {
    id: 'stor_mmv',
    act: 3,
    actLabel: 'EVENT PILIHAN • ACT III: STORAGE & MMV',
    kind: 'storage_mmv',
    title: 'Protokol Pemantauan Jangka Panjang (MMV)',
    subtitle: 'Sumur injeksi telah mencapai kapasitas utama. Regulator mewajibkan sistem Measurement, Monitoring, and Verification (MMV) untuk menjamin penyimpanan permanen.',
    question: 'Strategi pemantauan & penutupan sumur apa yang Anda terapkan?',
    optionA: {
      title: 'Pasang Sensor Serat Optik DAS & Monitoring Satelit',
      sub: '-Anggaran • ++Kepercayaan Publik • Tekanan Stabil',
      effects: { budget: -9, co2: 110, trust: 15, pressure: -12 },
      flag: 'mmv',
      techTag: 'MMV Serat Optik 4D',
      explain: 'Sensor akustik terdistribusi (DAS) memantau integritas sumur dan migrasi CO₂ bawah tanah selama puluhan tahun hingga mineralisasi permanen terjadi.',
    },
    optionB: {
      title: 'Sampling Tekanan Kepala Sumur Berkala',
      sub: '+Anggaran • ++CO₂ Tersimpan • Kepercayaan Terbatas',
      effects: { budget: 6, co2: 145, trust: -4, pressure: 4 },
      explain: 'Metode konvensional menghemat anggaran jangka panjang sambil memaksimalkan kuota injeksi akhir, meski visibilitas bawah permukaan lebih terbatas.',
    },
  },
];

// Extra event cards that are sampled into each run for replay variety.
const EXTRA_SCENARIOS = [
  {
    id: 'cap_solvent',
    act: 1,
    actLabel: 'EVENT PILIHAN • ACT I: CAPTURE',
    kind: 'capture',
    title: 'Degradasi Pelarut di Unit Amine',
    subtitle: 'Sensor kualitas menunjukkan pelarut mulai terdegradasi akibat kontaminan dari gas buang. Efisiensi penangkapan turun perlahan.',
    question: 'Bagaimana Anda memulihkan performa unit penangkapan?',
    optionA: {
      title: 'Regenerasi & Filtrasi Pelarut',
      sub: 'Investasi pemeliharaan • Efisiensi pulih lebih cepat',
      effects: { budget: -8, co2: 135, trust: 5, pressure: 2 },
      techTag: 'Regenerasi Pelarut',
      explain: 'Regenerasi dan filtrasi mengurangi kehilangan pelarut serta menjaga efisiensi penangkapan tanpa mengganti seluruh unit.',
    },
    optionB: {
      title: 'Operasikan pada Kapasitas Terbatas',
      sub: 'Hemat biaya sekarang • Volume tangkapan menurun',
      effects: { budget: 3, co2: 72, trust: -2, pressure: 1 },
      explain: 'Penurunan kapasitas menekan biaya jangka pendek, tetapi penumpukan kontaminan perlu ditangani sebelum operasi penuh dilanjutkan.',
    },
  },
  {
    id: 'cap_flue',
    act: 1,
    actLabel: 'EVENT PILIHAN • ACT I: CAPTURE',
    kind: 'capture',
    title: 'Variasi Komposisi Gas Buang',
    subtitle: 'Perubahan bahan baku membuat kadar CO₂ pada gas buang berfluktuasi. Sistem kontrol lama sulit menjaga kualitas tangkapan.',
    question: 'Strategi kontrol apa yang Anda terapkan?',
    optionA: {
      title: 'Pasang Kontrol Adaptif',
      sub: 'Biaya otomasi • Kualitas tangkapan lebih stabil',
      effects: { budget: -7, co2: 122, trust: 6, pressure: 2 },
      techTag: 'Kontrol Adaptif Gas Buang',
      explain: 'Kontrol adaptif menyesuaikan laju pelarut dan kompresor berdasarkan komposisi gas buang, menjaga unit beroperasi stabil.',
    },
    optionB: {
      title: 'Gunakan Setelan Operasi Konservatif',
      sub: 'Anggaran terjaga • Kinerja penangkapan lebih rendah',
      effects: { budget: 2, co2: 78, trust: 1, pressure: 1 },
      explain: 'Setelan konservatif mengurangi risiko lonjakan beban, tetapi sebagian peluang penangkapan karbon tidak termanfaatkan.',
    },
  },
  {
    id: 'trans_monsoon',
    act: 2,
    actLabel: 'EVENT PILIHAN • ACT II: TRANSPORT',
    kind: 'transport',
    title: 'Cuaca Ekstrem di Jalur Pelayaran',
    subtitle: 'Prakiraan gelombang tinggi mengganggu jadwal kapal CO₂. Pelabuhan meminta rencana operasi yang tidak mengorbankan keselamatan.',
    question: 'Bagaimana Anda mengelola jadwal pengiriman?',
    optionA: {
      title: 'Alihkan Rute & Jadwal Pelayaran',
      sub: 'Biaya logistik bertambah • Risiko perjalanan turun',
      effects: { budget: -6, co2: 102, trust: 8, pressure: 2 },
      techTag: 'Rute Pelayaran Adaptif',
      explain: 'Penjadwalan ulang berdasarkan kondisi laut mengurangi paparan risiko dan menjaga komunikasi dengan operator pelabuhan.',
    },
    optionB: {
      title: 'Tunda Pengiriman hingga Cuaca Aman',
      sub: 'Hemat biaya perjalanan • Pengiriman melambat',
      effects: { budget: 2, co2: 48, trust: 4, pressure: 0 },
      explain: 'Menunda pelayaran mengutamakan keselamatan awak dan kapal, meskipun volume CO₂ yang tiba di hub penyimpanan berkurang.',
    },
  },
  {
    id: 'trans_buffer',
    act: 2,
    actLabel: 'EVENT PILIHAN • ACT II: TRANSPORT',
    kind: 'transport',
    title: 'Antrean di Terminal Muat CO₂',
    subtitle: 'Kapasitas terminal sementara tidak cukup untuk melayani seluruh armada. Tangki penyangga menjadi opsi untuk menghindari antrean panjang.',
    question: 'Solusi terminal mana yang Anda pilih?',
    optionA: {
      title: 'Tambah Tangki Penyangga Modular',
      sub: 'Belanja infrastruktur • Alur pengiriman lebih lancar',
      effects: { budget: -9, co2: 148, trust: 5, pressure: 3 },
      techTag: 'Tangki Penyangga Modular',
      explain: 'Tangki penyangga memisahkan jadwal produksi dan pemuatan, sehingga kapal tidak perlu menunggu saat fasilitas sumber sedang sibuk.',
    },
    optionB: {
      title: 'Atur Ulang Rotasi Armada',
      sub: 'Investasi lebih ringan • Kapasitas tetap terbatas',
      effects: { budget: -3, co2: 86, trust: 3, pressure: 2 },
      explain: 'Rotasi armada yang lebih ketat memaksimalkan aset yang ada, tetapi tidak sepenuhnya menghilangkan keterbatasan terminal.',
    },
  },
  {
    id: 'storage_sensor',
    act: 3,
    actLabel: 'EVENT PILIHAN • ACT III: STORAGE',
    kind: 'storage_mmv',
    title: 'Anomali pada Sensor Sumur Injeksi',
    subtitle: 'Salah satu sensor downhole mengirim data yang tidak konsisten. Tim MMV perlu memastikan apakah ini gangguan instrumen atau perubahan kondisi reservoir.',
    question: 'Apa langkah verifikasi pertama Anda?',
    optionA: {
      title: 'Pasang Sensor Cadangan & Kalibrasi',
      sub: 'Biaya tambahan • Kepastian data meningkat',
      effects: { budget: -7, co2: 104, trust: 9, pressure: -5 },
      flag: 'mmv',
      techTag: 'Sensor MMV Redundan',
      explain: 'Sensor redundan dan kalibrasi silang membantu membedakan kegagalan instrumen dari perubahan tekanan reservoir yang sebenarnya.',
    },
    optionB: {
      title: 'Turunkan Laju Injeksi Sementara',
      sub: 'Menjaga keselamatan • Volume injeksi melambat',
      effects: { budget: 1, co2: 58, trust: 5, pressure: -8 },
      explain: 'Menurunkan laju injeksi memberi waktu bagi tim untuk memeriksa sensor dan mengurangi tekanan selama ketidakpastian data berlangsung.',
    },
  },
  {
    id: 'storage_brine',
    act: 3,
    actLabel: 'EVENT PILIHAN • ACT III: STORAGE',
    kind: 'storage',
    title: 'Pengelolaan Air Formasi Reservoir',
    subtitle: 'Pemantauan menunjukkan perpindahan air formasi mulai memengaruhi distribusi tekanan. Tim harus menjaga injeksi tetap terkendali.',
    question: 'Pendekatan pengelolaan reservoir apa yang Anda pilih?',
    optionA: {
      title: 'Aktifkan Pemantauan & Pengelolaan Brine',
      sub: 'Perlu biaya operasi • Tekanan lebih terkontrol',
      effects: { budget: -8, co2: 118, trust: 7, pressure: -4 },
      techTag: 'Manajemen Brine Reservoir',
      explain: 'Pengelolaan air formasi yang terpantau membantu mengurangi ketidakpastian distribusi tekanan dan menjaga kapasitas penyimpanan.',
    },
    optionB: {
      title: 'Kurangi Injeksi sambil Uji Model',
      sub: 'Volume lebih rendah • Waktu analisis bertambah',
      effects: { budget: 2, co2: 52, trust: 4, pressure: -7 },
      explain: 'Mengurangi injeksi memberi waktu untuk memperbarui model reservoir dan memverifikasi jalur migrasi fluida sebelum operasi ditingkatkan.',
    },
  },
];

SCENARIOS.push(...EXTRA_SCENARIOS);

// Each simulation receives a distinct briefing and operating baseline.
const CAMPAIGN_STORIES = [
  {
    id: 'java-grid',
    title: 'Koridor Industri Jawa',
    briefing: 'Dua pabrik semen dan satu pembangkit memasok CO₂ ke hub pesisir. Jaringan listrik padat dan dukungan warga menjadi kunci operasi.',
    art: 'Assets/Generated/story-java.svg',
    start: { budget: 76, co2: 120, trust: 78, pressure: 32 },
  },
  {
    id: 'makassar-hub',
    title: 'Hub Karbon Selat Makassar',
    briefing: 'Hub kepulauan mengandalkan armada kapal dan terminal lintas pulau. Cuaca laut serta koordinasi pelabuhan akan menguji keputusan Anda.',
    art: 'Assets/Generated/story-makassar.svg',
    start: { budget: 70, co2: 105, trust: 82, pressure: 29 },
  },
  {
    id: 'borneo-coast',
    title: 'Proyek Pesisir Kalimantan',
    briefing: 'Fasilitas industri baru berada dekat kawasan pesisir yang sensitif. Pengawasan lingkungan dan integritas penyimpanan harus berjalan seimbang.',
    art: 'Assets/Generated/story-borneo.svg',
    start: { budget: 82, co2: 135, trust: 69, pressure: 42 },
  },
  {
    id: 'sumatra-pilot',
    title: 'Pilot Hub Sumatra Selatan',
    briefing: 'Proyek percontohan memanfaatkan infrastruktur gas yang ada. Kepercayaan publik cukup tinggi, tetapi modal awal lebih ketat.',
    art: 'Assets/Generated/story-sumatra.svg',
    start: { budget: 68, co2: 125, trust: 89, pressure: 28 },
  },
];


const CURRICULUM = {
  guide: `
    <h3>🎯 Cara Bermain Misi Karbon: CCS Commander</h3>
    <p>Anda bertugas sebagai <b>Direktur Proyek Hub CCS Indonesia</b>. Misi Anda adalah menavigasi <b>3 Tahap Teknologi CCS</b> (9 babak keputusan) tanpa membiarkan pilar utama jatuh ke <b>0%</b> atau tekanan caprock melebihi <b>95%</b>:</p>
    <ul>
      <li><b>Anggaran (Budget):</b> Dana untuk R&amp;D, infrastruktur pipa/kapal, dan audit keselamatan.</li>
      <li><b>CO₂ Tersimpan:</b> Total emisi (kiloton) yang berhasil ditangkap dan disekuestrasi secara permanen di bawah tanah.</li>
      <li><b>Kepercayaan Publik:</b> Dukungan masyarakat, nelayan, dan regulator terhadap keamanan proyek.</li>
      <li><b>Tekanan Caprock:</b> Tekanan pori di bawah batuan penudung. Jaga di bawah 75% agar tidak terjadi retakan!</li>
    </ul>
    <div class="info-callout">
      <b>Tips Komandan:</b> Gunakan <b>Aksi Taktis</b> (+ Bangun Pipa, + Inspeksi, + Pantau Tekanan) di bilah bawah sebelum menekan <b>Lanjut Simulasi</b>, dan gunakan pintasan keyboard <b>1 / 2</b> saat kartu keputusan muncul!
    </div>
  `,
  capture: `
    <h3>📘 Bab 1: Penangkapan Karbon (Capture)</h3>
    <p>Tahap pertama memisahkan gas CO₂ dari emisi pabrik semen, baja, atau pembangkit listrik sebelum lepas ke atmosfer.</p>
    <ul>
      <li><b>Post-Combustion (Amine):</b> Menggunakan pelarut kimia amina untuk menyerap CO₂ dari gas buang. Cocok dipasang pada pabrik yang sudah beroperasi (retrofit).</li>
      <li><b>Oxy-Fuel Combustion:</b> Membakar bahan bakar menggunakan oksigen murni sehingga gas buang hampir seluruhnya CO₂ + H₂O yang mudah dipisahkan.</li>
      <li><b>Energy Penalty:</b> Proses regenerasi pelarut membutuhkan energi panas &amp; listrik tambahan—sehingga sumber energi bersih (seperti microgrid surya) sangat membantu.</li>
    </ul>
  `,
  transport: `
    <h3>📘 Bab 2: Transportasi CO₂ (Pipelines &amp; Ship)</h3>
    <p>Setelah dimurnikan dan dikeringkan, CO₂ dikompresi ke kondisi <b>superkritikal</b> (&gt;73,8 bar, &gt;31,1°C) agar rapat seperti cairan namun mengalir seperti gas.</p>
    <ul>
      <li><b>Pipa Bawah Laut:</b> Paling ekonomis untuk volume besar dan aliran kontinu dari klaster industri ke formasi lepas pantai.</li>
      <li><b>Kapal Tanker CO₂ Cair:</b> Solusi strategis untuk negara kepulauan seperti Indonesia untuk menghubungkan sumber emisi antar-pulau ke satu hub penyimpanan.</li>
    </ul>
  `,
  storage: `
    <h3>📘 Bab 3: Penyimpanan Geologi Permanen (Storage &amp; MMV)</h3>
    <p>CO₂ disuntikkan ke kedalaman &gt;800 meter di bawah lapisan batuan penudung (<b>Caprock</b>) yang kedap agar terperangkap secara permanen melalui empat mekanisme:</p>
    <ul>
      <li><b>Structural &amp; Stratigraphic Trapping:</b> Lapisan caprock impermeabel menahan CO₂ bergerak ke atas.</li>
      <li><b>Residual, Solubility &amp; Mineral Trapping:</b> Seiring waktu CO₂ terperangkap di pori batuan, larut dalam air formasi asin, lalu bereaksi membentuk mineral karbonat padat.</li>
      <li><b>MMV (Measurement, Monitoring &amp; Verification):</b> Pemantauan seismik 3D/4D dan sensor sumur memastikan tidak ada kebocoran ke permukaan.</li>
    </ul>
  `,
};

const ZONE_INFO = {
  capture: {
    title: '1. Zona Penangkapan (Capture)',
    desc: 'Menangkap CO₂ langsung dari cerobong industri semen & pembangkit listrik pesisir menggunakan menara absorber.',
    tab: 'capture',
  },
  transport: {
    title: '2. Zona Transportasi (Pipelines & Ship)',
    desc: 'Mengalirkan CO₂ superkritikal bertekanan tinggi melalui pipa bawah laut atau kapal tanker CO₂ cair menuju lokasi injeksi.',
    tab: 'transport',
  },
  storage: {
    title: '3. Zona Penyimpanan (Saline Aquifer)',
    desc: 'Menyuntikkan CO₂ ke formasi batuan berpori >800 m di bawah lapisan caprock kedap air dengan pemantauan seismik 3D & MMV.',
    tab: 'storage',
  },
};

const QUIZ_QUESTIONS = [
  {
    q: 'Mengapa gas CO₂ perlu dikompresi hingga fase superkritikal sebelum dialirkan melalui pipa?',
    options: [
      'Agar volumenya jauh lebih padat dan efisien untuk dialirkan dalam pipa',
      'Agar CO₂ berubah menjadi oksigen murni di dalam laut',
      'Agar suhu pabrik turun menjadi 0°C',
    ],
    answer: 0,
    explain: 'Pada kondisi superkritikal (>73,8 bar), CO₂ memiliki densitas tinggi seperti cairan sehingga kapasitas angkut pipa jauh lebih besar.',
  },
  {
    q: 'Apa fungsi utama lapisan Caprock pada penyimpanan geologi CO₂?',
    options: [
      'Menjadi sumber bahan bakar tambahan bagi anjungan lepas pantai',
      'Menahan dan menyegel CO₂ secara permanen agar tidak naik kembali ke permukaan',
      'Mengubah air laut menjadi air tawar',
    ],
    answer: 1,
    explain: 'Caprock adalah lapisan batuan tidak tembus (impermeable) yang berfungsi sebagai segel alami di atas reservoir.',
  },
  {
    q: 'Teknologi penangkapan mana yang paling mudah dipasang (retrofit) pada pembangkit listrik atau pabrik semen yang sudah beroperasi?',
    options: [
      'Post-Combustion Capture (Amine Scrubber)',
      'Injeksi Akuifer Terbuka',
      'Pengapalan Kapal Tanker',
    ],
    answer: 0,
    explain: 'Post-Combustion menangkap CO₂ dari gas buang di ujung cerobong tanpa harus merombak sistem pembakaran utama.',
  },
  {
    q: 'Apa tujuan utama program MMV (Measurement, Monitoring, and Verification) dalam sistem CCS?',
    options: [
      'Memastikan CO₂ tetap terkurung aman di formasi geologi dan mendeteksi potensi kebocoran sejak dini',
      'Meningkatkan suhu reservoir hingga mendidih',
      'Melepaskan kembali CO₂ ke atmosfer setelah 5 tahun',
    ],
    answer: 0,
    explain: 'MMV menggunakan survei seismik, sensor tekanan sumur, dan pemantauan permukaan untuk memverifikasi integritas penyimpanan permanen.',
  },
  {
    q: 'Jika sensor mendeteksi lonjakan tekanan dan aktivitas mikro-seismik di sekitar caprock, tindakan terbaik Komandan CCS adalah:',
    options: [
      'Menaikkan laju injeksi hingga maksimum',
      'Menghentikan atau menurunkan injeksi sementara dan melakukan audit seismik 3D',
      'Mematikan seluruh sensor agar alarm berhenti',
    ],
    answer: 1,
    explain: 'Keselamatan geologi adalah prioritas utama dalam CCS; audit seismik memastikan integritas caprock tetap aman.',
  },
];

// Shared with game.js through classic script globals.
Object.assign(window, {
    CAMPAIGN_STORIES,
    CURRICULUM,
    ZONE_INFO,
    QUIZ_QUESTIONS,
});