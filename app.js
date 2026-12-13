const icons = {
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  music: '<path d="M9 18V5l11-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  game: '<path d="M7 7h10a4 4 0 0 1 4 3l1 5c.6 3-2 5-4 3l-3-3H9l-3 3c-2 2-4.6 0-4-3l1-5a4 4 0 0 1 4-3Zm0 2v5m-2-2.5h4m7 0h.1m3 1.5h.1"/>',
  sparkles: '<path d="m10 3 2.2 6.8L19 12l-6.8 2.2L10 21l-2.2-6.8L1 12l6.8-2.2L10 3Zm9 0v6m-3-3h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3Z"/>',
  flower: '<path d="M12 3c2 0 3 1.3 3 3 2-1 4 0 4 2 1.5 1 2 3 0 4.5-1 2.5-4 3.5-7 3.5s-6-1-7-3.5C3 11 3.5 9 5 8c0-2 2-3 4-2 0-1.7 1-3 3-3Zm0 13v5m-4-3 4 2 4-2"/>',
  berry: '<path d="M12 21C8 21 4 14 4 10c0-4 5-5 8-3 3-2 8-1 8 3 0 4-4 11-8 11Zm0-14c0-2 1-4 3-4M8 11h.1m7 1h.1m-4 3h.1"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
  radio: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="m6 7 12-4m-4 9h3m-3 4h3"/><circle cx="8.5" cy="13.5" r="2"/>',
  play: '<path d="m9 5 12 7-12 7Z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  next: '<path d="m5 6 10 6-10 6Zm14 0v12"/>',
  chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.4a2 2 0 0 0 1.5-3.4 2 2 0 0 1 1.5-3.4H19a2 2 0 0 0 2-2 9 9 0 0 0-9-9Z"/><path d="M7.5 13h.1m1-4.2h.1m4-2h.1m3.8 2h.1"/>',
};

const byId = id => document.getElementById(id);
const modal = byId('modal');
const content = byId('modal-content');
let cleanGame = () => {};
let noticeTimer;

