
(() => {
  'use strict';

  const scenes = [...document.querySelectorAll('.scene')];
  const progressBar = document.getElementById('progressBar');
  const progressLabel = document.getElementById('progressLabel');
  const floatingLayer = document.getElementById('floatingLayer');
  const toast = document.getElementById('toast');
  let currentScene = 0;
  let toastTimer;
  const birthdayVideoFrame = document.getElementById('birthdayVideoFrame');
  const videoPlaceholder = document.getElementById('videoPlaceholder');

  let musicWasOnBeforeVideoScene = false;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function showScene(index) {
    if (index < 0 || index >= scenes.length) return;

    const previousScene = currentScene;
    currentScene = index;

    scenes.forEach((scene, i) => {
      const active = i === index;
      scene.hidden = !active;
      scene.classList.toggle('active', active);
      if (active) scene.setAttribute('aria-hidden', 'false');
      else scene.setAttribute('aria-hidden', 'true');
    });

    progressBar.style.width = `${((index + 1) / scenes.length) * 100}%`;
    progressLabel.textContent = `${String(index + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (index === 1) resetBalloons();

    // Masuk ke scene video: hentikan backsound dan muat iframe.
    if (previousScene !== 7 && index === 7) {
      musicWasOnBeforeVideoScene = musicOn;

      if (musicOn) stopBackgroundMusic();

      if (birthdayVideoFrame) {
        const embedUrl = birthdayVideoFrame.dataset.embedUrl;
        birthdayVideoFrame.src = embedUrl || 'about:blank';
      }

      if (videoPlaceholder) videoPlaceholder.style.display = 'none';
    }

    // Keluar dari scene video.
    if (previousScene === 7 && index !== 7) {
      if (birthdayVideoFrame) birthdayVideoFrame.src = 'about:blank';

      if (musicWasOnBeforeVideoScene) startBackgroundMusic();

      musicWasOnBeforeVideoScene = false;
    }
  }

  document.querySelectorAll('[data-next]').forEach(button => {
    if (button.closest('[data-scene="0"]')) return;
    button.addEventListener('click', () => showScene(currentScene + 1));
  });

  // Floating hearts and sparkles.
  const floatSymbols = ['♥', '♡', '❤', '❥', 'ღ', '✧'];

  function addFloatingSymbol() {
    const item = document.createElement('span');
    item.className = 'float-heart' + (Math.random() > .48 ? ' heart-big' : '');
    item.textContent = floatSymbols[Math.floor(Math.random() * floatSymbols.length)];
    item.style.left = `${Math.random() * 100}%`;
    item.style.fontSize = `${24 + Math.random() * 54}px`;
    item.style.animationDuration = `${15 + Math.random() * 13}s`;
    item.style.opacity = `${.22 + Math.random() * .34}`;

    if (floatingLayer) floatingLayer.appendChild(item);

    setTimeout(() => item.remove(), 21000);
  }

  for (let i = 0; i < 28; i++) {
    setTimeout(addFloatingSymbol, i * 170);
  }

  setInterval(addFloatingSymbol, 650);

  function burstConfetti(amount = 46) {
    const colors = ['#efb8cc', '#d88eaa', '#fff0d9', '#c8acd9', '#ffffff', '#b96e8d'];

    for (let i = 0; i < amount; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      piece.style.setProperty('--drift', `${Math.random() * 220 - 110}px`);
      piece.style.animationDuration = `${1.2 + Math.random() * 1.1}s`;

      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2500);
    }
  }

  // Fullscreen.
  function requestPageFullscreen() {
    const page = document.documentElement;

    if (document.fullscreenElement) return;

    const request = page.requestFullscreen || page.webkitRequestFullscreen;
    if (!request) return;

    try {
      const result = request.call(page);

      if (result && typeof result.catch === 'function') {
        result.catch(() => console.info('Fullscreen tidak diizinkan oleh browser.'));
      }
    } catch (error) {
      console.info('Fullscreen tidak tersedia:', error);
    }
  }

  // Opening envelope.
  const openingButton = document.querySelector('[data-scene="0"] [data-next]');

  if (openingButton) {
    openingButton.addEventListener('click', () => {
      requestPageFullscreen();

      // Musik langsung dicoba saat amplop diklik.
      musicStartAttempted = true;
      startBackgroundMusic();

      document.getElementById('envelope')?.classList.add('open');

      burstConfetti(24);
      openingButton.disabled = true;

      setTimeout(() => showScene(1), 650);
    });
  }

  // Balloons.
  const balloonButtons = [...document.querySelectorAll('.balloon')];
  const balloonCount = document.getElementById('balloonCount');
  const birthdayReveal = document.getElementById('birthdayReveal');
  const balloonNext = document.getElementById('balloonNext');

  let poppedBalloons = 0;

  function resetBalloons() {
    poppedBalloons = 0;

    balloonButtons.forEach(balloon => balloon.classList.remove('popped'));

    balloonCount.textContent = '0 dari 5 balon sudah pecah';
    birthdayReveal.classList.remove('show');
    balloonNext.classList.remove('show');
  }

  balloonButtons.forEach(balloon => {
    balloon.addEventListener('click', () => {
      if (balloon.classList.contains('popped')) return;

      balloon.classList.add('popped');
      poppedBalloons++;

      burstConfetti(13);

      balloonCount.textContent = `${poppedBalloons} dari 5 balon sudah pecah`;

      if (poppedBalloons === balloonButtons.length) {
        playSweetChime();
        birthdayReveal.classList.add('show');
        balloonNext.classList.add('show');
        burstConfetti(75);
      }
    });
  });

  // Birthday wish.
  const wishButton = document.getElementById('wishButton');
  const wishNext = document.getElementById('wishNext');

  wishButton.addEventListener('click', () => {
    document.getElementById('cake').classList.add('blown');
    document.getElementById('wishGlow').classList.add('show');

    document.getElementById('wishCaption').textContent =
      'Semoga satu per satu harapanmu tumbuh jadi hal-hal indah. ♡';

    wishButton.disabled = true;
    wishButton.textContent = 'Harapanmu sudah dititipkan ✧';
    wishButton.style.opacity = '.65';

    wishNext.classList.add('show');

    playSweetChime();
    burstConfetti(35);
  });

  // Photo cards.
  const photoLightbox = document.getElementById('photoLightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxClose = document.getElementById('lightboxClose');

  let lastPhotoCard = null;

  function openPhotoLightbox(card) {
    const image = card.querySelector('.photo-back img');
    if (!image) return;

    lastPhotoCard = card;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;

    const visibleTitle = card.querySelector('.photo-front strong')?.textContent?.trim();

    lightboxTitle.textContent =
      visibleTitle || card.dataset.photoTitle || 'Kenangan manis';

    photoLightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightboxClose.focus();
  }

  function closePhotoLightbox() {
    photoLightbox.hidden = true;
    document.body.classList.remove('lightbox-open');

    if (lastPhotoCard) lastPhotoCard.focus();
  }

  document.querySelectorAll('.photo-card').forEach(card => {
    card.addEventListener('click', () => {
      if (!card.classList.contains('flipped')) {
        card.classList.add('flipped');
        card.setAttribute('aria-expanded', 'true');
      } else {
        openPhotoLightbox(card);
      }
    });
  });

  lightboxClose.addEventListener('click', closePhotoLightbox);

  photoLightbox.addEventListener('click', event => {
    if (event.target === photoLightbox) closePhotoLightbox();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !photoLightbox.hidden) {
      closePhotoLightbox();
    }
  });

  // Personal letter.
  const letterText = `Buat MyLoveGoodWomanGirl yang paling aku cintaii, aku sayangii,

Selamat ulang tahun yaaa cintaakuu! Hari ini adalah harii palingg spesiall buat sameann cintakuu, tentangg semua hal baikk yang sedangg sameann alamii dan yangg akan datang di hidup e sameann yaa. Semogaa di usia yang baru inii, cintakuu makin dekat dengan hal-hal yang sameann impikann yaaa, makinn kuat menghadapi hari-hari yang nggak selalu mudahh, selaluu dilancarkann yaaa apapunn ituu, dan selalu dikelilingi orang-orang yang tuluss sayangg sama sameaannn. khususnyaa akuusii. pastii aku akan selaluu mencintaimuuu, menyayangimuuu dengann sangatt tuluss dan seriuss sayaangg 🤍

Makasiihh yaaa sudah jadi dirimu sendiri. Semogaa sameann nggak pernah lupa yaaa kalau sameann itu sangatt sangaat berhargaa, sangatt layakk bahagiaa, dan sangatt pantass mendapatkan banyak hal baik. Sameann uda jadi yangg terbaikk yaaa cintaaakuu. Tumbuhlahh dengan cara sameann sendirii cinitaa, pelan-pelan juga nggak apa-apaa yaaaa. dan jangann lupa yaaa, aku akann selaluu adaa buat sameann sayaangku cintaaaa🤍

Sekali lagii, selamatt ulang tahunn yaaaa, Cintaaaakuuu. Semoga duniaa selalu punya cara untuk membuatmu tersenyummm. Dan semoga kejutan kecil ini bisa jadi salah satu alasan senyumm e sameannn hari inii. ♡

I Love uu sayaaanggkuu cintaaaa🤍`;

  const letterContent = document.getElementById('letterContent');
  const letterEnvelope = document.getElementById('letterEnvelope');
  const readLetterButton = document.getElementById('readLetterButton');
  const letterNext = document.getElementById('letterNext');

  let letterOpened = false;

  readLetterButton.addEventListener('click', () => {
    if (letterOpened) return;

    letterOpened = true;
    letterEnvelope.classList.add('open');

    readLetterButton.disabled = true;
    readLetterButton.style.opacity = '.55';

    let index = 0;

    const typing = setInterval(() => {
      letterContent.textContent = letterText.slice(0, index + 1);
      index++;

      if (index >= letterText.length) {
        clearInterval(typing);
        letterNext.classList.add('show');
      }
    }, 19);
  });

  // Timeline memories.
  const memories = [
    {
      image: 'assets/photos/m1.jpg',
      title: 'Foto Bareng Pertama Kitaa',
      text: 'Pertamaa bangeett kita foto barengg, meskipunn fotonya gini yaaa🤭 tapii akuu tetep sukaaa.'
    },
    {
      image: 'assets/photos/m2.jpg',
      title: 'Foto Bareng Paparazii',
      text: 'Masihh inget bangett saat foto ini yaaa, ketikaa kita selesai take video teruss tibatibaa difotoo dalam keadaan romantiss heheeee.'
    },
    {
      image: 'assets/photos/m3.jpg',
      title: 'Bangga Bangeett',
      text: 'Foto ini adalahh foto kebanggaann kitaa, kagumm bangett ke sameann, banggaaa bangett samaa cewe cantikkuu iniii'
    },
    {
      image: 'assets/photos/m4.jpg',
      title: 'Paparazii Versi 2 hehee',
      text: 'Ternyataa adalagi lohh yang diemm diemm foto kitaa, heheee'
    },
    {
      image: 'assets/photos/m5.jpg',
      title: 'Menemani Take Video nihh',
      text: 'Selaluu siapp menemanii cintakuu apapunn ituu heheee'
    },
    {
      image: 'assets/photos/m6.png',
      title: 'Impiann kitaa',
      text: 'Inii adalahh foto harapann kita yaaa😊, semogaaa kita bisaa teruss salingg mencintaii yaa, akuu sayaangg bangett, cintaa bangett ke sameann, tetapp bersamaa yaa selamanyaa🤍'
    }
  ];

  const memoryTabs = [...document.querySelectorAll('.timeline-tab')];
  const memoryImage = document.getElementById('memoryImage');
  const memoryNumber = document.getElementById('memoryNumber');
  const memoryHeading = document.getElementById('memoryHeading');
  const memoryDescription = document.getElementById('memoryDescription');

  memoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const index = Number(tab.dataset.memory);
      const memory = memories[index];

      memoryTabs.forEach((item, i) => {
        item.classList.toggle('active', i === index);
        item.setAttribute('aria-selected', String(i === index));
      });

      memoryImage.style.opacity = '0';

      setTimeout(() => {
        memoryImage.src = memory.image;
        memoryImage.alt = `Ilustrasi ${memory.title}`;
        memoryImage.style.opacity = '1';
      }, 130);

      memoryNumber.textContent = `BAB ${String(index + 1).padStart(2, '0')}`;
      memoryHeading.textContent = memory.title;
      memoryDescription.textContent = memory.text;
    });
  });

  // Audio experience.
  const bgMusic = document.getElementById('bgMusic');

  if (bgMusic) bgMusic.volume = 0.18;

  const musicButton = document.getElementById('musicButton');
  const soundButton = document.getElementById('soundButton');

  const musicLabel = musicButton.querySelector('.music-label');
  const soundLabel = soundButton.querySelector('.sound-label');

  let musicOn = false;
  let soundEffectsOn = true;
  let musicStartAttempted = false;

  let audioContext = null;
  let synthMusicOn = false;
  let synthTimer = null;
  let synthMaster = null;
  let currentSynthChord = null;
  let synthChordIndex = 0;

  function setMusicStatus(active, label) {
    musicOn = active;

    musicLabel.textContent =
      label || (active ? 'MUSIK NYALA' : 'MUSIK MATI');

    musicButton.setAttribute(
      'aria-label',
      active ? 'Matikan musik' : 'Putar musik'
    );

    musicButton.title = active
      ? 'Musik sedang menyala — tekan untuk mematikan'
      : 'Tekan untuk menyalakan musik';
  }

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return null;

      audioContext = new AudioContextClass();
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }

    return audioContext;
  }

  function playSoftClick() {
    if (!soundEffectsOn) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(470, now + 0.075);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playBalloonPop() {
    if (!soundEffectsOn) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.13);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.19, now + 0.008);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.16);

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();

    thump.type = 'sine';
    thump.frequency.setValueAtTime(170, now);
    thump.frequency.exponentialRampToValueAtTime(58, now + 0.11);

    thumpGain.gain.setValueAtTime(0.12, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    thump.start(now);
    thump.stop(now + 0.13);
  }

  function playSweetChime() {
    if (!soundEffectsOn) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    [659.25, 783.99, 987.77].forEach((frequency, index) => {
      const now = ctx.currentTime + index * 0.095;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.54);
    });
  }

  // Synthesized background music fallback.
  const chordProgression = [
    [261.63, 329.63, 392.00, 493.88],
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 246.94, 293.66, 392.00]
  ];

  function switchSynthChord() {
    const ctx = getAudioContext();

    if (!ctx || !synthMaster || !synthMusicOn) return;

    const now = ctx.currentTime;
    const oldChord = currentSynthChord;

    const chordGain = ctx.createGain();

    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.exponentialRampToValueAtTime(0.32, now + 1.8);
    chordGain.connect(synthMaster);

    const oscillators =
      chordProgression[synthChordIndex % chordProgression.length].map(
        (frequency, index) => {
          const osc = ctx.createOscillator();
          const voiceGain = ctx.createGain();

          osc.type = index === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(frequency, now);

          voiceGain.gain.setValueAtTime(
            index === 0 ? 0.085 : 0.07,
            now
          );

          osc.connect(voiceGain);
          voiceGain.connect(chordGain);

          osc.start(now);

          return osc;
        }
      );

    currentSynthChord = { gain: chordGain, oscillators };
    synthChordIndex++;

    if (oldChord) {
      oldChord.gain.gain.cancelScheduledValues(now);

      oldChord.gain.gain.setValueAtTime(
        Math.max(oldChord.gain.gain.value, 0.0001),
        now
      );

      oldChord.gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 1.9
      );

      oldChord.oscillators.forEach(osc => {
        try {
          osc.stop(now + 2);
        } catch (_) {}
      });

      setTimeout(() => {
        oldChord.oscillators.forEach(osc => {
          try {
            osc.disconnect();
          } catch (_) {}
        });

        try {
          oldChord.gain.disconnect();
        } catch (_) {}
      }, 2200);
    }
  }

  function startSynthMusic() {
    if (synthMusicOn) return;

    const ctx = getAudioContext();

    if (!ctx) {
      setMusicStatus(false, 'MUSIK TIDAK DIDUKUNG');
      showToast('Browser ini belum mendukung pemutaran musik. Coba buka lewat Chrome, ya.');
      return;
    }

    synthMusicOn = true;

    synthMaster = ctx.createGain();
    synthMaster.gain.setValueAtTime(0.14, ctx.currentTime);
    synthMaster.connect(ctx.destination);

    switchSynthChord();

    synthTimer = setInterval(switchSynthChord, 5600);

    setMusicStatus(true, 'MUSIK NYALA');
  }

  function stopSynthMusic() {
    if (!synthMusicOn) return;

    synthMusicOn = false;

    if (synthTimer) clearInterval(synthTimer);
    synthTimer = null;

    const now = audioContext ? audioContext.currentTime : 0;

    if (currentSynthChord && audioContext) {
      const chord = currentSynthChord;

      chord.gain.gain.cancelScheduledValues(now);

      chord.gain.gain.setValueAtTime(
        Math.max(chord.gain.gain.value, 0.0001),
        now
      );

      chord.gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.45
      );

      chord.oscillators.forEach(osc => {
        try {
          osc.stop(now + 0.5);
        } catch (_) {}
      });
    }

    if (synthMaster && audioContext) {
      const master = synthMaster;

      setTimeout(() => {
        try {
          master.disconnect();
        } catch (_) {}
      }, 650);
    }

    currentSynthChord = null;
    synthMaster = null;
  }

  // Memulai musik utama.
  async function startBackgroundMusic() {
    if (musicOn) return;

    getAudioContext();

    try {
      if (!bgMusic) {
        throw new Error('Elemen audio tidak ditemukan.');
      }

      // play() dipanggil langsung, tanpa menunggu proses lain.
      const playPromise = bgMusic.play();

      if (playPromise !== undefined) {
        await playPromise;
      }

      stopSynthMusic();
      setMusicStatus(true, 'MUSIK NYALA');

    } catch (error) {
      console.warn('Musik utama gagal diputar:', error);

      // Musik ambient original sebagai fallback.
      startSynthMusic();
    }
  }

  function stopBackgroundMusic() {
    if (bgMusic) bgMusic.pause();

    stopSynthMusic();
    setMusicStatus(false, 'MUSIK MATI');
  }

  function unlockAndStartMusic(event) {
    if (event?.target?.closest?.('#musicButton')) return;
    if (musicStartAttempted) return;

    musicStartAttempted = true;

    getAudioContext();
    startBackgroundMusic();
  }

  // Coba autoplay saat halaman dimuat.
  if (bgMusic) {
    bgMusic.play().then(() => {
      setMusicStatus(true, 'MUSIK NYALA');
    }).catch(() => {
      setMusicStatus(false, 'SENTUH UNTUK MUSIK');
    });
  } else {
    setMusicStatus(false, 'MUSIK TIDAK DITEMUKAN');
  }

  document.addEventListener(
    'pointerdown',
    unlockAndStartMusic,
    { once: true, capture: true }
  );

  document.addEventListener(
    'keydown',
    unlockAndStartMusic,
    { once: true, capture: true }
  );

  // Efek suara tombol.
  document.addEventListener('click', event => {
    const button = event.target.closest?.('button');

    if (!button || button.disabled || !soundEffectsOn) return;

    if (button.classList.contains('balloon')) {
      playBalloonPop();
    } else {
      playSoftClick();
    }
  }, true);

  // Tombol musik.
  musicButton.addEventListener('click', () => {
    if (currentScene === 7) {
      if (musicOn) {
        stopBackgroundMusic();
      } else {
        showToast('Musik latar dijeda selama video agar suara videonya terdengar jelas. ♡');
      }

      return;
    }

    if (musicOn) {
      stopBackgroundMusic();
    } else {
      musicStartAttempted = true;
      startBackgroundMusic();
    }
  });

  // Tombol efek suara.
  soundButton.addEventListener('click', () => {
    soundEffectsOn = !soundEffectsOn;

    soundLabel.textContent =
      soundEffectsOn ? 'EFEK NYALA' : 'EFEK MATI';

    soundButton.setAttribute(
      'aria-label',
      soundEffectsOn ? 'Matikan efek suara' : 'Nyalakan efek suara'
    );

    soundButton.title = soundEffectsOn
      ? 'Efek suara aktif — tekan untuk mematikan'
      : 'Efek suara mati — tekan untuk menyalakan';

    if (soundEffectsOn) playSweetChime();
  });

  // Replay.
  document.getElementById('replayButton').addEventListener('click', () => {
    document.getElementById('envelope').classList.remove('open');

    openingButton.disabled = false;

    document.getElementById('cake').classList.remove('blown');
    document.getElementById('wishGlow').classList.remove('show');

    document.getElementById('wishCaption').textContent =
      'Titip satu harapanmu sama bintang-bintang, ya. ♡';

    wishButton.disabled = false;
    wishButton.innerHTML = 'Buat satu harapan <span>✧</span>';
    wishButton.style.opacity = '1';

    wishNext.classList.remove('show');

    document.querySelectorAll('.photo-card').forEach(card => {
      card.classList.remove('flipped');
      card.setAttribute('aria-expanded', 'false');
    });

    if (!photoLightbox.hidden) closePhotoLightbox();

    letterEnvelope.classList.remove('open');
    letterContent.textContent = '';
    letterOpened = false;

    readLetterButton.disabled = false;
    readLetterButton.style.opacity = '1';
    readLetterButton.innerHTML = 'Baca suratnya <span>♡</span>';

    letterNext.classList.remove('show');

    // Hentikan video.
    if (birthdayVideoFrame) {
      birthdayVideoFrame.src = 'about:blank';
    }

    musicWasOnBeforeVideoScene = false;

    showScene(0);
  });

  showScene(0);

})();
