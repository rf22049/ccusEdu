
import type {
    InteractionKind,
    InteractionSettings,
} from "@/lib/materials";


/* =========================================================
   INTERACTION DATA TYPES
========================================================= */

export type ExploreItem = {
    id: string;
    label: string;
    description: string;
};

export type HotspotItem = {
    id: string;
    label: string;
    description: string;
    x: number;
    y: number;
};

export type DragDropItem = {
    id: string;
    label: string;
    accepted: boolean;
    feedback: string;
};

export type ChoiceOption = {
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
};

export type DecisionChoice = {
    id: string;
    label: string;
    consequence: string;
    feedback: string;
    recommended: boolean;
};

export type ProcessStep = {
    id: string;
    title: string;
    description: string;
};


export type M2Placement =
    | "left"
    | "right"
    | "top"
    | "bottom";


export type M2EmissionSource = {
    id: string;
    title: string;
    description: string;
    x: number;
    y: number;
    placement: M2Placement;
};


export type M2GasLabel = {
    id: string;
    kind: "co2" | "nitrogen" | "oxygen";
    label: string;
};


export type M2ConditioningStep = {
    id: string;
    title: string;
    description: string;
};


export type M2TechnologyCard = {
    id: string;
    title: string;
    description: string;
};


export type M2SourceProfile = {
    id: string;
    title: string;
    description: string;
    acceptedCard: string;
    x: number;
    y: number;
    placement: M2Placement;
};

/* =====================================================
   MATERI 03 — CARBON UTILIZATION
===================================================== */

export type M3Placement =
    | "left"
    | "right"
    | "top"
    | "bottom";


export type M3DiscoveryPoint = {
    id: string;
    title: string;
    description: string;
    x: number;
    y: number;
    placement: M3Placement;
};

export type ScenarioDefinition = {
    title: string;
    description: string;
};


export type InteractionDefinition = {
    type: InteractionKind;
    label: string;
    description: string;
    defaultTitle: string;
    defaultInstructions: string;
    defaults: InteractionSettings;
};


/* =========================================================
   DEFAULT CONFIGURATIONS
========================================================= */

const DEFAULT_EXPLORE_ITEMS: ExploreItem[] = [
    {
        id: "source",
        label: "Sumber Emisi",
        description: "CO₂ dapat berasal dari aliran emisi fasilitas industri dan pembangkit.",
    },
    {
        id: "capture",
        label: "Penangkapan",
        description: "Teknologi pemisahan menangkap CO₂ dari aliran gas sebelum dilepaskan.",
    },
    {
        id: "storage",
        label: "Penyimpanan",
        description: "CO₂ dapat disimpan pada formasi geologi yang telah dinilai sesuai.",
    },
];


const DEFAULT_HOTSPOTS: HotspotItem[] = [
    {
        id: "well",
        label: "Sumur Injeksi",
        description: "Sumur menjadi jalur terkontrol untuk menginjeksikan CO₂ ke formasi bawah permukaan.",
        x: 50,
        y: 35,
    },
    {
        id: "caprock",
        label: "Batuan Penutup",
        description: "Lapisan batuan berpermeabilitas rendah membantu membatasi migrasi CO₂ ke atas.",
        x: 75,
        y: 61,
    },
    {
        id: "reservoir",
        label: "Reservoir",
        description: "Ruang pori dalam batuan reservoir menjadi tempat CO₂ tersimpan.",
        x: 38,
        y: 78,
    },
];


const DEFAULT_DRAG_ITEMS: DragDropItem[] = [
    {
        id: "co2",
        label: "CO₂",
        accepted: true,
        feedback: "CO₂ merupakan komponen yang menjadi sasaran proses penangkapan.",
    },
    {
        id: "oxygen",
        label: "Oksigen",
        accepted: false,
        feedback: "Aktivitas ini berfokus pada pemisahan CO₂, bukan memindahkan oksigen sebagai objek sasaran.",
    },
    {
        id: "nitrogen",
        label: "Nitrogen",
        accepted: false,
        feedback: "Nitrogen bukan objek sasaran pada aktivitas penangkapan CO₂ ini.",
    },
];


