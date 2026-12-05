// Custom Asset Renderer for Misi Karbon: CCS Commander
// Uses the user's custom artwork in ./Assets/

function renderMascotSVG(mood = 'happy') {
  const mascotMap = {
    happy: 'Assets/Character/Gemini_Generated_Image_wml1cwwml1cwwml1.png',
    thinking: 'Assets/Character/Gemini_Generated_Image_wml1cwwml1cwwml1.png',
    alert: 'Assets/Character/Gemini_Generated_Image_wml1cwwml1cwwml1 (1).png',
    celebrate: 'Assets/Character/Gemini_Generated_Image_wml1cwwml1cwwml1 (2).png',
  };
  const src = mascotMap[mood] || mascotMap.happy;
  return `<img src="${src}" alt="Maskot Ilmuwan CCS" class="mascot-img mascot-${mood}" />`;
}

function renderCrossSectionScene(state) {
  const pressureColor =
    state.pressure >= 75 ? '#EF4444' : state.pressure >= 55 ? '#F59E0B' : '#38BDF8';
  const flowSpeed = Math.max(1.2, 4.2 - state.flowRate * 0.55).toFixed(2);
  const showShip = state.techFlags.ship || state.act >= 2;
  const showMMV = state.techFlags.mmv;

  return `
  <div class="custom-scene">
    <!-- Sky & Clouds -->
    <div class="scene-sky">
      <img src="Assets/05_environment/cloud_large.png" alt="" class="scene-cloud cloud-a" />
      <img src="Assets/05_environment/cloud_small.png" alt="" class="scene-cloud cloud-b" />
      <img src="Assets/05_environment/green_hills.png" alt="" class="scene-hills" />
    </div>

    <!-- Ocean & Subsea Strata -->
    <div class="scene-ocean">
      <img src="Assets/05_environment/ocean_wave.png" alt="" class="scene-wave wave-1" />
      <img src="Assets/05_environment/ocean_wave.png" alt="" class="scene-wave wave-2" />
    </div>

    <div class="scene-particle-field" aria-hidden="true">
      <img src="Assets/Generated/co2-particle.svg" alt="" class="scene-particle particle-one" />
      <img src="Assets/Generated/co2-particle.svg" alt="" class="scene-particle particle-two" />
      <img src="Assets/Generated/co2-particle.svg" alt="" class="scene-particle particle-three" />
    </div>

    <!-- Land & Underground Geological Layers -->
    <div class="scene-ground">
      <img src="Assets/05_environment/greenery_strip.png" alt="" class="scene-greenery" />
    </div>

    <!-- Animated Subsea Pipeline, Injection Well & Saline Aquifer (SVG) -->
    <svg class="scene-pipeline-svg" viewBox="0 0 900 470" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Geological Strata & Caprock Band -->
      <path d="M0 325 Q220 315 450 335 T900 328 L900 375 L0 375 Z" fill="#78350F" opacity="0.55"/>
      <path d="M0 370 Q260 360 520 380 T900 372 L900 412 L0 412 Z" fill="#475569" opacity="0.88"/>
      <rect x="0" y="410" width="900" height="60" fill="#334155" opacity="0.92"/>

      <!-- Deep Saline Aquifer Reservoir under Offshore Platform -->
      <path d="M585 405 Q725 368 860 405 Q880 436 845 456 Q720 468 602 454 Q572 435 585 405 Z"
            fill="#0284C7" stroke="#BAE6FD" stroke-width="3"/>
      <ellipse cx="725" cy="426" rx="115" ry="26" fill="${pressureColor}" opacity="${state.pressure >= 75 ? '0.55' : '0.28'}">
        <animate attributeName="opacity" values="0.22;0.50;0.22" dur="2.2s" repeatCount="indefinite"/>
      </ellipse>
      <text x="725" y="432" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">RESERVOIR CO₂</text>

      <!-- Subsea Pipeline: Capture right flange -> Seabed -> Offshore Platform -->
      <path d="M275 232 L322 232 Q342 232 352 258 L382 325 Q394 345 422 345 L672 345 Q694 345 700 322 L706 238"
            fill="none" stroke="#0B3B60" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M275 232 L322 232 Q342 232 352 258 L382 325 Q394 345 422 345 L672 345 Q694 345 700 322 L706 238"
            fill="none" stroke="#BAE6FD" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M275 232 L322 232 Q342 232 352 258 L382 325 Q394 345 422 345 L672 345 Q694 345 700 322 L706 238"
            fill="none" stroke="#A3E635" stroke-width="3.5" stroke-dasharray="14 22" stroke-linecap="round">
        <animate attributeName="stroke-dashoffset" from="72" to="0" dur="${flowSpeed}s" repeatCount="indefinite"/>
      </path>

      <!-- Offshore Injection Well Pipe going straight down into Reservoir -->
      <rect x="720" y="232" width="11" height="176" fill="#0B3B60"/>
      <rect x="723" y="232" width="5" height="176" fill="#38BDF8"/>
      <line x1="725.5" y1="240" x2="725.5" y2="404" stroke="#A3E635" stroke-width="3" stroke-dasharray="8 12">
        <animate attributeName="stroke-dashoffset" from="40" to="0" dur="${flowSpeed}s" repeatCount="indefinite"/>
      </line>

      ${
        showMMV
          ? `<!-- MMV Fiber-Optic Monitoring Well -->
             <line x1="650" y1="242" x2="650" y2="395" stroke="#A3E635" stroke-width="2.5" stroke-dasharray="5 5"/>
             <circle cx="650" cy="395" r="5" fill="#A3E635"/>`
          : ''
      }
    </svg>

    <!-- 1. CAPTURE UNIT + CO2 EMISSION CLOUD + SOLAR MICROGRID -->
    <div class="scene-actor actor-capture">
      <img src="Assets/06_emissions/cloud_co2.png" alt="Emisi CO2" class="scene-co2-cloud" />
      <img src="Assets/02_capture/carbon_capture_unit.png" alt="Unit Penangkapan Karbon" class="actor-img" />
    </div>
    ${
      state.techFlags.microgrid
        ? `<div class="scene-actor actor-microgrid">
             <img src="Assets/02_capture/solar_microgrid.png" alt="Microgrid Surya" class="actor-img" />
           </div>`
        : ''
    }

    <!-- 2. TRANSPORT SHIP -->
    ${
      showShip
        ? `<div class="scene-actor actor-ship">
             <img src="Assets/03_transport/co2_transport_ship.png" alt="Kapal Tanker CO2" class="actor-img" />
           </div>`
        : ''
    }

    <!-- 3. OFFSHORE PLATFORM -->
    <div class="scene-actor actor-platform">
      <img src="Assets/04_storage/offshore_platform.png" alt="Anjungan Injeksi CO2 Lepas Pantai" class="actor-img" />
      ${showMMV ? `<img src="Assets/Generated/mmv-drone.svg" alt="" class="scene-mmv-drone" /><span class="scene-tech-pill">📡 MMV 4D Aktif</span>` : ''}
    </div>
  </div>`;
}

function renderScenarioIllustration(kind) {
  if (kind === 'transport') {
    return `
      <div class="dm-art-wrap dm-art-ocean">
        <img src="Assets/03_transport/co2_transport_ship.png" alt="Kapal Transportasi CO2" class="dm-art-img" />
      </div>`;
  }
  if (kind === 'storage') {
    return `
      <div class="dm-art-wrap dm-art-earth">
        <img src="Assets/04_storage/underground_co2_injection.png" alt="Injeksi Geologi Bawah Tanah" class="dm-art-img" />
      </div>`;
  }
  if (kind === 'storage_mmv') {
    return `
      <div class="dm-art-wrap dm-art-ocean">
        <img src="Assets/04_storage/offshore_platform.png" alt="Pemantauan MMV Lepas Pantai" class="dm-art-img" />
      </div>`;
  }
  return `
    <div class="dm-art-wrap dm-art-full">
      <img src="Assets/05_environment/Carbon_Lab.png" alt="Unit Penangkapan Karbon" class="dm-art-cover" />
    </div>`;
}

// Shared with game.js through classic script globals.
Object.assign(window, {
    renderMascotSVG,
    renderCrossSectionScene,
    renderScenarioIllustration,
});