function addIcons(root) {
  root.querySelectorAll('i[data-icon]:empty').forEach(icon => {
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[icon.dataset.icon]}</svg>`;
  });
}

function showModal(markup) {
  cleanGame();
  cleanGame = () => {};
  content.innerHTML = markup;
  addIcons(content);
  if (!modal.open) modal.showModal();
}

modal.addEventListener('close', () => {
  if (modal.open) return;
  cleanGame();
  cleanGame = () => {};
  content.replaceChildren();
});
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});

function notify(message) {
  const notice = byId('notice');
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 4200);
}

byId('secret').addEventListener('click', () => {
  showModal(`<div class="letter"><span class="tile-icon"><i data-icon="mail"></i></span>
    <h2 id="modal-title">Uma cartinha pra você</h2>
    <p>Tem um monte de jeitos de dizer que eu gosto de você. Hoje escolhi te chamar pra viver mais momentos juntos.</p>
    <h3>Quer namorar comigo?</h3>
    <div class="choices" style="margin-top:20px"><button class="button primary" id="yes">Sim, quero <i data-icon="heart"></i></button>
    <button class="button outline" id="later">Quero pensar</button></div></div>`);
  byId('yes').onclick = () => {
    showModal('<div class="letter"><span class="tile-icon"><i data-icon="heart"></i></span><h2 id="modal-title">Que bom que é você!</h2><p>Agora falta só o nosso abraço.</p></div>');
  };
  byId('later').onclick = () => {
    showModal('<div class="letter"><span class="tile-icon"><i data-icon="heart"></i></span><h2 id="modal-title">No seu tempo</h2><p>Quando quiser, a gente conversa com carinho.</p></div>');
  };
});

const mediaGroups = {
  foto: { items: [...memorias.fotos], accept: '.jpg,.jpeg,.png,.webp,.gif,.avif' },
  video: { items: [...memorias.videos], accept: '.mp4,.webm,.mov,.m4v' },
};
const cover = byId('cover');
cover.src = memorias.capa.src;
cover.alt = memorias.capa.alt;

function openPhoto(item) {
  showModal('<h2 id="modal-title"></h2><img alt="">');
  byId('modal-title').textContent = item.nome;
  Object.assign(content.querySelector('img'), { src: item.src, alt: item.alt || item.nome });
}

const desktopPlayback = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setupCarousel(prefix, items, renderSlide, video) {
  const carousel = byId(`${prefix}-carousel`);
  const slide = byId(`${prefix}-slide`);
  const caption = byId(`${prefix}-caption`);
  const controls = byId(`${prefix}-controls`);
  const position = byId(`${prefix}-position`);
  const playback = byId(`${prefix}-playback`);
  let index = 0;
  let timer;
  let playbackPaused = false;
  let touchStart;
  let videoVisible = false;
  let startVideo = false;

  function syncVideo() {
    if (!videoVisible || document.hidden) {
      if (!video.paused && !video.ended) {
        startVideo = true;
        video.pause();
      }
      return;
    }
    if (startVideo && !playbackPaused && !reducedMotion.matches) {
      startVideo = false;
      video.play().catch(() => {});
    }
  }

  function showSlide(nextIndex) {
    carousel.hidden = items.length === 0;
    if (!items.length) return;
    index = (nextIndex + items.length) % items.length;
    renderSlide(items[index]);
    caption.textContent = items[index].nome;
    position.textContent = `${index + 1} / ${items.length}`;
    controls.hidden = items.length < 2;
    if (video) {
      startVideo = true;
      syncVideo();
    }
  }

  function syncPlayback() {
    clearInterval(timer);
    playback.hidden = !desktopPlayback.matches;
    playback.setAttribute('aria-label', playbackPaused ? 'Reproduzir carrossel' : 'Pausar carrossel');
    playback.innerHTML = `<i data-icon="${playbackPaused ? 'play' : 'pause'}"></i>`;
    addIcons(playback);
    const automatic = desktopPlayback.matches && !playbackPaused;
    position.setAttribute('aria-live', automatic ? 'off' : 'polite');
    if (automatic && !video && items.length > 1) {
      timer = setInterval(() => {
        if (!document.hidden && !modal.open && !slide.matches(':focus-within, :hover')) {
          showSlide(index + 1);
        }
      }, 5000);
    }
  }

  function move(offset) {
    if (items.length < 2) return;
    showSlide(index + offset);
    syncPlayback();
  }

  byId(`${prefix}-prev`).onclick = () => move(-1);
  byId(`${prefix}-next`).onclick = () => move(1);
  if (!video) slide.onclick = () => openPhoto(items[index]);
  playback.onclick = () => {
    playbackPaused = !playbackPaused;
    if (video) {
      if (playbackPaused) video.pause();
      else {
        startVideo = true;
        syncVideo();
      }
    }
    syncPlayback();
  };
  if (video) {
    video.muted = true;
    const observer = new IntersectionObserver(([entry]) => {
      videoVisible = entry.intersectionRatio >= 0.5;
      syncVideo();
    }, { threshold: 0.5 });
    observer.observe(video);
    document.addEventListener('visibilitychange', syncVideo);
    video.addEventListener('ended', () => {
      if (desktopPlayback.matches && !playbackPaused && videoVisible && !document.hidden) move(1);
    });
  }
  desktopPlayback.addEventListener('change', syncPlayback);
  carousel.addEventListener('keydown', event => {
    if (event.target === video || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  slide.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
    if (touchStart && event.target === video && touchStart.clientY > video.getBoundingClientRect().bottom - 48) {
      touchStart = null;
    }
  }, { passive: true });
  slide.addEventListener('touchend', event => {
    const start = touchStart;
    touchStart = null;
    if (!start || event.touches.length || items.length < 2) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
    if (event.cancelable) event.preventDefault();
    move(dx < 0 ? 1 : -1);
  }, { passive: false });
  slide.addEventListener('touchcancel', () => { touchStart = null; });

  return () => {
    showSlide(0);
    syncPlayback();
  };
}

const photoImage = byId('photo-image');
const videoPlayer = byId('video-player');
const renderMedia = {
  foto: setupCarousel('photo', mediaGroups.foto.items, item => {
    Object.assign(photoImage, { src: item.src, alt: item.alt || item.nome });
    photoImage.style.objectPosition = item.posicao || '';
    byId('photo-slide').setAttribute('aria-label', `Ampliar foto: ${item.nome}`);
  }),
  video: setupCarousel('video', mediaGroups.video.items, item => {
    videoPlayer.pause();
    if (item.poster) videoPlayer.poster = item.poster;
    else videoPlayer.removeAttribute('poster');
    videoPlayer.src = item.src;
    videoPlayer.setAttribute('aria-label', item.nome);
  }, videoPlayer),
};

const fileInput = byId('file-input');
const uploadButtons = [...document.querySelectorAll('[data-upload]')];
const albumAccount = byId('album-account');
const albumStatus = byId('album-status');
let uploadKind;
let mediaMode;
let albumSignedIn = false;
uploadButtons.forEach(button => {
  button.onclick = () => {
    if (location.protocol === 'file:') {
      notify('Abra o site pelo servidor do Cantinho para enviar arquivos.');
      return;
    }
    if (mediaMode === 'pending') {
      notify('O armazenamento do álbum ainda precisa ser conectado.');
      return;
    }
    if (!mediaMode) {
      notify('O álbum está carregando ou sem conexão. Atualize a página para tentar de novo.');
      return;
    }
    if (mediaMode === 'drive' && !albumSignedIn) {
      location.assign('api/album/login');
      return;
    }
    uploadKind = button.dataset.upload;
    fileInput.accept = mediaGroups[uploadKind].accept;
    fileInput.click();
  };
});

async function albumRequest(path, options) {
  const response = await fetch(path, { cache: 'no-store', ...options });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Não foi possível acessar o álbum.');
  return result;
}

async function loadDriveMedia() {
  const stored = await albumRequest('api/album/media');
  for (const kind of Object.keys(mediaGroups)) addServerMedia(kind, stored[kind]);
}

async function sendToDrive(file, kind) {
  const { url, mime } = await albumRequest('api/album/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: file.name, size: file.size, kind }),
  });
  let offset = 0;
  let retries = 0;
  const chunkSize = 8 * 1024 * 1024;
  while (offset < file.size) {
    const end = Math.min(offset + chunkSize, file.size);
    let response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': mime, 'Content-Range': `bytes ${offset}-${end - 1}/${file.size}` },
      body: file.slice(offset, end),
    }).catch(() => null);
    if (!response || response.status >= 500) {
      if (++retries > 3) break;
      await new Promise(resolve => setTimeout(resolve, 500 * 2 ** retries));
      response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Range': `bytes */${file.size}` },
        body: new Blob(),
      }).catch(() => null);
      if (!response || response.status >= 500) continue;
    }
    if (response.ok) return;
    if (response.status !== 308) break;
    const range = /^bytes=0-(\d+)$/.exec(response.headers.get('Range') || '');
    const nextOffset = range ? Number(range[1]) + 1 : 0;
    if (nextOffset > offset) retries = 0;
    else if (++retries > 3) break;
    offset = nextOffset;
  }
  throw new Error(`Não foi possível enviar “${file.name}”.`);
}

function addServerMedia(kind, items) {
  if (!items.length) return;
  const group = mediaGroups[kind];
  const existing = new Set(group.items.map(item => item.src));
  group.items.unshift(...items.filter(item => !existing.has(item.src)));
  renderMedia[kind]();
}

fileInput.onchange = async () => {
  const kind = uploadKind;
  const files = [...fileInput.files];
  fileInput.value = '';
  if (!files.length) return;
  uploadButtons.forEach(button => { button.disabled = true; });
  albumAccount.disabled = true;
  notify('Enviando arquivos para o Cantinho…');
  let finished = 0;
  try {
    if (mediaMode === 'drive') {
      for (const file of files) {
        await sendToDrive(file, kind);
        finished++;
      }
      await loadDriveMedia();
      notify('Arquivos salvos no álbum do Google Drive.');
      return;
    }
    const form = new FormData();
    form.set('kind', kind);
    files.forEach(file => form.append('files', file));
    const response = await fetch('api/media', { method: 'POST', body: form });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !Array.isArray(result.items)) {
      notify(result.error || 'O envio precisa do servidor do Cantinho. Confira se ele está ativo.');
      return;
    }
    await initialMedia;
    addServerMedia(kind, result.items);
    notify('Arquivos salvos no site.');
  } catch (error) {
    if (mediaMode === 'drive') {
      if (finished) await loadDriveMedia().catch(() => {});
      notify(finished === files.length
        ? 'Arquivos enviados. Atualize a página para ver o álbum.'
        : `${finished ? `${finished} arquivo(s) enviado(s). ` : ''}${error.message}`);
    } else {
      notify('A conexão com o servidor falhou. Confira o álbum antes de reenviar.');
    }
  } finally {
    uploadButtons.forEach(button => { button.disabled = false; });
    albumAccount.disabled = false;
  }
};

for (const kind of Object.keys(mediaGroups)) renderMedia[kind]();
const initialMedia = location.protocol !== 'file:'
  ? (async () => {
      const { mode } = await albumRequest('api/media-mode');
      mediaMode = mode;
      if (mode === 'drive') {
        const status = await albumRequest('api/album/status');
        albumSignedIn = status.signedIn;
        albumAccount.hidden = false;
        albumAccount.textContent = albumSignedIn ? 'Sair do álbum' : 'Entrar com Google';
        albumAccount.onclick = async () => {
          if (!albumSignedIn) {
            location.assign('api/album/login');
            return;
          }
          try {
            await albumRequest('api/album/logout', { method: 'POST' });
            location.reload();
          } catch (error) {
            notify(error.message);
          }
        };
        const loginError = new URLSearchParams(location.search).get('album');
        if (loginError) {
          albumStatus.textContent = loginError === 'conta'
            ? 'Esta conta Google não tem acesso ao álbum.'
            : 'O login foi interrompido. Tente novamente.';
        }
        if (albumSignedIn) await loadDriveMedia();
        return;
      }
      if (mode !== 'local') return;
      const stored = await albumRequest('api/media');
      for (const kind of Object.keys(mediaGroups)) {
        if (Array.isArray(stored[kind])) addServerMedia(kind, stored[kind]);
      }
    })().catch(error => {
      if (mediaMode === 'drive') albumStatus.textContent = error.message;
    })
  : Promise.resolve();

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}

byId('quiz-start').onclick = startPhotoQuiz;
function startPhotoQuiz() {
  const photos = shuffle([...memorias.fotos]);
  const rounds = photos.slice(0, 6);
  let round = 0;
  let score = 0;

  showModal(`<h2 id="modal-title">Quem lembra?</h2>
    <p id="quiz-turn" tabindex="-1"></p>
    <img class="quiz-photo" id="quiz-photo" alt="">
    <div class="quiz-options" id="quiz-options"></div>
    <p id="quiz-feedback" role="status"></p>
    <button class="button primary" id="quiz-next" type="button" hidden></button>`);

  const turn = byId('quiz-turn');
  const image = byId('quiz-photo');
  const options = byId('quiz-options');
  const feedback = byId('quiz-feedback');
  const next = byId('quiz-next');

  function showRound() {
    const answer = rounds[round];
    const alternatives = shuffle(photos.filter(photo => photo.nome !== answer.nome)).slice(0, 2);
    turn.textContent = `Rodada ${round + 1} de ${rounds.length} · Pessoa ${round % 2 + 1}, qual é a legenda?`;
    Object.assign(image, { src: answer.src, alt: answer.alt || 'Foto do álbum' });
    feedback.textContent = '';
    next.hidden = true;
    options.replaceChildren();
    for (const option of shuffle([answer, ...alternatives])) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button outline';
      button.textContent = option.nome;
      button.onclick = () => {
        const correct = option === answer;
        if (correct) score++;
        for (const choice of options.children) choice.disabled = true;
        feedback.textContent = correct ? 'Acertou!' : `A legenda é “${answer.nome}”.`;
        next.textContent = round + 1 === rounds.length ? 'Ver resultado' : 'Passar a vez';
        next.hidden = false;
        next.focus();
      };
      options.append(button);
    }
    turn.focus();
  }

  next.onclick = () => {
    round++;
    if (round < rounds.length) {
      showRound();
      return;
    }
    image.hidden = true;
    options.replaceChildren();
    feedback.textContent = '';
    turn.textContent = `Juntos, vocês acertaram ${score} de ${rounds.length} legendas!`;
    next.textContent = 'Jogar de novo';
    next.onclick = startPhotoQuiz;
    turn.focus();
  };
  showRound();
}

byId('memory-start').onclick = startMemory;
function startMemory() {
  showModal('<h2 id="modal-title">Par perfeito</h2><p id="memory-status" aria-live="polite">0 de 6 pares encontrados</p><div class="memory-grid"></div><button id="memory-restart" class="button outline" style="margin-top:14px">Recomeçar</button>');
  byId('memory-restart').onclick = startMemory;
  const labels = { heart: 'coração', flower: 'flor', berry: 'morango', sparkles: 'brilhos', moon: 'lua', music: 'nota musical' };
  const symbols = Object.keys(labels);
  const deck = shuffle([...symbols, ...symbols]);
  let first;
  let matches = 0;
  let turnTimer;
  cleanGame = () => clearTimeout(turnTimer);
  deck.forEach((symbol, index) => {
    const card = document.createElement('button');
    const drawIcon = name => {
      const icon = document.createElement('i');
      icon.dataset.icon = name;
      card.replaceChildren(icon);
      addIcons(card);
    };
    const hide = () => {
      drawIcon('heart');
      card.classList.remove('revealed');
      card.setAttribute('aria-label', `Carta ${index + 1}, virada para baixo`);
    };
    card.dataset.symbol = symbol;
    card.hideCard = hide;
    hide();
    card.onclick = () => {
      if (turnTimer || first === card) return;
      drawIcon(symbol);
      card.classList.add('revealed');
      card.setAttribute('aria-label', `Carta ${index + 1}, ${labels[symbol]}`);
      if (!first) {
        first = card;
        return;
      }
      const previous = first;
      first = null;
      if (previous.dataset.symbol === symbol) {
        [previous, card].forEach(pair => {
          pair.disabled = true;
          pair.classList.add('matched');
        });
        matches++;
        byId('memory-status').textContent = matches === 6 ? 'Você encontrou todos os pares!' : `${matches} de 6 pares encontrados`;
        return;
      }
      turnTimer = setTimeout(() => {
        previous.hideCard();
        hide();
        turnTimer = null;
      }, 670);
    };
    content.querySelector('.memory-grid').append(card);
  });
}

byId('catch-start').onclick = startCatch;
function startCatch() {
  showModal('<h2 id="modal-title">Corações fugitivos</h2><p id="catch-status" aria-live="polite">Você tem 15 segundos para pegar corações.</p><div class="arena"><button class="icon-button target" aria-label="Pegar coração" hidden><i data-icon="heart"></i></button></div><button id="catch-play" class="button primary">Começar</button>');
  const target = content.querySelector('.target');
  const status = byId('catch-status');
  const play = byId('catch-play');
  let timer;
  cleanGame = () => clearInterval(timer);
  play.onclick = () => {
    let points = 0;
    const deadline = Date.now() + 15000;
    play.disabled = true;
    target.hidden = false;
    target.focus();
    const move = () => {
      target.style.left = `${12 + Math.random() * 76}%`;
      target.style.top = `${13 + Math.random() * 74}%`;
    };
    const update = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      const score = `${points} ${points === 1 ? 'coração' : 'corações'}`;
      status.textContent = remaining ? `${score} · ${remaining} s` : `Fim de jogo! Você pegou ${score}.`;
      if (remaining) return;
      clearInterval(timer);
      target.hidden = true;
      play.disabled = false;
      play.textContent = 'Jogar de novo';
      play.focus();
    };
    target.onclick = () => {
      if (Date.now() >= deadline) return;
      points++;
      move();
      update();
    };
    move();
    update();
    timer = setInterval(update, 1000);
  };
}

let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => { byId('install').hidden = true; });
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) byId('install').hidden = true;

byId('install').onclick = async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    return;
  }
  showModal(`<h2 id="modal-title">Instalar Nosso Cantinho</h2>
    <p>No iPhone, abra no Safari, toque em <strong>Compartilhar</strong> e escolha <strong>Adicionar à Tela de Início</strong>.</p>
    <p>No Android ou no computador, procure <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong> no menu do navegador.</p>
    ${location.protocol === 'file:' ? '<p>Abra o site por localhost ou por um endereço HTTPS para instalar.</p>' : ''}`);
};

addIcons(document);
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Falha ao ativar o modo offline', error));
}
