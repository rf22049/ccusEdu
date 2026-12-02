
export type ArticleSection =
{
    heading: string;
    paragraphs: string[];
    points?: string[];
};

export type Article =
{
    id: number;
    title: string;
    excerpt: string;
    category: string;
    date: string;
    image: string;
    featured?: boolean;
    sections: ArticleSection[];
};

export const articles: Article[] = [
    {
        id: 1,
        title: "Mengenal Teknologi Penangkapan Karbon untuk Sektor Industri",
        excerpt: "Bagaimana teknologi Carbon Capture membantu mengurangi emisi karbon dari berbagai aktivitas industri.",
        category: "Teknologi",
        date: "2026-12-02",
        image: "/assets/homepage-carbon-journey/02_capture/carbon_capture_unit.png",
        featured: true,
        sections: [
            {
                heading: "Apa Itu Penangkapan Karbon?",
                paragraphs: [
                    "Penangkapan karbon atau Carbon Capture merupakan proses untuk menangkap karbon dioksida (CO₂) dari sumber emisi sebelum gas tersebut dilepaskan ke atmosfer.",
                    "Teknologi ini dapat diterapkan pada fasilitas industri yang menghasilkan emisi dalam jumlah besar, serta menjadi salah satu bagian dari pendekatan Carbon Capture, Utilization, and Storage (CCUS)."
                ]
            },
            {
                heading: "Bagaimana Prosesnya Berlangsung?",
                paragraphs: [
                    "Secara umum, proses penangkapan karbon dimulai dengan memisahkan CO₂ dari aliran gas yang dihasilkan oleh suatu fasilitas. Karbon yang telah dipisahkan kemudian dipersiapkan untuk proses berikutnya.",
                    "Setelah ditangkap, CO₂ dapat dikirim untuk dimanfaatkan atau disalurkan menuju lokasi penyimpanan yang sesuai."
                ],
                points: [
                    "Penangkapan CO₂ dari sumber emisi.",
                    "Pemisahan dan pengolahan karbon yang telah ditangkap.",
                    "Transportasi menuju lokasi pemanfaatan atau penyimpanan."
                ]
            },
            {
                heading: "Mengapa Teknologi Ini Penting bagi Industri?",
                paragraphs: [
                    "Beberapa sektor industri memiliki proses produksi yang menghasilkan emisi karbon dan tidak selalu mudah dikurangi hanya dengan perubahan sumber energi.",
                    "Dalam kondisi tersebut, teknologi penangkapan karbon dapat menjadi salah satu pendekatan pendukung untuk mengurangi emisi, bersama peningkatan efisiensi energi dan penggunaan teknologi rendah karbon."
                ]
            },
            {
                heading: "Hal yang Perlu Diperhatikan",
                paragraphs: [
                    "Penerapan teknologi penangkapan karbon membutuhkan perencanaan yang matang. Kebutuhan energi, biaya operasional, infrastruktur transportasi, serta ketersediaan lokasi penyimpanan perlu diperhitungkan.",
                    "Dengan evaluasi yang tepat, teknologi ini dapat menjadi bagian dari strategi pengurangan emisi yang lebih menyeluruh."
                ]
            }
        ]
    },
    {
        id: 2,
        title: "Penyimpanan Karbon sebagai Bagian dari Solusi Iklim",
        excerpt: "Memahami bagaimana karbon disimpan jauh di bawah permukaan bumi untuk mendukung pengurangan emisi.",
        category: "Lingkungan",
        date: "2026-11-28",
        image: "/assets/homepage-carbon-journey/04_storage/underground_co2_injection.png",
        sections: [
            {
                heading: "Apa yang Dimaksud dengan Penyimpanan Karbon?",
                paragraphs: [
                    "Penyimpanan karbon atau Carbon Storage merupakan proses menempatkan CO₂ yang telah ditangkap ke dalam formasi geologi bawah permukaan yang dinilai sesuai.",
                    "Pendekatan ini bertujuan menjaga karbon tetap tersimpan dan tidak kembali dilepaskan ke atmosfer."
                ]
            },
            {
                heading: "Bagaimana Karbon Disimpan?",
                paragraphs: [
                    "Salah satu pendekatan yang digunakan adalah menginjeksikan CO₂ ke dalam lapisan batuan bawah permukaan yang memiliki karakteristik tertentu.",
                    "Pemilihan lokasi penyimpanan memerlukan kajian geologi, kondisi lapisan batuan, serta keberadaan lapisan penutup yang dapat membantu membatasi pergerakan CO₂."
                ]
            },
            {
                heading: "Mengapa Pemantauan Dibutuhkan?",
                paragraphs: [
                    "Penyimpanan karbon tidak berhenti setelah proses injeksi selesai. Pemantauan diperlukan untuk mengevaluasi kondisi lokasi penyimpanan dan memastikan kegiatan berlangsung sesuai rancangan.",
                    "Kajian geologi, pengukuran, serta pengawasan operasional menjadi bagian penting dalam pengelolaan lokasi penyimpanan."
                ]
            }
        ]
    },
    {
        id: 3,
        title: "Mengenal Sistem Transportasi Karbon",
        excerpt: "Perjalanan karbon yang telah ditangkap melalui jaringan pipa dan kapal khusus menuju lokasi penyimpanan.",
        category: "Teknologi",
        date: "2026-11-25",
        image: "/assets/homepage-carbon-journey/03_transport/co2_transport_ship.png",
        sections: [
            {
                heading: "Mengapa Karbon Perlu Diangkut?",
                paragraphs: [
                    "Lokasi penangkapan CO₂ tidak selalu berdekatan dengan lokasi pemanfaatan atau penyimpanan. Karena itu, transportasi menjadi salah satu bagian penting dalam rantai proses CCUS.",
                    "Sistem transportasi menghubungkan fasilitas penangkapan dengan lokasi tujuan melalui infrastruktur yang dirancang sesuai kebutuhan."
                ]
            },
            {
                heading: "Pilihan Moda Transportasi",
                paragraphs: [
                    "CO₂ dapat diangkut menggunakan beberapa moda transportasi. Pemilihannya bergantung pada jarak, volume, kondisi geografis, serta kebutuhan operasional."
                ],
                points: [
                    "Jaringan pipa untuk menyalurkan CO₂ secara terencana.",
                    "Kapal khusus untuk pengangkutan melalui jalur laut.",
                    "Moda lain dapat dipertimbangkan sesuai skala dan kebutuhan proyek."
                ]
            },
            {
                heading: "Infrastruktur dan Keselamatan",
                paragraphs: [
                    "Sistem transportasi membutuhkan rancangan teknis, pemantauan, prosedur keselamatan, serta koordinasi antar fasilitas.",
                    "Perencanaan yang baik membantu memastikan CO₂ dapat dipindahkan dari satu tahap ke tahap berikutnya secara terkendali."
                ]
            }
        ]
    },
    {
        id: 4,
        title: "Pemanfaatan CO₂ untuk Menghasilkan Produk Bernilai",
        excerpt: "Mengenal berbagai peluang pemanfaatan karbon dalam proses industri dan pengembangan teknologi.",
        category: "Pemanfaatan",
        date: "2026-11-20",
        image: "/assets/homepage-carbon-journey/02_capture/carbon_capture_unit.png",
        sections: [
            {
                heading: "Dari Emisi Menjadi Sumber Daya",
                paragraphs: [
                    "Dalam pendekatan Carbon Utilization, CO₂ yang telah ditangkap dapat digunakan sebagai bahan masukan untuk berbagai proses dan produk.",
                    "Pemanfaatan karbon membuka peluang pengembangan proses industri yang lebih efisien dalam penggunaan sumber daya."
                ]
            },
            {
                heading: "Contoh Pemanfaatan CO₂",
                paragraphs: [
                    "Penggunaan CO₂ dapat ditemukan pada berbagai bidang, mulai dari proses industri hingga pengembangan material."
                ],
                points: [
                    "Bahan baku untuk proses produksi tertentu.",
                    "Pengembangan material dan produk berbasis karbon.",
                    "Pemanfaatan dalam proses industri yang sesuai dengan karakteristik CO₂."
                ]
            },
            {
                heading: "Menilai Manfaat Pemanfaatan Karbon",
                paragraphs: [
                    "Tidak semua pemanfaatan CO₂ secara otomatis menghasilkan pengurangan emisi bersih. Penilaian perlu mempertimbangkan sumber karbon, kebutuhan energi, proses produksi, dan umur produk yang dihasilkan.",
                    "Karena itu, evaluasi menyeluruh diperlukan untuk mengetahui manfaat lingkungan dari setiap metode pemanfaatan."
                ]
            }
        ]
    },
    {
        id: 5,
        title: "Perkembangan Proyek CCS di Berbagai Negara",
        excerpt: "Menjelajahi penerapan teknologi penangkapan dan penyimpanan karbon di berbagai belahan dunia.",
        category: "Masa Depan",
        date: "2026-11-15",
        image: "/assets/homepage-carbon-journey/05_environment/Map.png",
        sections: [
            {
                heading: "CCS dalam Perkembangan Global",
                paragraphs: [
                    "Carbon Capture and Storage (CCS) menjadi salah satu pendekatan yang dikembangkan dalam strategi pengurangan emisi di berbagai negara.",
                    "Pengembangan proyek CCS melibatkan kerja sama antara pemerintah, industri, lembaga penelitian, dan penyedia teknologi."
                ]
            },
            {
                heading: "Apa yang Membuat Setiap Proyek Berbeda?",
                paragraphs: [
                    "Setiap proyek memiliki karakteristik yang berbeda, tergantung pada sumber emisi, kondisi geologi, infrastruktur, kebijakan, dan kebutuhan industri setempat."
                ],
                points: [
                    "Ketersediaan lokasi penyimpanan yang sesuai.",
                    "Kesiapan infrastruktur penangkapan dan transportasi.",
                    "Kebijakan, regulasi, dan dukungan investasi.",
                    "Pengelolaan risiko serta pemantauan jangka panjang."
                ]
            },
            {
                heading: "Peluang Pengembangan di Masa Depan",
                paragraphs: [
                    "Pengembangan teknologi, peningkatan kapasitas sumber daya manusia, dan kolaborasi lintas sektor dapat mendukung penerapan CCS secara lebih luas.",
                    "Setiap proyek tetap membutuhkan evaluasi teknis, ekonomi, dan lingkungan sesuai kondisi wilayahnya."
                ]
            }
        ]
    },
    {
        id: 6,
        title: "Mengapa Pengurangan Emisi Karbon Penting?",
        excerpt: "Mengenal hubungan emisi karbon, perubahan iklim, dan pentingnya pengembangan teknologi rendah karbon.",
        category: "Lingkungan",
        date: "2026-11-10",
        image: "/assets/homepage-carbon-journey/04_storage/underground_co2_injection.png",
        sections: [
            {
                heading: "Mengenal Emisi Karbon",
                paragraphs: [
                    "Aktivitas manusia seperti penggunaan bahan bakar fosil, kegiatan industri, dan perubahan penggunaan lahan dapat menghasilkan emisi gas rumah kaca.",
                    "Karbon dioksida (CO₂) merupakan salah satu gas rumah kaca yang berkontribusi terhadap perubahan iklim."
                ]
            },
            {
                heading: "Mengapa Emisi Perlu Dikurangi?",
                paragraphs: [
                    "Peningkatan konsentrasi gas rumah kaca memengaruhi keseimbangan energi bumi dan berkontribusi terhadap pemanasan global.",
                    "Pengurangan emisi menjadi bagian penting dalam upaya membatasi dampak perubahan iklim."
                ]
            },
            {
                heading: "Berbagai Pendekatan Pengurangan Emisi",
                paragraphs: [
                    "Pengurangan emisi membutuhkan kombinasi berbagai pendekatan, bukan hanya satu teknologi. Efisiensi energi, energi rendah karbon, perubahan proses industri, dan teknologi CCUS dapat berperan sesuai kebutuhan."
                ],
                points: [
                    "Menggunakan energi secara lebih efisien.",
                    "Mengembangkan sumber energi rendah karbon.",
                    "Meningkatkan efisiensi proses industri.",
                    "Mengevaluasi penerapan teknologi penangkapan karbon."
                ]
            }
        ]
    }
];

export const articleCategories = [
    "Semua Kategori",
    "Teknologi",
    "Lingkungan",
    "Pemanfaatan",
    "Masa Depan"
];

export function formatArticleDate(date: string)
{
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date(`${date}T00:00:00`));
}