const DEFAULT_OPTIONS: ChoiceOption[] = [
    {
        id: "option-1",
        label: "Menangkap CO₂ dari sumber emisi",
        correct: true,
        feedback: "Tepat. CO₂ dipisahkan dari aliran emisi agar dapat ditangani lebih lanjut.",
    },
    {
        id: "option-2",
        label: "Mengubah seluruh CO₂ menjadi oksigen",
        correct: false,
        feedback: "Teknologi CCS tidak mengubah seluruh CO₂ menjadi oksigen.",
    },
    {
        id: "option-3",
        label: "Menghilangkan seluruh kebutuhan energi",
        correct: false,
        feedback: "CCS bukan teknologi yang menghilangkan kebutuhan energi.",
    },
];


const DEFAULT_DECISIONS: DecisionChoice[] = [
    {
        id: "capture",
        label: "Menangkap CO₂ sebelum dilepaskan",
        consequence: "Aliran CO₂ dapat dipisahkan dan dikondisikan untuk tahap berikutnya.",
        feedback: "Pilihan ini mengikuti tujuan dasar teknologi penangkapan karbon.",
        recommended: true,
    },
    {
        id: "release",
        label: "Melepaskan CO₂ langsung ke atmosfer",
        consequence: "CO₂ tetap dilepaskan ke atmosfer dan tidak masuk ke rantai penanganan CCS.",
        feedback: "Pilihan ini tidak mencapai tujuan penangkapan CO₂.",
        recommended: false,
    },
];


const DEFAULT_PROCESS_STEPS: ProcessStep[] = [
    {
        id: "capture",
        title: "Capture",
        description: "CO₂ dipisahkan dari aliran emisi pada fasilitas penangkap.",
    },
    {
        id: "transport",
        title: "Transport",
        description: "CO₂ yang telah dikondisikan diangkut melalui sarana yang sesuai.",
    },
    {
        id: "storage",
        title: "Storage",
        description: "CO₂ diinjeksi ke formasi geologi yang telah dinilai layak dan dipantau.",
    },
];

/* =========================================================
   MATERI 02 — DEFAULT CONTENT
========================================================= */

const DEFAULT_M2_EMISSION_SOURCES: M2EmissionSource[] = [
    {
        id: "power",
        title: "Pembangkit Listrik",
        description:
            "CO₂ dihasilkan ketika bahan bakar fosil digunakan untuk menghasilkan listrik. Jumlah emisinya dipengaruhi jenis bahan bakar dan proses pembangkitan.",
        x: 19,
        y: 41,
        placement: "right",
    },
    {
        id: "cement",
        title: "Industri Semen",
        description:
            "CO₂ dihasilkan dari pembakaran bahan bakar dan reaksi kimia pengolahan batu kapur.",
        x: 60,
        y: 42,
        placement: "right",
    },
    {
        id: "steel",
        title: "Industri Baja",
        description:
            "Emisi CO₂ dapat berasal dari kebutuhan energi dan reaksi reduksi dalam proses produksi baja.",
        x: 88,
        y: 45,
        placement: "left",
    },
    {
        id: "chemical",
        title: "Industri Kimia",
        description:
            "Beberapa proses kimia menghasilkan aliran gas yang mengandung CO₂.",
        x: 18,
        y: 70,
        placement: "right",
    },
    {
        id: "transport",
        title: "Transportasi",
        description:
            "Kendaraan berbahan bakar fosil menghasilkan CO₂ melalui proses pembakaran.",
        x: 67,
        y: 70,
        placement: "left",
    },
];


const DEFAULT_M2_GAS_LABELS: M2GasLabel[] = [
    {
        id: "co2",
        kind: "co2",
        label: "CO₂",
    },
    {
        id: "nitrogen",
        kind: "nitrogen",
        label: "N₂",
    },
    {
        id: "oxygen",
        kind: "oxygen",
        label: "O₂",
    },
];


const DEFAULT_M2_CONDITIONING_STEPS: M2ConditioningStep[] = [
    {
        id: "purification",
        title: "Pemurnian",
        description:
            "Komponen pengotor dipisahkan agar aliran CO₂ memenuhi spesifikasi proses berikutnya.",
    },
    {
        id: "drying",
        title: "Pengeringan",
        description:
            "Kandungan air dikurangi untuk membantu menjaga kondisi CO₂ dan peralatan.",
    },
    {
        id: "compression",
        title: "Kompresi",
        description:
            "CO₂ diberi tekanan sesuai kebutuhan sistem pengangkutan atau proses berikutnya.",
    },
];


