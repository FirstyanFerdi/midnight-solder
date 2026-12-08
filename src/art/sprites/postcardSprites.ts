export interface PostcardTemplate {
  id: string;
  title: string;
  skyTop: string;
  skyBottom: string;
  groundColor: string;
  accentColor: string;
  silhouette:
    | 'ALLEY_RAIN'
    | 'KEDAI_WARM'
    | 'RADIO_TOWER'
    | 'KOS_WINDOW'
    | 'PASAR_MALAM'
    | 'CAT_ROOF'
    | 'HARBOR_LAMP'
    | 'TRAIN_PASS'
    | 'CASSETTE_DESK'
    | 'NEON_PUDDLE'
    | 'WORKSHOP_DOOR'
    | 'FOG_TREES'
    | 'ANTENNA_SKY'
    | 'STAR_NIGHT';
  stampLabel: string;
  stampColor: string;
}

export const POSTCARD_TEMPLATES: readonly PostcardTemplate[] = [
  {
    id: 'pc_alley_rain',
    title: 'Gang Hujan Tengah Malam',
    skyTop: '#080B14',
    skyBottom: '#16253A',
    groundColor: '#121824',
    accentColor: '#4EF0D0',
    silhouette: 'ALLEY_RAIN',
    stampLabel: 'KOTA HUJAN',
    stampColor: '#4EF0D0',
  },
  {
    id: 'pc_kedai_sari',
    title: 'Lampu Hangat Kedai Sari',
    skyTop: '#1A1312',
    skyBottom: '#3B231A',
    groundColor: '#211510',
    accentColor: '#F5A623',
    silhouette: 'KEDAI_WARM',
    stampLabel: 'KOPI 24J',
    stampColor: '#F5A623',
  },
  {
    id: 'pc_radio_studio',
    title: 'Studio Piringan 84',
    skyTop: '#141728',
    skyBottom: '#2B2B45',
    groundColor: '#1B1A26',
    accentColor: '#EAE4D3',
    silhouette: 'RADIO_TOWER',
    stampLabel: 'FM 87.9',
    stampColor: '#EAE4D3',
  },
  {
    id: 'pc_kos_guitar',
    title: 'Jendela Kos & Senar Gitar',
    skyTop: '#1C142B',
    skyBottom: '#34244E',
    groundColor: '#1D182A',
    accentColor: '#C89CE8',
    silhouette: 'KOS_WINDOW',
    stampLabel: 'AKUSTIK',
    stampColor: '#C89CE8',
  },
  {
    id: 'pc_tower_raka',
    title: 'Menara Timur Selepas Badai',
    skyTop: '#09151C',
    skyBottom: '#173842',
    groundColor: '#0E2026',
    accentColor: '#F5A623',
    silhouette: 'ANTENNA_SKY',
    stampLabel: 'MENARA',
    stampColor: '#F5A623',
  },
  {
    id: 'pc_cat_roof',
    title: 'Siluet Baut di Atas Seng',
    skyTop: '#0F1423',
    skyBottom: '#1D2940',
    groundColor: '#131722',
    accentColor: '#F5D67B',
    silhouette: 'CAT_ROOF',
    stampLabel: 'MEONG',
    stampColor: '#F5D67B',
  },
  {
    id: 'pc_pasar_malam',
    title: 'Lampu Gantung Pasar Malam',
    skyTop: '#1D141F',
    skyBottom: '#422633',
    groundColor: '#22151B',
    accentColor: '#E05A47',
    silhouette: 'PASAR_MALAM',
    stampLabel: 'PASAR',
    stampColor: '#E05A47',
  },
  {
    id: 'pc_harbor_lamp',
    title: 'Dermaga Kabut Subuh',
    skyTop: '#0C1824',
    skyBottom: '#213D4D',
    groundColor: '#0E1F2A',
    accentColor: '#7AD6F0',
    silhouette: 'HARBOR_LAMP',
    stampLabel: 'DERMAGA',
    stampColor: '#7AD6F0',
  },
  {
    id: 'pc_train_pass',
    title: 'Rel Kereta Terakhir',
    skyTop: '#12131F',
    skyBottom: '#2A2C42',
    groundColor: '#161722',
    accentColor: '#F5A623',
    silhouette: 'TRAIN_PASS',
    stampLabel: 'STASIUN',
    stampColor: '#F5A623',
  },
  {
    id: 'pc_cassette_desk',
    title: 'Meja Kaset & Pena',
    skyTop: '#161B2C',
    skyBottom: '#233245',
    groundColor: '#121923',
    accentColor: '#4EF0D0',
    silhouette: 'CASSETTE_DESK',
    stampLabel: 'PITA',
    stampColor: '#4EF0D0',
  },
  {
    id: 'pc_neon_puddle',
    title: 'Pantulan Neon di Genangan',
    skyTop: '#090D18',
    skyBottom: '#1A2036',
    groundColor: '#101420',
    accentColor: '#8FD694',
    silhouette: 'NEON_PUDDLE',
    stampLabel: 'NEON',
    stampColor: '#8FD694',
  },
  {
    id: 'pc_workshop_door',
    title: 'Rolling Door Nomor 17',
    skyTop: '#101724',
    skyBottom: '#26333D',
    groundColor: '#181E24',
    accentColor: '#F5A623',
    silhouette: 'WORKSHOP_DOOR',
    stampLabel: 'BENGKEL',
    stampColor: '#F5A623',
  },
  {
    id: 'pc_fog_trees',
    title: 'Pepohonan Kabut Pagi',
    skyTop: '#132026',
    skyBottom: '#2A4248',
    groundColor: '#172824',
    accentColor: '#8FD694',
    silhouette: 'FOG_TREES',
    stampLabel: 'EMBUN',
    stampColor: '#8FD694',
  },
  {
    id: 'pc_star_night',
    title: 'Langit Bersih Setelah Hujan',
    skyTop: '#060913',
    skyBottom: '#131D38',
    groundColor: '#0D1220',
    accentColor: '#EAE4D3',
    silhouette: 'STAR_NIGHT',
    stampLabel: 'SUBUH',
    stampColor: '#EAE4D3',
  },
];

