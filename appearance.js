(() => {
  const key = 'cantinho-aparencia';
  const themes = {
    rose: { accent: '#a32e50', background: '#f5dfe5', dark: false },
    ariana: { accent: '#efb9ee', background: '#452c55', dark: true },
    sky: { accent: '#235f78', background: '#dcecf4', dark: false },
  };
  const defaults = { theme: 'rose', font: 'original', size: 'normal', accent: '' };
  const fonts = ['original', 'classic', 'modern'];
  const sizes = ['normal', 'large', 'larger'];
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function readSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}') || {};
      return {
        theme: Object.hasOwn(themes, saved.theme) ? saved.theme : defaults.theme,
        font: fonts.includes(saved.font) ? saved.font : defaults.font,
        size: sizes.includes(saved.size) ? saved.size : defaults.size,
        accent: /^#[0-9a-f]{6}$/i.test(saved.accent) ? saved.accent : '',
      };
    } catch {
      return { ...defaults };
    }
  }

  let settings = readSettings();

  const channels = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
  function luminance(rgb) {
    const linear = rgb.map(value => {
      const unit = value / 255;
      return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  }

  function contrast(first, second) {
    const light = Math.max(first, second);
    const dark = Math.min(first, second);
    return (light + 0.05) / (dark + 0.05);
  }

  function readableAccent(hex, theme) {
    const rgb = channels(hex);
    const background = luminance(channels(theme.background));
    const target = theme.dark ? 255 : 0;
    for (let step = 0; step <= 20; step++) {
      const mix = rgb.map(channel => Math.round(channel + (target - channel) * step / 20));
      const value = luminance(mix);
      if (contrast(value, background) < 4.5) continue;
      return {
        color: '#' + mix.map(channel => channel.toString(16).padStart(2, '0')).join(''),
        text: contrast(value, 0) >= contrast(value, 1) ? '#000' : '#fff',
      };
    }
  }

  function apply() {
    root.dataset.theme = settings.theme;
    root.dataset.font = settings.font;
    root.dataset.size = settings.size;
    const accent = settings.accent && readableAccent(settings.accent, themes[settings.theme]);
    if (accent) {
      root.style.setProperty('--rose', accent.color);
      root.style.setProperty('--on-accent', accent.text);
    } else {
      root.style.removeProperty('--rose');
      root.style.removeProperty('--on-accent');
    }
    themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim();
  }

  function save() {
    apply();
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {
      // The current appearance still works if storage is unavailable.
    }
  }

  function openAppearance() {
    showModal(`<h2 id="modal-title">Aparência</h2>
      <div class="appearance-preview"><strong>Nosso Cantinho</strong><span>Meu lugar favorito é com você.</span></div>
      <form id="appearance-form" class="appearance-form">
        <fieldset>
          <legend>Tema</legend>
          <div class="theme-options">
            <label class="theme-choice"><input type="radio" name="theme" value="rose"><span aria-hidden="true" class="theme-swatch rose"></span>Rosa romântico</label>
            <label class="theme-choice"><input type="radio" name="theme" value="ariana"><span aria-hidden="true" class="theme-swatch ariana"></span>Ariana Grande</label>
            <label class="theme-choice"><input type="radio" name="theme" value="sky"><span aria-hidden="true" class="theme-swatch sky"></span>Céu azul</label>
          </div>
        </fieldset>
        <div class="appearance-fields">
          <div class="appearance-field"><label for="appearance-font">Fonte</label>
            <select id="appearance-font" name="font"><option value="original">Playfair e DM Sans</option><option value="classic">Georgia</option><option value="modern">DM Sans</option></select>
          </div>
          <div class="appearance-field"><label for="appearance-size">Tamanho do texto</label>
            <select id="appearance-size" name="size"><option value="normal">Padrão</option><option value="large">Grande</option><option value="larger">Maior</option></select>
          </div>
          <div class="appearance-field"><label for="appearance-accent">Cor de destaque</label><input id="appearance-accent" name="accent" type="color"></div>
        </div>
        <div class="appearance-actions">
          <button id="reset-appearance" type="button" class="button outline">Restaurar padrão</button>
        </div>
      </form>`);
    const form = byId('appearance-form');
    const accentInput = form.elements.namedItem('accent');
    function syncForm() {
      form.elements.namedItem('theme').value = settings.theme;
      form.elements.namedItem('font').value = settings.font;
      form.elements.namedItem('size').value = settings.size;
      accentInput.value = settings.accent || themes[settings.theme].accent;
    }
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('change', event => {
      const { name, value } = event.target;
      if (name === 'accent') return;
      settings[name] = value;
      if (name === 'theme') settings.accent = '';
      save();
      syncForm();
    });
    const updateAccent = () => {
      settings.accent = accentInput.value;
      save();
    };
    accentInput.addEventListener('input', updateAccent);
    accentInput.addEventListener('change', updateAccent);
    byId('reset-appearance').onclick = () => {
      settings = { ...defaults };
      save();
      syncForm();
    };
    syncForm();
  }

  apply();
  byId('appearance').onclick = openAppearance;
})();