const DEFAULT_M2_TECHNOLOGIES: M2TechnologyCard[] = [
    {
        id: "absorption",
        title: "Absorpsi",
        description:
            "CO₂ dipisahkan melalui kontak dengan media penyerap yang sesuai.",
    },
    {
        id: "membrane",
        title: "Membran",
        description:
            "Membran memisahkan komponen gas berdasarkan karakteristik permeasi dan kondisi operasinya.",
    },
    {
        id: "adsorption",
        title: "Adsorpsi",
        description:
            "CO₂ ditangkap pada permukaan material adsorben yang sesuai.",
    },
];


const DEFAULT_M2_SOURCE_PROFILES: M2SourceProfile[] = [
    {
        id: "flue-gas",
        title: "Gas Buang Pascapembakaran",
        description:
            "Gas buang dari pembakaran dapat diproses menggunakan teknologi absorpsi dengan pelarut yang sesuai.",
        acceptedCard: "absorption",
        x: 14,
        y: 43,
        placement: "right",
    },
    {
        id: "pressurized-gas",
        title: "Aliran Gas Bertekanan",
        description:
            "Teknologi membran memisahkan komponen gas berdasarkan permeabilitas dan kondisi tekanan.",
        acceptedCard: "membrane",
        x: 44,
        y: 49,
        placement: "left",
    },
    {
        id: "solid-adsorbent",
        title: "Proses dengan Media Padat",
        description:
            "Adsorpsi menggunakan material yang memiliki permukaan aktif untuk menangkap CO₂.",
        acceptedCard: "adsorption",
        x: 62,
        y: 54,
        placement: "left",
    },
];

/* =====================================================
   MATERI 03 — FEEDSTOCK POINTS
===================================================== */

const DEFAULT_M3_FEEDSTOCK_POINTS: M3DiscoveryPoint[] = [
    {
        id: "chemistry",
        title: "Bahan Kimia",
        description:
            "CO₂ dapat digunakan sebagai bahan baku atau komponen dalam proses produksi bahan kimia tertentu. Prosesnya membutuhkan teknologi dan bahan pendukung.",
        x: 77,
        y: 25,
        placement: "left",
    },
    {
        id: "mineral",
        title: "Material Berbasis Mineral",
        description:
            "CO₂ dapat bereaksi dengan material yang mengandung mineral tertentu untuk menghasilkan material karbonat.",
        x: 77,
        y: 49,
        placement: "left",
    },
    {
        id: "industry",
        title: "Proses Industri",
        description:
            "CO₂ dapat dimanfaatkan dalam proses industri tertentu. Manfaatnya perlu dinilai berdasarkan proses dan kebutuhan energinya.",
        x: 77,
        y: 75,
        placement: "left",
    },
];


/* =====================================================
   MATERI 03 — CARBON FATE POINTS
===================================================== */

const DEFAULT_M3_CARBON_FATE_POINTS: M3DiscoveryPoint[] = [
    {
        id: "chemical-product",
        title: "Bahan Kimia",
        description:
            "Karbon dapat berada dalam produk untuk suatu periode, tetapi dapat dilepaskan kembali bergantung pada penggunaan dan pengolahan akhirnya.",
        x: 19,
        y: 70,
        placement: "right",
    },
    {
        id: "mineral-product",
        title: "Material Mineral",
        description:
            "Pada proses mineralisasi, karbon dapat berada dalam bentuk karbonat yang relatif stabil.",
        x: 50,
        y: 70,
        placement: "top",
    },
    {
        id: "industrial-product",
        title: "Produk Industri",
        description:
            "Nasib karbon bergantung pada jenis produk, umur pemakaian, dan proses akhir produk tersebut.",
        x: 81,
        y: 70,
        placement: "left",
    },
];


/* =====================================================
   MATERI 03 — MINERALIZATION POINTS
===================================================== */