export const POSTCARD_TEMPLATES_BY_ID: Record<string, PostcardTemplate> =
  Object.fromEntries(POSTCARD_TEMPLATES.map((p) => [p.id, p]));

export function renderPostcardToCanvas(
  canvas: HTMLCanvasElement,
  templateId: string
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tpl =
    POSTCARD_TEMPLATES_BY_ID[templateId] ?? POSTCARD_TEMPLATES[0];
  const w = canvas.width;
  const h = canvas.height;

  // Langit dua lapis piksel
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  grad.addColorStop(0, tpl.skyTop);
  grad.addColorStop(1, tpl.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Tanah / atap
  ctx.fillStyle = tpl.groundColor;
  ctx.fillRect(0, Math.floor(h * 0.7), w, h);

  // Siluet piksel sederhana sesuai template
  ctx.fillStyle = '#080B14';
  if (tpl.silhouette === 'ALLEY_RAIN' || tpl.silhouette === 'WORKSHOP_DOOR') {
    ctx.fillRect(14, 24, 46, h * 0.48);
    ctx.fillRect(w - 64, 18, 50, h * 0.54);
    ctx.fillStyle = tpl.accentColor;
    ctx.fillRect(26, 44, 18, 12);
    ctx.fillRect(w - 50, 40, 22, 14);
  } else if (tpl.silhouette === 'KEDAI_WARM' || tpl.silhouette === 'PASAR_MALAM') {
    ctx.fillRect(28, 30, w - 56, h * 0.42);
    ctx.fillStyle = tpl.accentColor;
    for (let x = 38; x < w - 42; x += 22) {
      ctx.fillRect(x, 38, 12, 12);
    }
  } else if (tpl.silhouette === 'RADIO_TOWER' || tpl.silhouette === 'ANTENNA_SKY') {
    ctx.fillRect(Math.floor(w * 0.48), 14, 4, h * 0.58);
    ctx.fillRect(Math.floor(w * 0.42), 28, 28, 3);
    ctx.fillRect(Math.floor(w * 0.39), 42, 38, 3);
    ctx.fillStyle = tpl.accentColor;
    ctx.fillRect(Math.floor(w * 0.48) - 1, 10, 6, 6);
  } else if (tpl.silhouette === 'CAT_ROOF') {
    ctx.fillRect(72, 48, 24, 18);
    ctx.fillRect(74, 42, 6, 6);
    ctx.fillRect(88, 42, 6, 6);
    ctx.fillStyle = tpl.accentColor;
    ctx.fillRect(78, 52, 3, 3);
    ctx.fillRect(86, 52, 3, 3);
  } else {
    ctx.fillRect(22, 34, 62, h * 0.36);
    ctx.fillStyle = tpl.accentColor;
    ctx.fillRect(34, 44, 38, 16);
  }

  // Bingkai kartu pos & perangko kanan atas
  ctx.strokeStyle = '#EAE4D3';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  ctx.fillStyle = '#0F1423';
  ctx.fillRect(w - 52, 8, 44, 16);
  ctx.strokeStyle = tpl.stampColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(w - 52, 8, 44, 16);
  ctx.fillStyle = tpl.stampColor;
  ctx.font = 'bold 7px monospace';
  ctx.fillText(tpl.stampLabel.slice(0, 8), w - 49, 18);
}
