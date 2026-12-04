// Core Game Engine for Misi Karbon: CCS Commander

(function () {
  const TARGET_CO2 = 1000; // kiloton (kt)
  const MAX_BUDGET_RP = 10.0; // Rp 10,0 Miliar

  const defaultState = () => ({
    started: false,
    round: 0, // 0..9
    act: 1,
    budget: 75, // %
    totalSpentPct: 25,
    co2: 120, // kt
    trust: 75, // %
    pressure: 35, // %
    flowRate: 3, // 1..5
    paused: false,
    sound: true,
    gameOver: false,
    failReason: null,
    abortEffects: null,
    techFlags: {
      microgrid: false,
      ship: false,
      mmv: false,
    },
    selectedTechs: [],
    usedActionsThisRound: {},
  });

  let state = defaultState();
  let activeScenarios = [];
  let activeStory = null;
  let previousStoryId = null;

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createNewCampaign() {
    const candidates = CAMPAIGN_STORIES.filter((story) => story.id !== previousStoryId);
    const pool = candidates.length ? candidates : CAMPAIGN_STORIES;
    activeStory = pool[Math.floor(Math.random() * pool.length)];
    previousStoryId = activeStory.id;

    // Keep the three-act learning arc, but draw a fresh set of three events per act.
    activeScenarios = [1, 2, 3].flatMap((act) =>
      shuffle(SCENARIOS.filter((scenario) => scenario.act === act)).slice(0, 3)
    );
  }

  // DOM References
  const el = (id) => document.getElementById(id);

  // Subtle Web Audio feedback
  let audioCtx = null;
  function playTone(freq, duration = 0.09, type = 'sine') {
    if (!state.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio errors on restricted browsers
    }
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function formatRp(pct) {
    const milyar = ((pct / 100) * MAX_BUDGET_RP).toFixed(1).replace('.', ',');
    return `Rp ${milyar} M • ${Math.round(pct)}%`;
  }

  function setMascot(mood, title, body) {
    el('mascot-avatar').innerHTML = renderMascotSVG(mood);
    if (title) el('speech-title').textContent = title;
    if (body) el('speech-body').innerHTML = body;
  }

  function pulseCard(cardId, isGood) {
    const card = el(cardId);
    if (!card) return;
    card.classList.remove('pulse-good', 'pulse-danger');
    void card.offsetWidth; // trigger reflow
    card.classList.add(isGood ? 'pulse-good' : 'pulse-danger');
    setTimeout(() => card.classList.remove('pulse-good', 'pulse-danger'), 700);
  }

  function showDelta(id, val, suffix = '', cardId = null, invertGood = false) {
    const node = el(id);
    if (!val) {
      node.textContent = '';
      node.className = 'meter-delta';
      return;
    }
    const sign = val > 0 ? '+' : '';
    const isGood = invertGood ? val < 0 : val > 0;
    node.textContent = `${sign}${val}${suffix}`;
    node.className = `meter-delta ${isGood ? 'pos' : 'neg'}`;
    if (cardId) pulseCard(cardId, isGood);
    setTimeout(() => {
      node.textContent = '';
    }, 2400);
  }

  function updateHUD() {
    // Budget
    el('val-budget').textContent = formatRp(state.budget);
    const barBudget = el('bar-budget');
    barBudget.style.width = `${clamp(state.budget, 0, 100)}%`;
    barBudget.classList.toggle('bar-low', state.budget <= 20);

    // CO2
    const co2Pct = clamp((state.co2 / TARGET_CO2) * 100, 0, 100);
    el('val-co2').textContent = `${state.co2.toLocaleString('id-ID')} / 1.000 kt`;
    const barCo2 = el('bar-co2');
    barCo2.style.width = `${co2Pct}%`;
    barCo2.classList.toggle('bar-low', co2Pct <= 10);

    // Trust
    el('val-trust').textContent = `${Math.round(state.trust)}%`;
    const barTrust = el('bar-trust');
    barTrust.style.width = `${clamp(state.trust, 0, 100)}%`;
    barTrust.classList.toggle('bar-low', state.trust <= 20);

    // HUD Caprock Pressure Bar
    const barPressure = el('bar-pressure');
    barPressure.style.width = `${clamp(state.pressure, 0, 100)}%`;
    barPressure.classList.remove('bar-warn', 'bar-low');
    if (state.pressure >= 75) {
      barPressure.classList.add('bar-low');
      el('val-hud-pressure').textContent = `${Math.round(state.pressure)}% (Kritis)`;
    } else if (state.pressure >= 55) {
      barPressure.classList.add('bar-warn');
      el('val-hud-pressure').textContent = `${Math.round(state.pressure)}% (Waspada)`;
    } else {
      el('val-hud-pressure').textContent = `${Math.round(state.pressure)}% (Normal)`;
    }

    // Random campaign briefing
    if (activeStory) {
      const storyTitle = el('story-title');
      const storyBrief = el('story-brief');
      const storyEmblem = el('story-emblem');
      if (storyTitle) storyTitle.textContent = activeStory.title;
      if (storyBrief) storyBrief.textContent = activeStory.briefing;
      if (storyEmblem) {
        storyEmblem.src = activeStory.art;
        storyEmblem.alt = `Lencana ${activeStory.title}`;
      }
    }

    // Campaign Stepper
    const currentAct = state.round === 0 ? 1 : activeScenarios[Math.min(state.round - 1, activeScenarios.length - 1)].act;
    state.act = currentAct;
    el('turn-badge').textContent = `Babak ${state.round}/${activeScenarios.length}`;
    [1, 2, 3].forEach((n) => {
      const pill = el(`step-act-${n}`);
      pill.classList.remove('active', 'done');
      if (n < currentAct || (state.round === activeScenarios.length && state.gameOver && !state.failReason)) {
        pill.classList.add('done');
      } else if (n === currentAct) {
        pill.classList.add('active');
      }
    });

    const actNames = {
      1: 'Act I: Penangkapan (Capture)',
      2: 'Act II: Transportasi (Transport)',
      3: 'Act III: Penyimpanan Geologi (Storage)',
    };
    el('act-badge').textContent = actNames[currentAct];

    // Flow Rate & Pressure
    const flowLabels = { 1: 'Sangat Pelan', 2: 'Pelan', 3: 'Sedang', 4: 'Tinggi', 5: 'Maksimal' };
    el('flow-level-label').textContent = `${flowLabels[state.flowRate]} (${state.flowRate}/5)`;
    el('flow-badge').textContent = `Aliran: ${state.flowRate * 25} kt/babak`;

    const pEl = el('val-pressure');
    pEl.className = '';
    if (state.pressure >= 75) {
      pEl.textContent = `Kritis (${Math.round(state.pressure)}%)`;
      pEl.classList.add('status-crit');
      el('alert-banner').classList.remove('hidden');
      el('alert-text').textContent = 'Bahaya: Tekanan Caprock tinggi! Gunakan + Pantau Tekanan.';
    } else if (state.pressure >= 55) {
      pEl.textContent = `Waspada (${Math.round(state.pressure)}%)`;
      pEl.classList.add('status-warn');
      el('alert-banner').classList.add('hidden');
    } else {
      pEl.textContent = `Normal (${Math.round(state.pressure)}%)`;
      pEl.classList.add('status-ok');
      el('alert-banner').classList.add('hidden');
    }

    el('val-tech-summary').textContent = state.selectedTechs.length
      ? state.selectedTechs[state.selectedTechs.length - 1]
      : 'Belum Dipilih';
    el('val-target-pct').textContent = `${Math.round(co2Pct)}%`;

    // CTA Button Label
    el('cta-label').textContent =
      state.round === 0
        ? 'MULAI SIMULASI'
        : state.round >= activeScenarios.length
        ? 'LIHAT LAPORAN AKHIR'
        : 'LANJUT SIMULASI';

    // Quick Action Buttons
    el('act-pipeline').disabled = state.paused || state.gameOver || !!state.usedActionsThisRound.pipeline;
    el('act-inspect').disabled = state.paused || state.gameOver || !!state.usedActionsThisRound.inspect;
    el('act-pressure').disabled =
      state.paused || state.gameOver || (!!state.usedActionsThisRound.pressure && state.pressure < 60);
    const abortButton = el('btn-abort');
    const abortModalButton = el('btn-abort-modal');
    if (abortButton) abortButton.disabled = !state.started || state.gameOver;
    if (abortModalButton) abortModalButton.disabled = !state.started || state.gameOver;

    // Re-render Cross Section Scene
    el('scene-container').innerHTML = renderCrossSectionScene(state);
  }

  function checkFailureOrVictory() {
    if (state.budget <= 0) {
      state.budget = 0;
      triggerEndGame('budget');
      return true;
    }
    if (state.trust <= 0) {
      state.trust = 0;
      triggerEndGame('trust');
      return true;
    }
    if (state.co2 <= 0) {
      state.co2 = 0;
      triggerEndGame('co2');
      return true;
    }
    if (state.pressure >= 95) {
      triggerEndGame('caprock');
      return true;
    }
    return false;
  }

  function abortMission() {
    if (!state.started || state.gameOver) return;

    // Cancellation is intentionally more costly the later the project is abandoned.
    const budgetPenalty = Math.min(24, 10 + state.round * 2);
    const trustPenalty = Math.min(24, 12 + state.round * 2);
    const pressurePenalty = 5;
    const confirmed = window.confirm(
      `Batalkan misi sekarang?\n\nKonsekuensi penutupan proyek:\n• Anggaran: -${budgetPenalty} poin\n• Kepercayaan publik: -${trustPenalty} poin\n• Tekanan reservoir: +${pressurePenalty} poin\n\nInfrastruktur harus diamankan dan mitra proyek akan kehilangan kepercayaan.`
    );
    if (!confirmed) return;

    const before = { budget: state.budget, trust: state.trust, pressure: state.pressure };
    state.budget = clamp(state.budget - budgetPenalty, 0, 100);
    state.totalSpentPct += budgetPenalty;
    state.trust = clamp(state.trust - trustPenalty, 0, 100);
    state.pressure = clamp(state.pressure + pressurePenalty, 10, 100);
    state.abortEffects = {
      budget: Math.round(state.budget - before.budget),
      trust: Math.round(state.trust - before.trust),
      pressure: Math.round(state.pressure - before.pressure),
    };
    updateHUD();
    playTone(170, 0.28, 'sawtooth');
    triggerEndGame('aborted');
  }

  function formatOptionImpacts(eff) {
    const flowBonusCo2 = Math.round((state.flowRate - 3) * 15);
    const flowPressure = (state.flowRate - 3) * 3;
    const items = [
      { label: 'Anggaran', val: eff.budget, unit: '%', invert: false },
      { label: 'CO₂', val: eff.co2 + flowBonusCo2, unit: ' kt', invert: false },
      { label: 'Publik', val: eff.trust, unit: '%', invert: false },
      { label: 'Caprock', val: (eff.pressure || 0) + flowPressure, unit: '%', invert: true },
    ];
    return items
      .map(({ label, val, unit, invert }) => {
        const sign = val > 0 ? '+' : '';
        let cls = 'neu';
        if (val !== 0) {
          const isGood = invert ? val < 0 : val > 0;
          cls = isGood ? 'pos' : 'neg';
        }
        return `<span class="opt-tag ${cls}">${label} ${sign}${val}${unit}</span>`;
      })
      .join('');
  }

  function openNextScenario() {
    if (state.paused) {
      setMascot('thinking', 'Simulasi Masih Dijeda', 'Tekan tombol <b>▶</b> di kanan atas untuk melanjutkan.');
      return;
    }
    if (state.gameOver) {
      el('report-modal').classList.remove('hidden');
      return;
    }
    if (state.round >= activeScenarios.length) {
      triggerEndGame(null);
      return;
    }

    const sc = activeScenarios[state.round];
    state.started = true;
    state.round += 1;
    state.usedActionsThisRound = {};

    // Populate Decision Modal
    el('dm-mascot').innerHTML = renderMascotSVG('thinking');
    el('dm-badge').textContent = sc.actLabel;
    el('dm-round').textContent = `Skenario ${state.round} / ${activeScenarios.length}`;
    el('dm-title').textContent = sc.title;
    el('dm-subtitle').textContent = sc.subtitle;
    el('dm-illustration').innerHTML = renderScenarioIllustration(sc.kind);
    el('dm-question').textContent = sc.question;

    el('opt-a-title').textContent = sc.optionA.title;
    el('opt-a-sub').textContent = sc.optionA.sub;
    el('opt-a-impacts').innerHTML = formatOptionImpacts(sc.optionA.effects);

    el('opt-b-title').textContent = sc.optionB.title;
    el('opt-b-sub').textContent = sc.optionB.sub;
    el('opt-b-impacts').innerHTML = formatOptionImpacts(sc.optionB.effects);

    el('opt-a-btn').onclick = () => applyDecision(sc, sc.optionA);
    el('opt-b-btn').onclick = () => applyDecision(sc, sc.optionB);

    el('decision-modal').classList.remove('hidden');
    playTone(520, 0.08);
    updateHUD();
  }

  function applyDecision(sc, opt) {
    el('decision-modal').classList.add('hidden');
    const eff = opt.effects;

    const flowBonusCo2 = Math.round((state.flowRate - 3) * 15);
    const flowPressure = (state.flowRate - 3) * 3;

    const dBudget = eff.budget;
    const dCo2 = eff.co2 + flowBonusCo2;
    const dTrust = eff.trust;
    const dPressure = (eff.pressure || 0) + flowPressure;

    state.budget = clamp(state.budget + dBudget, 0, 100);
    if (dBudget < 0) state.totalSpentPct += Math.abs(dBudget);
    state.co2 = Math.max(0, state.co2 + dCo2);
    state.trust = clamp(state.trust + dTrust, 0, 100);
    state.pressure = clamp(state.pressure + dPressure, 10, 100);

    if (opt.flag) state.techFlags[opt.flag] = true;
    if (opt.techTag) state.selectedTechs.push(opt.techTag);

    showDelta('delta-budget', dBudget, '%', 'meter-budget-card', false);
    showDelta('delta-co2', dCo2, ' kt', 'meter-co2-card', false);
    showDelta('delta-trust', dTrust, '%', 'meter-trust-card', false);
    showDelta('delta-pressure', dPressure, '%', 'meter-pressure-card', true);

    if (dBudget < 0 && state.budget <= 20) playTone(220, 0.16, 'sawtooth');
    else playTone(660, 0.12, 'triangle');

    updateHUD();

    if (checkFailureOrVictory()) return;

    // Show Outcome Modal
    el('out-badge').textContent = `HASIL KEPUTUSAN • BABAK ${state.round}`;
    el('out-title').textContent = opt.title;
    el('out-explain').textContent = opt.explain;

    const impacts = el('out-impacts');
    impacts.innerHTML = '';
    const addPill = (label, val, unit, invertGood = false) => {
      const isGood = invertGood ? val < 0 : val > 0;
      const cls = val === 0 ? 'impact-neu' : isGood ? 'impact-pos' : 'impact-neg';
      const sign = val > 0 ? '+' : '';
      const span = document.createElement('span');
      span.className = `impact-pill ${cls}`;
      span.textContent = `${label}: ${sign}${val}${unit}`;
      impacts.appendChild(span);
    };
    addPill('Anggaran', dBudget, '%');
    addPill('CO₂ Tersimpan', dCo2, ' kt');
    addPill('Kepercayaan', dTrust, '%');
    addPill('Tekanan Caprock', dPressure, '%', true);

    setMascot(
      state.pressure >= 70 ? 'alert' : 'happy',
      state.pressure >= 70 ? 'Perhatikan Tekanan!' : 'Keputusan Tercatat!',
      state.pressure >= 70
        ? 'Tekanan reservoir meningkat. Pertimbangkan aksi <b>+ Pantau Tekanan</b> sebelum babak berikutnya.'
        : opt.explain
    );

    el('outcome-modal').classList.remove('hidden');
  }

  function triggerEndGame(failReason) {
    state.gameOver = true;
    state.failReason = failReason;
    el('btn-abort').disabled = true;
    el('btn-abort-modal').disabled = true;
    el('decision-modal').classList.add('hidden');
    el('outcome-modal').classList.add('hidden');

    const badge = el('rep-status-badge');
    const title = el('rep-title');
    const sub = el('rep-subtitle');
    const medal = el('rep-medal');
    const rankName = el('rep-rank-name');
    const curText = el('rep-curriculum-text');
    const links = el('rep-links');
    links.innerHTML = '';

    if (failReason) {
      badge.textContent = failReason === 'aborted' ? 'MISI DIBATALKAN' : 'PROYEK TERHENTI';
      badge.classList.add('failed');
      medal.textContent = failReason === 'aborted' ? '🛟' : '⚠️';
      rankName.textContent = failReason === 'aborted' ? 'Komandan Evakuasi' : 'Magang CCS';
      playTone(180, 0.3, 'sawtooth');
      setMascot('alert', 'Misi Terhenti!', 'Mari pelajari materi terkait dan coba strategi baru!');

      const failMap = {
        aborted: {
          t: 'Misi Dibatalkan atas Keputusan Komandan',
          s: `Proyek dihentikan sebelum target tercapai. Penutupan memotong anggaran ${Math.abs(state.abortEffects?.budget || 0)} poin dan kepercayaan publik ${Math.abs(state.abortEffects?.trust || 0)} poin; tekanan reservoir berubah ${state.abortEffects?.pressure >= 0 ? '+' : ''}${state.abortEffects?.pressure || 0} poin.`,
          c: 'Penghentian yang bertanggung jawab tetap memerlukan rencana penutupan sumur, pengamanan fasilitas, pemantauan reservoir, dan komunikasi terbuka kepada masyarakat.',
          tab: 'storage',
        },
        budget: {
          t: 'Anggaran Proyek Habis (0%)',
          s: 'Dana operasional dan infrastruktur habis sebelum target tercapai.',
          c: 'Pelajari keseimbangan biaya investasi vs efisiensi jangka panjang di Bab 2: Transportasi & Bab 3: Penyimpanan.',
          tab: 'transport',
        },
        trust: {
          t: 'Kepercayaan Publik Runtuh (0%)',
          s: 'Protes masyarakat dan pencabutan izin menghentikan operasi hub CCS.',
          c: 'Transparansi AMDAL dan audit keselamatan adalah kunci keberhasilan proyek CCS. Baca kembali Bab 3: Penyimpanan.',
          tab: 'storage',
        },
        co2: {
          t: 'Volume CO₂ Tersimpan Gagal (0 kt)',
          s: 'Tidak ada karbon yang berhasil diamankan secara permanen.',
          c: 'Tinjau kembali cara kerja unit Penangkapan Karbon di Bab 1.',
          tab: 'capture',
        },
        caprock: {
          t: 'Kebocoran Caprock (Tekanan >95%)!',
          s: 'Tekanan injeksi berlebih memicu retakan mikro pada lapisan penudung bawah laut.',
          c: 'Pelajari manajemen tekanan reservoir & audit seismik 3D di Bab 3: Penyimpanan Geologi.',
          tab: 'storage',
        },
      };

      const info = failMap[failReason];
      title.textContent = info.t;
      sub.textContent = `${activeStory ? `${activeStory.title} • ` : ''}${info.s}`;
      curText.textContent = info.c;

      const btn = document.createElement('button');
      btn.className = 'rep-link-chip';
      btn.textContent = '📘 Buka Materi & Modul Terkait';
      btn.onclick = () => {
        el('report-modal').classList.add('hidden');
        openInfoModal(info.tab);
      };
      links.appendChild(btn);
    } else {
      badge.textContent = 'MISI SELESAI • SUKSES';
      badge.classList.remove('failed');
      playTone(784, 0.15);
      setTimeout(() => playTone(988, 0.22), 140);
      setMascot('celebrate', 'Luar Biasa, Komandan!', 'Anda berhasil memimpin proyek CCS Nusantara menuju target Net-Zero!');

      const score = state.co2 + state.trust * 4 + state.budget * 3;
      if (score >= 1350 && state.co2 >= 800) {
        medal.textContent = '🏆';
        rankName.textContent = 'Arsitek Net-Zero';
      } else if (score >= 950) {
        medal.textContent = '🎖️';
        rankName.textContent = 'Insinyur Reservoir';
      } else {
        medal.textContent = '📘';
        rankName.textContent = 'Magang CCS';
      }

      title.textContent = 'Rapor Akhir Proyek CCS';
      sub.textContent = `${activeStory ? `${activeStory.title} • ` : ''}Seluruh 3 tahap penangkapan, transportasi, dan penyimpanan permanen telah diselesaikan.`;
      curText.textContent =
        'Lanjutkan dengan Uji Pemahaman untuk menguji penguasaan konsep CCS Anda atau eksplorasi ulang simulasi aliran karbon.';

      ['capture', 'transport', 'storage'].forEach((tab, idx) => {
        const b = document.createElement('button');
        b.className = 'rep-link-chip';
        b.textContent = `Bab ${idx + 1}: ${tab.charAt(0).toUpperCase() + tab.slice(1)}`;
        b.onclick = () => {
          el('report-modal').classList.add('hidden');
          openInfoModal(tab);
        };
        links.appendChild(b);
      });
    }

    // Metrics
    el('rep-co2').textContent = `${state.co2.toLocaleString('id-ID')} kt`;
    const spentRp = (state.totalSpentPct / 100) * MAX_BUDGET_RP * 1_000_000_000;
    const costPerTon = state.co2 > 0 ? Math.round(spentRp / (state.co2 * 1000)) : 0;
    el('rep-cost-ton').textContent = costPerTon ? `Rp ${costPerTon.toLocaleString('id-ID')} / ton` : '—';
    el('rep-trust').textContent = `${Math.round(state.trust)}%`;

    el('report-modal').classList.remove('hidden');
  }

  // ================= ZONE INSPECTOR =================
  function openZonePopover(zone) {
    const info = ZONE_INFO[zone];
    if (!info) return;
    el('zp-title').textContent = info.title;
    el('zp-desc').textContent = info.desc;

    const stats = el('zp-stats');
    stats.innerHTML = '';
    if (zone === 'capture') {
      stats.innerHTML = `<span class="zp-chip">Laju: ${state.flowRate * 25} kt/babak</span><span class="zp-chip">Microgrid: ${state.techFlags.microgrid ? 'Aktif' : 'Belum'}</span>`;
    } else if (zone === 'transport') {
      stats.innerHTML = `<span class="zp-chip">Kapal CO₂: ${state.techFlags.ship ? 'Aktif' : 'Standby'}</span><span class="zp-chip">Pipa: Superkritikal</span>`;
    } else {
      stats.innerHTML = `<span class="zp-chip">Tekanan: ${Math.round(state.pressure)}%</span><span class="zp-chip">MMV: ${state.techFlags.mmv ? 'Aktif (DAS 4D)' : 'Standar'}</span>`;
    }

    el('zp-learn-btn').onclick = () => {
      el('zone-popover').classList.add('hidden');
      openInfoModal(info.tab);
    };
    el('zone-popover').classList.remove('hidden');
    playTone(580, 0.06);
  }

  // ================= GUIDE & MATERI MODAL =================
  function openInfoModal(tab = 'guide') {
    el('info-modal').classList.remove('hidden');
    switchInfoTab(tab);
  }

  function switchInfoTab(tab) {
    document.querySelectorAll('#info-tabs .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    el('info-content').innerHTML = CURRICULUM[tab] || CURRICULUM.guide;
  }

  // ================= QUIZ MODAL =================
  let quizIndex = 0;
  let quizScore = 0;

  function openQuizModal() {
    quizIndex = 0;
    quizScore = 0;
    el('quiz-modal').classList.remove('hidden');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const body = el('quiz-body');
    if (quizIndex >= QUIZ_QUESTIONS.length) {
      body.innerHTML = `
        <div class="report-rank-box">
          <div class="rank-medal">${quizScore >= 4 ? '🎓' : '📘'}</div>
          <div>
            <span class="rank-label">HASIL UJI PEMAHAMAN</span>
            <h3>Skor Anda: ${quizScore} / ${QUIZ_QUESTIONS.length}</h3>
          </div>
        </div>
        <p style="margin-bottom:14px;color:#334155;font-size:13.5px;">
          ${quizScore >= 4 ? 'Hebat! Pemahaman Anda tentang teknologi penangkapan, transportasi, dan penyimpanan geologi CO₂ sangat kuat.' : 'Terus berlatih! Baca kembali Materi & Modul untuk memperdalam konsep CCS.'}
        </p>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button class="btn-navy" id="quiz-retry-btn">Ulangi Kuis</button>
          <button class="btn-lime" id="quiz-done-btn">Kembali ke Simulasi</button>
        </div>
      `;
      el('quiz-retry-btn').onclick = openQuizModal;
      el('quiz-done-btn').onclick = () => el('quiz-modal').classList.add('hidden');
      return;
    }

    const item = QUIZ_QUESTIONS[quizIndex];
    body.innerHTML = `
      <p style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:6px;">Pertanyaan ${quizIndex + 1} dari ${QUIZ_QUESTIONS.length}</p>
      <p class="quiz-question">${item.q}</p>
      <div class="quiz-options" id="quiz-opts"></div>
      <div id="quiz-feedback" style="font-size:13px;color:#334155;margin-bottom:12px;"></div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="btn-navy hidden" id="quiz-next-btn">Pertanyaan Berikutnya →</button>
      </div>
    `;

    const optsWrap = el('quiz-opts');
    item.options.forEach((optText, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = optText;
      btn.onclick = () => {
        const allBtns = optsWrap.querySelectorAll('.quiz-opt');
        allBtns.forEach((b) => (b.disabled = true));
        if (i === item.answer) {
          btn.classList.add('correct');
          quizScore += 1;
          playTone(720, 0.1);
        } else {
          btn.classList.add('wrong');
          allBtns[item.answer].classList.add('correct');
          playTone(240, 0.14, 'sawtooth');
        }
        el('quiz-feedback').innerHTML = `<b>Penjelasan:</b> ${item.explain}`;
        el('quiz-next-btn').classList.remove('hidden');
      };
      optsWrap.appendChild(btn);
    });

    el('quiz-next-btn').onclick = () => {
      quizIndex += 1;
      renderQuizQuestion();
    };
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    el('btn-next-event').onclick = openNextScenario;
    el('out-continue-btn').onclick = () => {
      el('outcome-modal').classList.add('hidden');
      if (state.round >= activeScenarios.length) {
        triggerEndGame(null);
      } else {
        openNextScenario();
      }
    };

    el('btn-reset').onclick = resetGame;
    el('btn-abort').onclick = abortMission;
    el('btn-abort-modal').onclick = abortMission;
    el('rep-replay-btn').onclick = () => {
      el('report-modal').classList.add('hidden');
      resetGame();
    };
    el('rep-quiz-btn').onclick = () => {
      el('report-modal').classList.add('hidden');
      openQuizModal();
    };

    el('btn-pause').onclick = () => {
      state.paused = !state.paused;
      el('pause-icon').textContent = state.paused ? '▶' : '⏸';
      setMascot(
        state.paused ? 'thinking' : 'happy',
        state.paused ? 'Simulasi Dijeda' : 'Simulasi Dilanjutkan',
        state.paused ? 'Ambil waktu sejenak untuk memeriksa materi atau zona peta.' : 'Mari lanjutkan operasi CCS Nusantara!'
      );
      updateHUD();
    };

    el('btn-sound').onclick = () => {
      state.sound = !state.sound;
      el('sound-icon').textContent = state.sound ? '🔊' : '🔇';
    };

    // Flow Rate Slider
    el('flow-slider').oninput = (e) => {
      state.flowRate = Number(e.target.value);
      updateHUD();
    };
    el('flow-minus').onclick = () => {
      state.flowRate = clamp(state.flowRate - 1, 1, 5);
      el('flow-slider').value = state.flowRate;
      updateHUD();
    };
    el('flow-plus').onclick = () => {
      state.flowRate = clamp(state.flowRate + 1, 1, 5);
      el('flow-slider').value = state.flowRate;
      updateHUD();
    };

    // Quick Tactical Actions
    el('act-pipeline').onclick = () => {
      state.usedActionsThisRound.pipeline = true;
      state.budget = clamp(state.budget - 5, 0, 100);
      state.totalSpentPct += 5;
      state.co2 += 45;
      showDelta('delta-budget', -5, '%', 'meter-budget-card', false);
      showDelta('delta-co2', 45, ' kt', 'meter-co2-card', false);
      setMascot('happy', 'Integritas Pipa Diperkuat!', 'Kapasitas alir bertambah +45 kt CO₂ dengan risiko kebocoran minimal.');
      playTone(620, 0.08);
      updateHUD();
      checkFailureOrVictory();
    };

    el('act-inspect').onclick = () => {
      state.usedActionsThisRound.inspect = true;
      state.budget = clamp(state.budget - 5, 0, 100);
      state.totalSpentPct += 5;
      state.trust = clamp(state.trust + 9, 0, 100);
      showDelta('delta-budget', -5, '%', 'meter-budget-card', false);
      showDelta('delta-trust', 9, '%', 'meter-trust-card', false);
      setMascot('happy', 'Audit Keselamatan Publik', 'Laporan transparansi meningkatkan Kepercayaan Publik sebesar +9%!');
      playTone(640, 0.08);
      updateHUD();
      checkFailureOrVictory();
    };

    el('act-pressure').onclick = () => {
      state.usedActionsThisRound.pressure = true;
      state.budget = clamp(state.budget - 4, 0, 100);
      state.totalSpentPct += 4;
      const oldP = state.pressure;
      state.pressure = clamp(state.pressure - 25, 10, 100);
      const dP = Math.round(state.pressure - oldP);
      showDelta('delta-budget', -4, '%', 'meter-budget-card', false);
      showDelta('delta-pressure', dP, '%', 'meter-pressure-card', true);
      setMascot('happy', 'Tekanan Caprock Stabil', 'Katup pelepas & sensor seismik menurunkan tekanan reservoir secara aman.');
      playTone(580, 0.08);
      updateHUD();
      checkFailureOrVictory();
    };

    // Hotspots
    document.querySelectorAll('.hotspot').forEach((btn) => {
      btn.onclick = () => openZonePopover(btn.dataset.zone);
    });
    el('zp-close').onclick = () => el('zone-popover').classList.add('hidden');

    // Info & Quiz modals
    el('btn-guide').onclick = () => openTutorial(0);
    el('btn-materi').onclick = () => openInfoModal('capture');
    el('btn-quiz').onclick = openQuizModal;
    el('info-close').onclick = () => el('info-modal').classList.add('hidden');
    el('quiz-close').onclick = () => el('quiz-modal').classList.add('hidden');

    document.querySelectorAll('#info-tabs .tab-btn').forEach((b) => {
      b.onclick = () => switchInfoTab(b.dataset.tab);
    });

    // Tutorial Controls
    el('tut-skip-btn').onclick = closeTutorial;
    el('tut-backdrop').onclick = closeTutorial;
    el('tut-prev-btn').onclick = () => {
      if (tutStep > 0) renderTutorialStep(tutStep - 1);
    };
    el('tut-next-btn').onclick = () => {
      if (tutStep < TUTORIAL_STEPS.length - 1) renderTutorialStep(tutStep + 1);
      else closeTutorial();
    };

    // Keyboard shortcuts for smoother UX
    document.addEventListener('keydown', (e) => {
      if (!el('tutorial-overlay').classList.contains('hidden')) {
        if (e.key === 'Escape') closeTutorial();
        else if (e.key === 'ArrowRight' || e.key === 'Enter') {
          e.preventDefault();
          el('tut-next-btn').click();
        } else if (e.key === 'ArrowLeft' && tutStep > 0) {
          e.preventDefault();
          el('tut-prev-btn').click();
        }
        return;
      }

      if (e.key === 'Escape') {
        el('zone-popover').classList.add('hidden');
        el('info-modal').classList.add('hidden');
        el('quiz-modal').classList.add('hidden');
        return;
      }

      if (!el('decision-modal').classList.contains('hidden')) {
        if (e.key === '1') el('opt-a-btn').click();
        else if (e.key === '2') el('opt-b-btn').click();
        return;
      }

      if (!el('outcome-modal').classList.contains('hidden')) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el('out-continue-btn').click();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (!el('tutorial-overlay').classList.contains('hidden')) {
        positionTutorialSpotlight(tutStep);
      }
    });
  }

  // ================= FIXED SPOTLIGHT TUTORIAL =================
  const TUTORIAL_STEPS = [
    {
      title: '1. Pantau 4 Pilar Utama Proyek',
      desc: 'Di bagian atas layar terdapat <b>Anggaran</b>, <b>CO₂ Tersimpan</b>, <b>Kepercayaan Publik</b>, dan <b>Tekanan Caprock</b>. Jika Anggaran, CO₂, atau Kepercayaan menyentuh 0%—atau Caprock mencapai 95%—proyek terhenti.',
      selector: '.hud-meters',
      mood: 'happy',
      place: 'bottom',
    },
    {
      title: '2. Inspeksi Zona & Aliran Karbon',
      desc: 'Klik titik hijau berkedip (<b>1. Capture</b>, <b>2. Transport</b>, <b>3. Storage</b>) di peta penampang untuk memantau status teknis dan membuka materi pembelajaran tiap tahap CCS.',
      selector: '.viewport-frame',
      mood: 'thinking',
      place: 'left',
    },
    {
      title: '3. Atur Laju Aliran & Aksi Taktis',
      desc: 'Gunakan slider <b>Laju Aliran CO₂</b> untuk mengatur kecepatan tangkapan karbon, serta tombol <b>+ Bangun Pipa</b>, <b>+ Inspeksi</b>, dan <b>+ Pantau Tekanan</b> sebelum babak berikutnya.',
      selector: '.bottom-bar',
      mood: 'happy',
      place: 'top',
    },
    {
      title: '4. Hadapi Kartu Keputusan CCS!',
      desc: 'Tekan tombol hijau <b>MULAI SIMULASI ▶</b> untuk memulai 9 babak keputusan lintas 3 tahap CCS (Capture, Transport, Storage). Setiap opsi menampilkan pratinjau dampaknya secara langsung!',
      selector: '#btn-next-event',
      mood: 'celebrate',
      place: 'top-right',
    },
  ];
  let tutStep = 0;

  function isTutorialOpen() {
    return !el('tutorial-overlay').classList.contains('hidden');
  }

  function positionTutorialSpotlight(step) {
    const item = TUTORIAL_STEPS[step];
    const ring = el('tut-ring');
    const card = el('tut-card');
    const target = item.selector ? document.querySelector(item.selector) : null;

    if (!target) {
      ring.classList.add('hidden');
      card.style.top = '50%';
      card.style.left = '50%';
      card.style.transform = 'translate(-50%, -50%)';
      return;
    }

    const r = target.getBoundingClientRect();
    const pad = 6;
    ring.classList.remove('hidden');
    ring.style.top = `${Math.max(4, r.top - pad)}px`;
    ring.style.left = `${Math.max(4, r.left - pad)}px`;
    ring.style.width = `${Math.min(window.innerWidth - 8, r.width + pad * 2)}px`;
    ring.style.height = `${Math.min(window.innerHeight - 8, r.height + pad * 2)}px`;

    // Smart card placement that never covers the spotlighted target
    card.style.transform = 'none';
    const cardW = Math.min(480, window.innerWidth - 32);
    card.style.width = `${cardW}px`;
    const cardH = card.offsetHeight || 240;
    const gap = 16;

    let top = (window.innerHeight - cardH) / 2;
    let left = (window.innerWidth - cardW) / 2;

    if (window.innerWidth <= 860) {
      // Mobile / tablet: place above or below target cleanly
      if (r.top > cardH + gap + 16) {
        top = r.top - cardH - gap;
      } else {
        top = Math.min(window.innerHeight - cardH - 16, r.bottom + gap);
      }
      left = (window.innerWidth - cardW) / 2;
    } else if (item.place === 'bottom') {
      top = r.bottom + gap;
      left = clamp(r.left + r.width / 2 - cardW / 2, 16, window.innerWidth - cardW - 16);
    } else if (item.place === 'left') {
      top = clamp(r.top + r.height / 2 - cardH / 2, 86, window.innerHeight - cardH - 16);
      left = Math.max(16, r.left - cardW - gap);
    } else if (item.place === 'top-right') {
      top = Math.max(86, r.top - cardH - gap);
      left = clamp(r.right - cardW, 16, window.innerWidth - cardW - 16);
    } else {
      top = Math.max(86, r.top - cardH - gap);
      left = clamp(r.left + r.width / 2 - cardW / 2, 16, window.innerWidth - cardW - 16);
    }

    card.style.top = `${clamp(top, 12, window.innerHeight - cardH - 12)}px`;
    card.style.left = `${clamp(left, 12, window.innerWidth - cardW - 12)}px`;
  }

  function openTutorial(step = 0) {
    el('zone-popover').classList.add('hidden');
    el('tutorial-overlay').classList.remove('hidden');
    renderTutorialStep(step);
  }

  function closeTutorial() {
    el('tutorial-overlay').classList.add('hidden');
    el('tut-ring').classList.add('hidden');
    try {
      localStorage.setItem('misi_karbon_ccs_tut_seen', '1');
    } catch (_) {}
  }

  function renderTutorialStep(step) {
    tutStep = step;
    const item = TUTORIAL_STEPS[step];

    el('tut-step-badge').textContent = `TUTORIAL • LANGKAH ${step + 1} / ${TUTORIAL_STEPS.length}`;
    el('tut-title').textContent = item.title;
    el('tut-desc').innerHTML = item.desc;
    el('tut-mascot').innerHTML = renderMascotSVG(item.mood);

    el('tut-prev-btn').classList.toggle('hidden', step === 0);
    el('tut-next-btn').textContent = step === TUTORIAL_STEPS.length - 1 ? 'Mulai Bermain! ▶' : 'Lanjut →';

    const dots = el('tut-dots');
    dots.innerHTML = '';
    TUTORIAL_STEPS.forEach((_, idx) => {
      const d = document.createElement('span');
      d.className = `tut-dot ${idx === step ? 'active' : ''}`;
      dots.appendChild(d);
    });

    requestAnimationFrame(() => positionTutorialSpotlight(step));
    if (isTutorialOpen()) playTone(540, 0.06);
  }

  function resetGame() {
    state = defaultState();
    createNewCampaign();
    state.budget = activeStory.start.budget;
    state.co2 = activeStory.start.co2;
    state.trust = activeStory.start.trust;
    state.pressure = activeStory.start.pressure;

    el('flow-slider').value = state.flowRate;
    el('pause-icon').textContent = '⏸';
    el('zone-popover').classList.add('hidden');
    ['decision-modal', 'outcome-modal', 'report-modal'].forEach((id) => el(id).classList.add('hidden'));
    el('rep-replay-btn').textContent = 'Simulasi Baru • Acak ↻';
    setMascot(
      'happy',
      `Briefing Baru: ${activeStory.title}`,
      `${activeStory.briefing} Setiap simulasi memilih 3 peristiwa acak untuk tiap tahap CCS.`
    );
    updateHUD();
  }

  // Initialize
  bindEvents();
  resetGame();
  try {
    if (!localStorage.getItem('misi_karbon_ccs_tut_seen')) {
      openTutorial(0);
    }
  } catch (_) {
    openTutorial(0);
  }
})();