const DEFAULT_M3_MINERALIZATION_POINTS: M3DiscoveryPoint[] = [
    {
        id: "co2-input",
        title: "CO₂ Masuk",
        description:
            "CO₂ disalurkan ke proses mineralisasi dalam kondisi yang sesuai.",
        x: 17,
        y: 43,
        placement: "right",
    },
    {
        id: "reaction",
        title: "Reaksi Mineral",
        description:
            "CO₂ berinteraksi dengan mineral yang sesuai melalui reaksi kimia.",
        x: 45,
        y: 48,
        placement: "right",
    },
    {
        id: "carbonate",
        title: "Material Karbonat",
        description:
            "Reaksi dapat menghasilkan material karbonat yang mengandung karbon.",
        x: 78,
        y: 35,
        placement: "left",
    },
];

/* =========================================================
   INTERACTION REGISTRY
========================================================= */

export const INTERACTION_REGISTRY: Record<
    InteractionKind,
    InteractionDefinition
> = {
    "click-explore": {
        type: "click-explore",
        label: "Click & Explore",
        description: "Siswa memilih objek untuk membuka penjelasan masing-masing.",
        defaultTitle: "Jelajahi Objek",
        defaultInstructions: "Pilih setiap objek untuk mengetahui perannya dalam proses CCUS.",
        defaults: {
            items: JSON.stringify(DEFAULT_EXPLORE_ITEMS),
        },
    },

    "image-hotspot": {
        type: "image-hotspot",
        label: "Image Hotspot",
        description: "Siswa memilih titik pada ilustrasi untuk melihat penjelasan.",
        defaultTitle: "Kenali Bagian Ilustrasi",
        defaultInstructions: "Pilih titik bernomor pada ilustrasi untuk mempelajari bagian tersebut.",
        defaults: {
            hotspots: JSON.stringify(DEFAULT_HOTSPOTS),
        },
    },

    "slider-simulation": {
        type: "slider-simulation",
        label: "Slider Simulation",
        description: "Siswa mengubah parameter dan mengamati perubahan visual serta keterangannya.",
        defaultTitle: "Simulasi Perubahan Parameter",
        defaultInstructions: "Geser pengatur untuk melihat bagaimana perubahan nilai memengaruhi simulasi.",
        defaults: {
            variableLabel: "Intensitas parameter",
            min: 0,
            max: 100,
            initial: 50,
            unit: "%",
            lowThreshold: 34,
            highThreshold: 67,
            lowLabel: "Rentang rendah",
            mediumLabel: "Rentang sedang",
            highLabel: "Rentang tinggi",
            lowFeedback: "Nilai berada pada rentang rendah.",
            mediumFeedback: "Nilai berada pada rentang sedang.",
            highFeedback: "Nilai berada pada rentang tinggi.",
        },
    },

    "drag-and-drop": {
        type: "drag-and-drop",
        label: "Drag and Drop",
        description: "Siswa memindahkan objek ke area tujuan dan menerima feedback.",
        defaultTitle: "Tempatkan Objek yang Tepat",
        defaultInstructions: "Seret objek yang sesuai ke area tujuan. Pada perangkat sentuh, kamu juga bisa mengetuk objek lalu memilih area tujuan.",
        defaults: {
            targetLabel: "Area Penangkapan CO₂",
            successFeedback: "Tepat! Objek sesuai berhasil ditempatkan.",
            items: JSON.stringify(DEFAULT_DRAG_ITEMS),
        },
    },

    "sequence-builder": {
        type: "sequence-builder",
        label: "Sequence Builder",
        description: "Siswa menyusun kembali tahapan sesuai urutan proses.",
        defaultTitle: "Susun Tahapan Proses",
        defaultInstructions: "Atur tahapan dari awal hingga akhir, lalu periksa urutannya.",
        defaults: {
            steps: JSON.stringify(DEFAULT_PROCESS_STEPS),
            successFeedback: "Urutannya benar. Kamu sudah menyusun seluruh tahapan dengan tepat.",
            retryFeedback: "Belum tepat. Periksa kembali hubungan antar-tahap.",
        },
    },

    "multiple-choice": {
        type: "multiple-choice",
        label: "Multiple Choice",
        description: "Siswa memilih satu jawaban dan langsung melihat feedback.",
        defaultTitle: "Pilih Jawaban yang Tepat",
        defaultInstructions: "Baca pertanyaan, kemudian pilih satu jawaban yang paling tepat.",
        defaults: {
            question: "Apa tujuan utama proses penangkapan CO₂?",
            options: JSON.stringify(DEFAULT_OPTIONS),
            successFeedback: "Benar. Kamu memahami tujuan proses penangkapan CO₂.",
            retryFeedback: "Belum tepat. Coba telaah kembali penjelasan materi.",
        },
    },

    "decision-path": {
        type: "decision-path",
        label: "Decision Path",
        description: "Siswa memilih tindakan dan melihat konsekuensi dari keputusan tersebut.",
        defaultTitle: "Tentukan Keputusan",
        defaultInstructions: "Baca situasinya, pilih tindakan, lalu amati konsekuensi yang muncul.",
        defaults: {
            scenario: "Sebuah fasilitas menghasilkan aliran emisi yang mengandung CO₂. Apa tindakan yang sesuai dengan tujuan CCS?",
            choices: JSON.stringify(DEFAULT_DECISIONS),
        },
    },

    "scenario-compare": {
        type: "scenario-compare",
        label: "Scenario & Compare",
        description: "Siswa membandingkan dua kondisi atau pendekatan berdasarkan informasi yang diberikan.",
        defaultTitle: "Bandingkan Dua Skenario",
        defaultInstructions: "Baca kedua skenario, lalu tampilkan perbandingannya.",
        defaults: {
            comparisonPrompt: "Apa perbedaan utama dari kedua skenario ini?",
            scenarioA: JSON.stringify({
                title: "Dengan CCS",
                description: "CO₂ dipisahkan dari aliran emisi dan ditangani melalui rangkaian penyimpanan yang sesuai.",
            } satisfies ScenarioDefinition),
            scenarioB: JSON.stringify({
                title: "Tanpa CCS",
                description: "CO₂ dari aliran emisi tidak melalui proses penangkapan dalam skenario ini.",
            } satisfies ScenarioDefinition),
            comparisonFeedback: "Bandingkan batas sistem, sumber emisi, dan tahapan yang benar-benar dilakukan. CCS bukan satu-satunya solusi pengurangan emisi.",
        },
    },

    "quiz-feedback": {
        type: "quiz-feedback",
        label: "Quiz and Feedback",
        description: "Siswa menjawab kuis, mengirim jawaban, lalu membaca penjelasan feedback.",
        defaultTitle: "Uji Pemahaman",
        defaultInstructions: "Pilih jawabanmu, lalu tekan Periksa Jawaban untuk melihat feedback.",
        defaults: {
            question: "Tahap apa yang dilakukan setelah CO₂ ditangkap jika akan disimpan di lokasi lain?",
            options: JSON.stringify([
                {
                    id: "transport",
                    label: "Transport",
                    correct: true,
                    feedback: "Tepat. CO₂ perlu dikondisikan dan diangkut menuju lokasi penyimpanan yang sesuai.",
                },
                {
                    id: "release",
                    label: "Dilepaskan kembali ke atmosfer",
                    correct: false,
                    feedback: "Pilihan ini tidak sesuai dengan tujuan penyimpanan CO₂.",
                },
                {
                    id: "combustion",
                    label: "Pembakaran ulang",
                    correct: false,
                    feedback: "Pembakaran ulang bukan tahapan umum setelah CO₂ ditangkap untuk disimpan.",
                },
            ] satisfies ChoiceOption[]),
            successFeedback: "Jawabanmu benar!",
            retryFeedback: "Jawaban belum tepat. Baca feedback, lalu coba lagi.",
        },
    },

    "process-animation": {
        type: "process-animation",
        label: "Interactive Process Animation",
        description: "Siswa menjalankan proses tahap demi tahap dan melihat perubahan visualnya.",
        defaultTitle: "Jalankan Proses CCUS",
        defaultInstructions: "Tekan Mulai, lalu lanjutkan setiap tahap untuk melihat perjalanan proses.",
        defaults: {
            steps: JSON.stringify(DEFAULT_PROCESS_STEPS),
            completionFeedback: "Kamu sudah mengikuti seluruh tahapan proses.",
        },
    },


    "co2-bubble-discover": {
        type: "co2-bubble-discover",
        label: "Click & Discover — Kenalan dengan CO₂",
        description:
            "Siswa mengeklik gelembung CO₂ di sekitar bumi untuk menemukan informasi.",
        defaultTitle: "Kenalan dengan CO₂",
        defaultInstructions:
            "Pilih setiap gelembung CO₂ untuk menemukan informasi tentang gas ini.",
        defaults: {
            items: JSON.stringify([
                {
                    id: "molecule",
                    label: "Apa itu CO₂?",
                    description:
                        "Satu molekul karbon dioksida (CO₂) tersusun dari satu atom karbon dan dua atom oksigen.",
                },
                {
                    id: "atmosphere",
                    label: "CO₂ di atmosfer",
                    description:
                        "CO₂ merupakan salah satu gas penyusun atmosfer. Jumlahnya jauh lebih kecil dibandingkan nitrogen dan oksigen.",
                },
                {
                    id: "sources",
                    label: "Dari mana CO₂ berasal?",
                    description:
                        "CO₂ dapat berasal dari proses alami dan aktivitas manusia, termasuk pembakaran bahan bakar fosil dan proses industri.",
                },
                {
                    id: "greenhouse",
                    label: "Peran CO₂",
                    description:
                        "CO₂ menyerap dan memancarkan kembali radiasi inframerah sehingga berkontribusi terhadap efek rumah kaca alami.",
                },
            ]),
        },
    },

    "greenhouse-effect-slider": {
        type: "greenhouse-effect-slider",
        label: "Interactive Slider — Efek Rumah Kaca",
        description:
            "Siswa mengatur tingkat emisi dan mengamati perubahan ilustrasi atmosfer serta aliran panas.",
        defaultTitle: "Mengapa Emisi Perlu Dikurangi?",
        defaultInstructions:
            "Geser pengatur dari emisi lebih rendah menuju emisi lebih tinggi. Amati perubahan atmosfer dan pergerakan panas.",
        defaults: {
            lowLabel: "Emisi lebih rendah",
            mediumLabel: "Emisi sedang",
            highLabel: "Emisi lebih tinggi",
            completionFeedback:
                "Ketika konsentrasi gas rumah kaca meningkat, efek rumah kaca dapat menguat dan menyebabkan pemanasan global.",
        },
    },

    "ccs-process-diagram": {
        type: "ccs-process-diagram",
        label: "CCS Process Diagram — Capture, Transport, Storage",
        description:
            "Siswa mengeklik tiga tahap utama CCS untuk mempelajari setiap proses.",
        defaultTitle: "Apa Itu CCS?",
        defaultInstructions:
            "Pilih tahapan Capture, Transport, dan Storage untuk memahami perjalanan CO₂.",
        defaults: {
            steps: JSON.stringify([
                {
                    id: "capture",
                    title: "Capture",
                    description:
                        "CO₂ dipisahkan dari aliran emisi fasilitas industri atau sumber emisi lainnya sebelum dilepaskan ke atmosfer.",
                },
                {
                    id: "transport",
                    title: "Transport",
                    description:
                        "CO₂ yang telah dikondisikan diangkut menuju lokasi penyimpanan menggunakan sarana yang sesuai, seperti jaringan pipa atau kapal khusus.",
                },
                {
                    id: "storage",
                    title: "Storage",
                    description:
                        "CO₂ diinjeksikan ke formasi geologi bawah permukaan yang telah dinilai layak dan dipantau untuk membantu memastikan penyimpanannya tetap aman.",
                },
            ]),
            completionFeedback:
                "Capture, Transport, dan Storage merupakan tiga proses utama dalam CCS.",
        },
    },

    /* =====================================================
    MATERI 02 — CARBON CAPTURE
    ===================================================== */

    "m2-emission-source": {
        type: "m2-emission-source",
        label: "Clickable Emission Sources — Sumber Emisi",
        description:
            "Eksplorasi sumber emisi melalui pin informasi pada ilustrasi industri.",
        defaultTitle: "Jelajahi Sumber Emisi",
        defaultInstructions:
            "Tekan setiap penanda informasi untuk mengenali sumber CO₂.",
        defaults: {
            sources: JSON.stringify(DEFAULT_M2_EMISSION_SOURCES),
            completionFeedback:
                "Setiap sumber emisi memiliki karakteristik berbeda. Karena itu, proses capture perlu memahami sumber CO₂ terlebih dahulu.",
        },
    },

    "m2-co2-capture": {
        type: "m2-co2-capture",
        label: "CO₂ Capture Drag — Pemisahan CO₂",
        description:
            "Memisahkan gelembung CO₂ dari campuran gas melalui drag and drop.",
        defaultTitle: "Pisahkan CO₂",
        defaultInstructions:
            "Seret gelembung merah bertanda CO₂ ke area penangkap. Gelembung biru dan hijau tidak boleh masuk.",
        defaults: {
            gasLabels: JSON.stringify(DEFAULT_M2_GAS_LABELS),
            targetLabel: "CO₂ CAPTURE",

            successFeedback:
                "Tepat! Gelembung CO₂ berhasil dipisahkan dari campuran gas.",

            wrongGasFeedback:
                "Gelembung ini bukan CO₂. Jangan masukkan ke area penangkap.",

            missedTargetFeedback:
                "CO₂ belum masuk ke area penangkap. Coba lagi.",

            returnFeedback:
                "Hanya gelembung CO₂ yang boleh masuk ke area penangkap.",

            completionFeedback:
                "Capture membantu memisahkan CO₂ dari aliran gas sebelum dilepaskan ke atmosfer.",
        },
    },

    "m2-co2-conditioning": {
        type: "m2-co2-conditioning",
        label: "Process Ordering — Persiapan CO₂",
        description:
            "Menyusun kartu pemurnian, pengeringan, dan kompresi.",
        defaultTitle: "Susun Persiapan CO₂",
        defaultInstructions:
            "Geser kartu untuk menyusun tahapan persiapan CO₂.",
        defaults: {
            steps: JSON.stringify(DEFAULT_M2_CONDITIONING_STEPS),

            successFeedback:
                "Benar! CO₂ dimurnikan, dikeringkan, lalu dikompresi sesuai kebutuhan proses.",

            retryFeedback:
                "Belum tepat. Periksa kembali tahap awal pemisahan pengotor.",

            completionFeedback:
                "CO₂ perlu dipersiapkan agar memenuhi kondisi yang sesuai untuk pengangkutan.",
        },
    },

    "m2-capture-matching": {
        type: "m2-capture-matching",
        label: "Capture Technology Matching — Teknologi Capture",
        description:
            "Mencocokkan kartu teknologi dengan karakteristik sumber emisi.",
        defaultTitle: "Cocokkan Teknologi Capture",
        defaultInstructions:
            "Seret kartu teknologi menuju pin sumber emisi yang sesuai.",
        defaults: {
            technologies: JSON.stringify(DEFAULT_M2_TECHNOLOGIES),
            profiles: JSON.stringify(DEFAULT_M2_SOURCE_PROFILES),

            successFeedback:
                "Teknologi berhasil dicocokkan dengan karakteristik sumber emisi.",

            retryFeedback:
                "Teknologi belum sesuai. Perhatikan karakteristik sumber emisi.",

            selectedFeedback:
                "Pilih pin sumber emisi yang sesuai untuk teknologi ini.",

            completionFeedback:
                "Teknologi capture perlu disesuaikan dengan kondisi dan karakteristik sumber emisi.",
        },
    },

    /* =====================================================
    MATERI 03 — CARBON UTILIZATION
    ===================================================== */

    "m3-co2-feedstock": {
        type: "m3-co2-feedstock",
        label: "Product Exploration — CO₂ Feedstock",
        description:
            "Eksplorasi jalur pemanfaatan CO₂ melalui pin informasi.",
        defaultTitle: "Jelajahi Pemanfaatan CO₂",
        defaultInstructions:
            "Tekan penanda pada setiap jalur untuk melihat contoh pemanfaatan CO₂.",
        defaults: {
            points: JSON.stringify(DEFAULT_M3_FEEDSTOCK_POINTS),

            completionFeedback:
                "CO₂ dapat dimanfaatkan sebagai bahan baku dalam proses industri tertentu.",
        },
    },

    "m3-carbon-fate": {
        type: "m3-carbon-fate",
        label: "Carbon Fate — Perjalanan Karbon",
        description:
            "Mempelajari perjalanan karbon setelah CO₂ digunakan dalam produk.",
        defaultTitle: "Ke Mana Karbon Pergi?",
        defaultInstructions:
            "Pilih penanda pada setiap produk untuk mempelajari perjalanan karbon setelah digunakan.",
        defaults: {
            points: JSON.stringify(DEFAULT_M3_CARBON_FATE_POINTS),

            completionFeedback:
                "Pemanfaatan CO₂ perlu dinilai dari proses dan nasib karbon setelah produk digunakan.",
        },
    },

    "m3-mineralization": {
        type: "m3-mineralization",
        label: "Mineralization Stages — Proses Mineralisasi",
        description:
            "Eksplorasi tahapan mineralisasi CO₂ melalui pin informasi.",
        defaultTitle: "Jelajahi Mineralisasi",
        defaultInstructions:
            "Pilih penanda pada setiap tahapan untuk mempelajari proses mineralisasi.",
        defaults: {
            points: JSON.stringify(DEFAULT_M3_MINERALIZATION_POINTS),

            completionFeedback:
                "Mineralisasi dapat mengubah CO₂ menjadi bentuk karbonat yang lebih stabil.",
        },
    },

    "m3-utilization-impact": {
        type: "m3-utilization-impact",
        label: "Scenario Comparison — Dampak Pemanfaatan",
        description:
            "Membandingkan dua skenario pemanfaatan CO₂.",
        defaultTitle: "Bandingkan Dampak Pemanfaatan",
        defaultInstructions:
            "Pilih salah satu kartu skenario untuk melihat informasi dan dampaknya.",
        defaults: {
            selectionInstruction:
                "Pilih salah satu kartu skenario yang melayang.",

            returnInstruction:
                "Tekan tombol × untuk kembali ke pilihan skenario.",

            completionFeedback:
                "Pemanfaatan CO₂ harus dinilai dari manfaat dan dampak emisinya secara keseluruhan.",
        },
    },
};


