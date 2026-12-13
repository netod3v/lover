(() => {
  const tracks = [
    { name: 'obvious', artist: 'Ariana Grande', id: '9Sldg-8dVGU', spotify: '0q85C1JiECyYIQthz1posA' },
    { name: 'pov', artist: 'Ariana Grande', id: 'Cvofj7K_5Iw', spotify: '1bj8x3ERN9gSc2NfJIpc76' },
    { name: 'Moonlight', artist: 'Ariana Grande', id: 'fj8flPFmPvs', spotify: '1qcJdr8TYuGjFhjRoYNC3e' },
    { name: 'supernatural', artist: 'Ariana Grande', id: '4bwnO0FQp1s', spotify: '6ckwLnqxeNqahEXMpxojrz' },
    { name: 'Thinkin Bout You', artist: 'Frank Ocean', id: '6JHu3b-pbh8', spotify: '7DfFc7a6Rwfi3YQMRbDMau' },
    { name: 'Telegraph Ave.', artist: 'Childish Gambino', id: 'JBcgIMST8No', spotify: '3hyyG3Rm7DdmDwG2ZHfxFR' },
  ];
  const details = byId('radio-details');
  const toggle = byId('radio-toggle');
  const panel = byId('radio-panel');
  const frame = byId('radio-frame');
  const status = byId('radio-status');
  const source = byId('radio-source');
  const queue = byId('radio-queue');
  let index = 0;
  let player;
  let ready = false;
  let loading = false;
  let wantsPlayback = false;
  let usingSpotify = window.matchMedia('(max-width: 650px), (hover: none) and (pointer: coarse)').matches;

  const buttons = tracks.map((track, position) => {
    const button = document.createElement('button');
    button.className = 'button outline';
    button.type = 'button';
    button.textContent = track.name;
    button.onclick = () => select(position);
    queue.append(button);
    return button;
  });

  function updateTrack() {
    const track = tracks[index];
    byId('radio-track').textContent = `${track.name} · ${track.artist}`;
    source.href = usingSpotify
      ? `https://open.spotify.com/track/${track.spotify}`
      : `https://www.youtube.com/watch?v=${track.id}`;
    source.textContent = usingSpotify ? 'Abrir no Spotify' : 'Ouvir no YouTube';
    buttons.forEach((button, position) => button.setAttribute('aria-current', String(position === index)));
  }

  function showPlaying(playing) {
    const label = usingSpotify ? 'Abrir player do Spotify' : playing ? 'Pausar rádio' : 'Tocar rádio';
    toggle.setAttribute('aria-label', label);
    const icon = toggle.querySelector('i');
    icon.dataset.icon = playing ? 'pause' : 'play';
    icon.replaceChildren();
    addIcons(toggle);
  }

  function pause() {
    wantsPlayback = false;
    if (ready) player.pauseVideo();
    showPlaying(false);
  }

  function closePanel() {
    if (!usingSpotify) pause();
    panel.inert = true;
    panel.hidden = true;
    details.setAttribute('aria-expanded', 'false');
  }

  function onPlayerState(event) {
    if (usingSpotify) return;
    switch (event.data) {
      case YT.PlayerState.PLAYING:
        if (panel.hidden) {
          pause();
          break;
        }
        wantsPlayback = true;
        status.textContent = '';
        showPlaying(true);
        break;
      case YT.PlayerState.PAUSED:
        wantsPlayback = false;
        showPlaying(false);
        break;
      case YT.PlayerState.ENDED:
        if (!panel.hidden) select((index + 1) % tracks.length);
        break;
    }
  }

  function showSpotify() {
    const track = tracks[index];
    if (frame.firstElementChild?.dataset.track === track.spotify) return;
    const iframe = document.createElement('iframe');
    iframe.className = 'radio-spotify';
    iframe.dataset.track = track.spotify;
    iframe.src = `https://open.spotify.com/embed/track/${track.spotify}`;
    iframe.title = `${track.name} · ${track.artist} no Spotify`;
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    frame.replaceChildren(iframe);
    panel.classList.add('radio-panel--spotify');
    status.textContent = 'Toque no play do Spotify. Se o player mostrar uma prévia, use o link acima para ouvir a faixa completa.';
  }

  function useSpotify() {
    if (usingSpotify) return;
    usingSpotify = true;
    wantsPlayback = false;
    ready = false;
    loading = false;
    player?.destroy();
    player = undefined;
    frame.replaceChildren();
    updateTrack();
    showPlaying(false);
    if (!panel.hidden) showSpotify();
  }

  function openPanel() {
    panel.inert = false;
    panel.hidden = false;
    details.setAttribute('aria-expanded', 'true');
    if (usingSpotify) {
      showSpotify();
      return;
    }
    if (ready || loading) return;
    if (!/^https?:$/.test(location.protocol)) {
      useSpotify();
      return;
    }
    loading = true;
    status.textContent = 'Carregando a rádio…';
    const script = document.createElement('script');
    const timeout = setTimeout(unavailable, 12000);

    function unavailable() {
      clearTimeout(timeout);
      script.remove();
      useSpotify();
    }

    function createPlayer() {
      const iframe = document.createElement('iframe');
      const params = new URLSearchParams({ enablejsapi: '1', origin: location.origin, playsinline: '1', rel: '0' });
      iframe.src = `https://www.youtube.com/embed/${tracks[index].id}?${params}`;
      iframe.title = 'Reprodutor do YouTube da Rádio do amor';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.replaceChildren(iframe);
      player = new YT.Player(iframe, {
        events: {
          onReady: () => {
            if (usingSpotify) return;
            clearTimeout(timeout);
            loading = false;
            ready = true;
            status.textContent = '';
            if (wantsPlayback && !panel.hidden) player.loadVideoById(tracks[index].id);
            else player.cueVideoById(tracks[index].id);
          },
          onStateChange: onPlayerState,
          onAutoplayBlocked: () => {
            if (usingSpotify) return;
            wantsPlayback = false;
            showPlaying(false);
            status.textContent = 'Toque no botão de reprodução do YouTube para começar.';
          },
          onError: () => {
            clearTimeout(timeout);
            useSpotify();
          },
        },
      });
    }

    if (window.YT?.Player) {
      createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        if (script.isConnected && loading) createPlayer();
      };
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = unavailable;
      document.head.append(script);
    }
  }

  function select(position) {
    index = position;
    wantsPlayback = !usingSpotify;
    updateTrack();
    openPanel();
    if (ready) {
      status.textContent = '';
      player.loadVideoById(tracks[index].id);
    }
  }

  details.onclick = () => {
    if (panel.hidden) openPanel();
    else closePanel();
  };
  byId('radio-close').onclick = () => {
    closePanel();
    details.focus();
  };
  toggle.onclick = () => {
    if (usingSpotify) {
      openPanel();
      frame.firstElementChild?.focus();
    } else if (wantsPlayback) {
      pause();
    } else {
      wantsPlayback = true;
      openPanel();
      if (ready) player.playVideo();
    }
  };
  byId('radio-next').onclick = () => select((index + 1) % tracks.length);
  updateTrack();
  if (usingSpotify) showPlaying(false);
})();
