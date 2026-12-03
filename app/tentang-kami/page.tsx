import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Tentang Kami — CCS Edu",
  description: "Kenali para dosen pembimbing dan tim CCS Edu.",
};

const team = [
  { name: "Muhammad Nur Ahadi", image: "/Dosen/MuhammadNurAhadi.png" },
  { name: "Farah Mulyasari", image: "/Dosen/FarahMulyasari.png" },
  { name: "Ita Musfirowati Hanika", image: "/Dosen/ItaMusfirowatiHanika.png" },
  { name: "Harya Dwi Nugraha", image: "/Dosen/HaryaDwiNugraha.png" },
  { name: "Ariana Yunita", image: "/Dosen/ArianaYunita.png" },
];

export default function AboutPage() {
  return (
    <main className="about-page" id="tentang-kami">
      <section className="about-hero">
        <div className="container about-hero-inner">
          <div className="about-copy">
            <span className="about-kicker">CCS EDU</span>
            <h1>Tentang Kami</h1>
            <h2>Mengenal CCS Edu</h2>
            <p>
              Platform edukasi yang mengenalkan teknologi Carbon Capture and
              Storage (CCS) kepada masyarakat secara sederhana, interaktif, dan
              menyenangkan.
            </p>
          </div>
          <div className="about-art">
            <Image
              src="/images/ccus_edu_asset_library/industrial_nature_education/industrial_nature_education_01.png"
              alt="Ilustrasi fasilitas CCS yang ramah lingkungan"
              width={520}
              height={331}
            />
          </div>
        </div>
      </section>

      <section className="about-team-section" aria-labelledby="about-team-title">
        <div className="container">
          <div className="about-team-heading">
            <span className="about-kicker">DI BALIK CCS EDU</span>
            <h2 id="about-team-title">Tim CCS</h2>
          </div>
          <div className="about-team-grid">
            {team.map((member) => (
              <article className="about-team-member" key={member.name}>
                <div className="about-team-photo">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 600px) 44vw, (max-width: 900px) 28vw, 220px"
                  />
                </div>
                <h3>{member.name}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