/* =========================================================
   REGISTRY HELPERS
========================================================= */

export function getInteractionDefinition(
    type: InteractionKind
): InteractionDefinition
{
    return INTERACTION_REGISTRY[type];
}


export function getInteractionDefaults(
    type: InteractionKind
): InteractionSettings
{
    return {
        ...INTERACTION_REGISTRY[type].defaults,
    };
}


export function parseJsonSetting<T>(
    settings: InteractionSettings | undefined,
    key: string,
    fallback: T[]
): T[]
{
    const raw = settings?.[key];

    if (typeof raw !== "string")
    {
        return fallback;
    }

    try
    {
        const parsed: unknown = JSON.parse(raw);

        return Array.isArray(parsed)
            ? parsed as T[]
            : fallback;
    }
    catch
    {
        return fallback;
    }
}


export function parseJsonObjectSetting<T>(
    settings: InteractionSettings | undefined,
    key: string,
    fallback: T
): T
{
    const raw = settings?.[key];

    if (typeof raw !== "string")
    {
        return fallback;
    }

    try
    {
        const parsed: unknown = JSON.parse(raw);

        return parsed
            && typeof parsed === "object"
            && !Array.isArray(parsed)
                ? parsed as T
                : fallback;
    }
    catch
    {
        return fallback;
    }
}


export function getStringSetting(
    settings: InteractionSettings | undefined,
    key: string,
    fallback: string
): string
{
    const value = settings?.[key];

    return typeof value === "string"
        ? value
        : fallback;
}


export function getNumberSetting(
    settings: InteractionSettings | undefined,
    key: string,
    fallback: number
): number
{
    const value = settings?.[key];

    const parsed = typeof value === "number"
        ? value
        : Number(value);

    return Number.isFinite(parsed)
        ? parsed
        : fallback;
}


export function getInteractionListDefaults<T>(
    type: InteractionKind,
    key: string
): T[]
{
    return parseJsonSetting<T>(
        INTERACTION_REGISTRY[type].defaults,
        key,
        []
    );
}
