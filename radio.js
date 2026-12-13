(() => {
  const tracks = [
    { name: 'obvious', artist: 'Ariana Grande', spotify: '0q85C1JiECyYIQthz1posA' },
    { name: 'pov', artist: 'Ariana Grande', spotify: '1bj8x3ERN9gSc2NfJIpc76' },
    { name: 'Moonlight', artist: 'Ariana Grande', spotify: '1qcJdr8TYuGjFhjRoYNC3e' },
    { name: 'supernatural', artist: 'Ariana Grande', spotify: '6ckwLnqxeNqahEXMpxojrz' },
    { name: 'Thinkin Bout You', artist: 'Frank Ocean', spotify: '7DfFc7a6Rwfi3YQMRbDMau' },
    { name: 'Telegraph Ave.', artist: 'Childish Gambino', spotify: '3hyyG3Rm7DdmDwG2ZHfxFR' },
  ];
  const details = byId('radio-details');
  const toggle = byId('radio-toggle');
  const panel = byId('radio-panel');
  const frame = byId('radio-frame');
  const status = byId('radio-status');
  const source = byId('radio-source');
  const queue = byId('radio-queue');
  let index = 0;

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
    source.href = `https://open.spotify.com/track/${track.spotify}`;
    buttons.forEach((button, position) => button.setAttribute('aria-current', String(position === index)));
  }

  function closePanel() {
    panel.inert = true;
    panel.hidden = true;
    details.setAttribute('aria-expanded', 'false');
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

  function openPanel() {
    panel.inert = false;
    panel.hidden = false;
    details.setAttribute('aria-expanded', 'true');
    showSpotify();
  }

  function select(position) {
    index = position;
    updateTrack();
    openPanel();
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
    openPanel();
    frame.firstElementChild.focus();
  };
  byId('radio-next').onclick = () => select((index + 1) % tracks.length);
  updateTrack();
})();
