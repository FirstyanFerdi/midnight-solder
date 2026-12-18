import {
  ComponentKey,
  CustomerTrait,
  DiagnosticGuessCategory,
  InterviewQuestionId,
  MiniGameType,
} from '../types/game';
import { DEVICES } from './devices';
import { StoryFlag, STORY_FLAGS } from './storyFlags';

export interface InterviewQuestionSpec {
  id: InterviewQuestionId;
  shortLabel: string;
  questionText: string;
}

export const INTERVIEW_QUESTIONS: readonly InterviewQuestionSpec[] = [
  {
    id: 'WHEN_BROKEN',
    shortLabel: 'Kapan rusak?',
    questionText: 'Sejak kapan alat ini mulai bertingkah aneh?',
  },
  {
    id: 'DROP_OR_WATER',
    shortLabel: 'Jatuh / Air?',
    questionText: 'Sempat kebanting atau kemasukan air hujan semalam?',
  },
  {
    id: 'SOUND_CLUE',
    shortLabel: 'Bunyi / Layar?',
    questionText: 'Waktu dinyalakan, bunyi atau tampilannya seperti apa?',
  },
  {
    id: 'BURNT_SMELL',
    shortLabel: 'Bau gosong?',
    questionText: 'Ada bau sangit, panas berlebih, atau letupan kecil?',
  },
  {
    id: 'LAST_USER',
    shortLabel: 'Pemakai terakhir?',
    questionText: 'Terakhir dipakai siapa sebelum mati total?',
  },
  {
    id: 'REPAIR_HISTORY',
    shortLabel: 'Riwayat servis?',
    questionText: 'Sebelumnya pernah dibuka sendiri atau disolder ulang?',
  },
];

export interface DiagnosticGuessSpec {
  id: DiagnosticGuessCategory;
  label: string;
  shortHint: string;
  preferredPart: ComponentKey;
}

export const GUESS_CATEGORIES: readonly DiagnosticGuessSpec[] = [
  {
    id: 'SOLDER_JOINT',
    label: 'Solder Retak / Pin Longgar',
    shortHint: 'Pin kaki longgar, solder dingin, atau titik panas reflow.',
    preferredPart: 'solderTin',
  },
  {
    id: 'COMPONENT_FAIL',
    label: 'Komponen Aus / Putus Nilai',
    shortHint: 'Resistor, kapasitor, baterai, atau IC mengalami kerusakan internal.',
    preferredPart: 'capacitor',
  },
  {
    id: 'TRACE_DAMAGE',
    label: 'Jalur PCB / Titik Mati',
    shortHint: 'Jalur tembaga terputus, korosi jalur, atau titik uji korslet.',
    preferredPart: 'copperWire',
  },
  {
    id: 'SIGNAL_DRIFT',
    label: 'Sinyal Bergeser / Tegangan',
    shortHint: 'Gelombang osilator, tuner radio, atau muatan tegangan melenceng.',
    preferredPart: 'capacitor',
  },
  {
    id: 'MECHANICAL_WEAR',
    label: 'Sabuk Karet / Roda Gigi',
    shortHint: 'Mekanik pemutar kendur, sabuk mulur, atau gigi selip.',
    preferredPart: 'batteryBelt',
  },
  {
    id: 'THERMAL_OPTIC',
    label: 'Tabung Pemanas / Lensa Optik',
    shortHint: 'Pemanasan tabung vakum tidak stabil atau permukaan optik berkerak.',
    preferredPart: 'solderTin',
  },
];

export interface TraitInterviewVoice {
  prefix: string;
  decoySuffix: string;
}

export const TRAIT_INTERVIEW_VOICES: Record<CustomerTrait | 'DEFAULT', TraitInterviewVoice> = {
  REWEL: {
    prefix: 'Begini ya, saya perhatikan betul-betul: ',
    decoySuffix: ' Pokoknya jangan sampai rusak dua kali deh.',
  },
  PEMALU: {
    prefix: 'Mmm... maaf kalau salah ingat, tapi ',
    decoySuffix: ' Maaf kalau cerita itu nggak nyambung ya...',
  },
  TUKANG_CERITA: {
    prefix: 'Wah, kebetulan ditanya! Jadi ceritanya begini—',
    decoySuffix: ' Eh malah kepanjangan cerita ya, hehe.',
  },
  TERBURU: {
    prefix: 'Singkatnya sih: ',
    decoySuffix: ' Udah gitu aja, kira-kira bisa beres malam ini?',
  },
  DERMAWAN: {
    prefix: 'Tenang aja Mas, ',
    decoySuffix: ' Kalau perlu ganti baru, saya tambahin ongkosnya kok.',
  },
  TELITI: {
    prefix: 'Dari catatan saya jam sembilan tadi: ',
    decoySuffix: ' Detail kecil begitu kadang suka lolos dari pengamatan.',
  },
  SANTAI: {
    prefix: 'Santai aja, seingatku ',
    decoySuffix: ' Lucu aja sih pas kejadiannya.',
  },
  NOSTALGIA: {
    prefix: 'Alat lama ini penuh kenangan, ',
    decoySuffix: ' Rasanya nggak rela kalau harus dibuang begitu saja.',
  },
  HEMAT: {
    prefix: 'Yang penting jangan mahal-mahal ya, soalnya ',
    decoySuffix: ' Mudah-mudahan cukup disambung tanpa beli banyak part.',
  },
  LOYAL: {
    prefix: 'Karena percaya sama bengkel sini, jujur saja ',
    decoySuffix: ' Saya cuma percaya tangan abang kalau urusan begini.',
  },
  DEFAULT: {
    prefix: '',
    decoySuffix: '',
  },
};

export interface MainCastInterviewHook {
  customerId: string;
  triggerQuestion: InterviewQuestionId;
  storyNodeId: string;
  flagUnlock: StoryFlag;
  extraNote: string;
}

export const MAIN_CAST_INTERVIEW_HOOKS: Record<string, MainCastInterviewHook> = {
  char_sari: {
    customerId: 'char_sari',
    triggerQuestion: 'LAST_USER',
    storyNodeId: 'interview_sari_detail',
    flagUnlock: STORY_FLAGS.SARI_EXTRA_INTERVIEW,
    extraNote: 'Ibu sempat titip salam dari bapak-bapak pos ronda depan.',
  },
  char_hendra: {
    customerId: 'char_hendra',
    triggerQuestion: 'REPAIR_HISTORY',
    storyNodeId: 'interview_hendra_detail',
    flagUnlock: STORY_FLAGS.HENDRA_EXTRA_INTERVIEW,
    extraNote: 'Di bagian dalam bodi masih ada stiker pudar jadwal siaran malam.',
  },
  char_mira: {
    customerId: 'char_mira',
    triggerQuestion: 'LAST_USER',
    storyNodeId: 'interview_mira_detail',
    flagUnlock: STORY_FLAGS.MIRA_EXTRA_INTERVIEW,
    extraNote: 'Sempat ketindih draft bab empat skripsi pas lagi lembur.',
  },
  char_raka: {
    customerId: 'char_raka',
    triggerQuestion: 'DROP_OR_WATER',
    storyNodeId: 'interview_raka_detail',
    flagUnlock: STORY_FLAGS.RAKA_EXTRA_INTERVIEW,
    extraNote: 'Kemarin sempat ikut naik ke menara pemancar pas gerimis mulai turun.',
  },
  char_k: {
    customerId: 'char_k',
    triggerQuestion: 'REPAIR_HISTORY',
    storyNodeId: 'interview_k_detail',
    flagUnlock: STORY_FLAGS.K_EXTRA_INTERVIEW,
    extraNote: 'Alat ini pernah beroperasi di luar area gang sebelum lampu jalan dipasang.',
  },
};

export interface DeviceInterviewQuestionTemplate {
  questionId: InterviewQuestionId;
  variants: readonly string[];
  isDecoy: boolean;
  hintedModuleType?: MiniGameType;
  hintedPart?: ComponentKey;
  hintText: string;
}

export type DeviceInterviewMap = Record<string, DeviceInterviewQuestionTemplate[]>;

const FUNNY_DECOY_POOL: readonly string[] = [
  'kemarin sempat dipakai mengganjal pintu warung supaya tidak membanting kena angin.',
  'adik keponakan mengira ini mesin kasir dan memencet semua tombol sambil berhitung.',
  'kucing tetangga sempat duduk di atasnya dua jam karena terasa hangat.',
  'sempat masuk tas belanja bersebelahan sama dua ikat kangkung dan tempe.',
  'pernah diajak ikut menonton bola sambil ditempeli stiker klub kesayangan.',
  'kemarin ditaruh di dekat kompor pas bikin mi instan, tapi cuma sebentar kok.',
];

function partLabelId(part: ComponentKey): string {
  switch (part) {
    case 'solderTin':
      return 'timah solder';
    case 'resistor':
      return 'resistor';
    case 'capacitor':
      return 'kapasitor';
    case 'copperWire':
      return 'kabel jumper';
    case 'icChip':
      return 'IC chip';
    case 'batteryBelt':
      return 'baterai / sabuk';
    case 'scrapPart':
      return 'komponen bekas';
  }
}

function moduleClueSentence(type: MiniGameType, part?: ComponentKey): {
  hintLine: string;
  soundLine: string;
  burnLine: string;
  historyLine: string;
} {
  const partTxt = part ? ` (${partLabelId(part)})` : '';
  switch (type) {
    case 'SOLDERING':
      return {
        hintLine: `Kalau digoyang pelan langsung putus-nyambung di titik pin${partTxt}.`,
        soundLine: `Kadang nyala terang sesaat lalu mati lagi jika solderan pin${partTxt} tersentuh.`,
        burnLine: `Di sekitar kaki pin${partTxt} sempat keluar percikan halus saat sakelar digeser.`,
        historyLine: `Solderan lamanya kelihatan retak melingkar pada pin${partTxt}.`,
      };
    case 'COMPONENT_SWAP':
      return {
        hintLine: `Salah satu komponen${partTxt} tampak menggelembung atau gosong di papan.`,
        soundLine: `Bunyi klik pelan terdengar dari bagian komponen${partTxt} lalu senyap.`,
        burnLine: `Bau sangit paling menyengat muncul dari badan komponen${partTxt}.`,
        historyLine: `Komponen penggantinya dulu sempat dipasang seadanya pakai${partTxt}.`,
      };
    case 'CIRCUIT_ROUTE':
      return {
        hintLine: `Ada jalur papan tembaga yang putus tipis dan perlu sambungan${partTxt}.`,
        soundLine: `Sinyal terputus di tengah jalan sebelum sempat mencapai ujung rangkaian.`,
        burnLine: `Ada garis bekas jalur terkelupas hitam di dekat konektor${partTxt}.`,
        historyLine: `Jalur PCB bagian tengah sempat disambung akal-akalan tanpa${partTxt}.`,
      };
    case 'OSCILLOSCOPE':
      return {
        hintLine: 'Frekuensi dan fase sinyalnya melenceng jauh dari nada seharusnya.',
        soundLine: 'Suara keluarnya mendengung berayun-ayun tidak pernah pas di titik jernih.',
        burnLine: 'Tidak ada bau hangus, hanya jarum sinyal bergoyang liar saat diputar.',
        historyLine: 'Setelan trimmer osilatornya pernah diputar paksa pakai obeng gepeng.',
      };
    case 'PROBE_HUNT':
      return {
        hintLine: `Beberapa titik uji PCB tampak mati sebelah dan harus dilacak satu per satu${partTxt}.`,
        soundLine: 'Sebagian tombol/indikator nyala normal, sisanya mati tanpa respons sama sekali.',
        burnLine: 'Ada dua titik pad tembaga yang warnanya kusam kehitaman.',
        historyLine: 'Belum sempat dilacak titik korsletnya karena multimeter pemilik rusak.',
      };
    case 'COLOR_CODE':
      return {
        hintLine: `Pita warna komponen${partTxt} memudar sehingga nilainya diragukan.`,
        soundLine: 'Tegangan terukur melonjak tidak wajar melewati komponen pengatur arus.',
        burnLine: 'Permukaan komponen sempat panas lalu cincin warnanya agak gelap.',
        historyLine: `Sempat mau diganti sendiri tapi bingung membaca urutan pita${partTxt}.`,
      };
    case 'FLOW_TILES':
      return {
        hintLine: `Arah aliran arus di keping jalur perlu ditata ulang tanpa menabrak area merah${partTxt}.`,
        soundLine: 'Lampu indikator daya berkedip pendek seperti arus berputar balik.',
        burnLine: 'Area samping jalur sumber sempat hangat sebelum listrik langsung putus.',
        historyLine: 'Konektor bloknya pernah diputar-putar saat membersihkan casing.',
      };
    case 'BELT_PULLEY':
      return {
        hintLine: `Putaran motor terdengar jalan tapi roda pemutarnya tidak ikut narik${partTxt}.`,
        soundLine: 'Terdengar bunyi desis karet selip atau decit pelan dari dalam mekanik.',
        burnLine: 'Tidak berbau gosong, hanya debu serpihan karet menempel di katrol.',
        historyLine: `Sabuk penggeraknya${partTxt} sudah longgar dan pernah diganti karet gelang.`,
      };
    case 'GEAR_MESH':
      return {
        hintLine: 'Roda gigi penggerak berbunyi kasar dan terkadang macet di tengah putaran.',
        soundLine: 'Terdengar bunyi tek-tek berulang saat mekanik mencoba memutar beban.',
        burnLine: 'Tidak ada bau terbakar, murni gesekan seret pada susunan roda gigi.',
        historyLine: 'Satu gigi plastik kecil pernah lepas lalu dipasang terbalik posisinya.',
      };
    case 'TUBE_WARMUP':
      return {
        hintLine: 'Tabung pemanas butuh waktu lama menyala lalu mati mendadak jika terlalu panas.',
        soundLine: 'Pijar filamennya berkedip oranye redup sebelum suara amplifier muncul.',
        burnLine: 'Hawa panas di ruang tabung terasa sangat menyengat dalam hitungan menit.',
        historyLine: 'Bias anoda dan pemanas tabung belum pernah dikalibrasi ulang.',
      };
    case 'DISCHARGE':
      return {
        hintLine: `Kapasitor tegangannya masih menyimpan muatan berlebih${partTxt} meski sudah dicabut.`,
        soundLine: 'Ada bunyi letikan statis tajam tiap bodi logamnya tersentuh.',
        burnLine: 'Tercium bau ozon tajam seperti habis ada percikan kapasitor penuh.',
        historyLine: 'Belum berani disentuh dalamnya karena sempat bikin kesetrum ringan.',
      };
    case 'TUNER_DIAL':
      return {
        hintLine: 'Jarum penala frekuensi bergeser terus dan siaran sulit mengunci bersih.',
        soundLine: 'Suara radio hanya berupa desis statis dan siaran samar yang hilang-timbul.',
        burnLine: 'Tidak ada bau hangus, murni penerimaan sinyal kabur dari frekuensi target.',
        historyLine: 'Kenop pencari stasiunnya pernah macet lalu dipaksa putar mentok.',
      };
    case 'REFLOW':
      return {
        hintLine: `Chip utama butuh pemanasan ulang merata${partTxt} agar kaki-kakinya menempel lagi.`,
        soundLine: 'Menyala normal saat dingin, lalu gambar/lampu kacau begitu mesin menghangat.',
        burnLine: 'Panas menumpuk di bawah lempengan pendingin chip utama.',
        historyLine: 'Pernah dipanasi pakai hairdryer di rumah sehingga timahnya kurang rata.',
      };
    case 'LENS_WIPE':
      return {
        hintLine: 'Kaca optiknya berkabut tipis dengan bercak jamur yang memudarkan cahaya.',
        soundLine: 'Mekanik lampu menyala normal, tetapi proyeksi cahayanya buram berawan.',
        burnLine: 'Debu lembap menempel tebal di bagian lensa dalam.',
        historyLine: 'Lama disimpan di lemari lembap tanpa kantong pengering silika.',
      };
    case 'TWEEZER_SALVAGE':
      return {
        hintLine: 'Di bagian baki dalam tercampur sisa komponen utuh dan remahan timah hangus.',
        soundLine: 'Ada bunyi gemerincing komponen kecil terlepas di dalam baki.',
        burnLine: 'Beberapa bagian sisa fluks gosong menempel di sekeliling pin.',
        historyLine: 'Barang pernah jatuh sehingga serpihan komponen berantakan di dalam.',
      };
    case 'RUST_SCRUB':
      return {
        hintLine: `Plat logam kontaknya berkerak karat tebal dan butuh digosok mengikuti serat${partTxt}.`,
        soundLine: 'Kontak mekaniknya berderik kesat saat digerakkan.',
        burnLine: 'Bukan bekas terbakar—permukaannya teroksidasi lembap berwarna cokelat karat.',
        historyLine: 'Lama tergeletak di gudang yang atapnya sering menetes saat hujan.',
      };
    case 'COIL_WINDING':
      return {
        hintLine: `Kumparan tembaga di dalamnya renggang atau putus dan harus digulung ulang${partTxt}.`,
        soundLine: 'Terdengar dengung magnet lemah dari arah lilitan kawat.',
        burnLine: 'Lapisan email pada kawat lilitan tampak kusam dan terkelupas tipis.',
        historyLine: 'Pernah digulung ulang terburu-buru sehingga lilitannya bertumpuk.',
      };
    case 'BREW':
      return {
        hintLine: 'Ketel pemanas butuh penyetelan suhu serta tuangan air hangat yang pas.',
        soundLine: 'Air mendidih tenang lalu sendok berdenting pelan di dinding gelas.',
        burnLine: 'Aroma kopi sangrai, melati, dan jahe bakar tanpa bau hangus.',
        historyLine: 'Ritual hangat sebelum menjaga konter tengah malam hujan.',
      };
    case 'SCAVENGE':
      return {
        hintLine: `Ada komponen kecil terselip di sudut tumpukan boks dan perlu dipindai pelan${partTxt}.`,
        soundLine: 'Terdengar bunyi gemerincing halus saat boks digoyang.',
        burnLine: 'Bau kardus kering dan sedikit debu sudut kios.',
        historyLine: 'Tumpukan barang simpanan warga yang masih menyimpan suku cadang utuh.',
      };
  }
}

function buildDeviceInterviewEntries(): DeviceInterviewMap {
  const map: DeviceInterviewMap = {};
  const deviceIds = Object.keys(DEVICES);

  deviceIds.forEach((deviceId, idx) => {
    const dev = DEVICES[deviceId];
    const mods = dev.modules;
    const modA = mods[0];
    const modB = mods[1] ?? mods[0];
    const modC = mods[2] ?? mods[0];
    const partA = modA.requiredPart ?? dev.estimatedParts[0];
    const partB = modB.requiredPart ?? dev.estimatedParts[1] ?? dev.estimatedParts[0];
    const partC = modC.requiredPart ?? dev.estimatedParts[dev.estimatedParts.length - 1];

    const clueA = moduleClueSentence(modA.type, partA);
    const clueB = moduleClueSentence(modB.type, partB);
    const clueC = moduleClueSentence(modC.type, partC);

    const decoy1 = FUNNY_DECOY_POOL[idx % FUNNY_DECOY_POOL.length];
    const decoy2 = FUNNY_DECOY_POOL[(idx + 3) % FUNNY_DECOY_POOL.length];

    map[deviceId] = [
      {
        questionId: 'WHEN_BROKEN',
        variants: [
          `Mulainya pas hujan deras dua malam lalu waktu ${dev.name.toLowerCase()} ini dinyalakan lama. ${clueA.hintLine}`,
          `Baru kemarin sore kerasa janggal; waktu dicoba lagi malah makin parah. ${clueA.hintLine}`,
        ],
        isDecoy: false,
        hintedModuleType: modA.type,
        hintedPart: partA,
        hintText: `Petunjuk ${modA.label}: ${clueA.hintLine}`,
      },
      {
        questionId: 'DROP_OR_WATER',
        variants: [
          `Sempat ketetesan gerimis dari atap teras, lalu langsung dimatikan. ${clueB.soundLine}`,
          `Kemarin agak kepentok meja kayu pas mati lampu mendadak. ${clueB.soundLine}`,
        ],
        isDecoy: false,
        hintedModuleType: modB.type,
        hintedPart: partB,
        hintText: `Petunjuk ${modB.label}: ${clueB.soundLine}`,
      },
      {
        questionId: 'SOUND_CLUE',
        variants: [
          `${dev.symptomText} Lebih jelasnya, ${clueC.soundLine.toLowerCase()}`,
          `Pas sakelar digeser, gejalanya persis begini: ${clueC.soundLine}`,
        ],
        isDecoy: false,
        hintedModuleType: modC.type,
        hintedPart: partC,
        hintText: `Petunjuk ${modC.label}: ${clueC.soundLine}`,
      },
      {
        questionId: 'BURNT_SMELL',
        variants: [
          clueB.burnLine,
          `Sempat dicek dengan hidung dari kisi udara—${clueB.burnLine.toLowerCase()}`,
        ],
        isDecoy: false,
        hintedModuleType: modB.type,
        hintedPart: partB,
        hintText: `Petunjuk panas/bau (${modB.label}): ${clueB.burnLine}`,
      },
      {
        questionId: 'LAST_USER',
        variants: [
          `Terakhir dipegang sebentar, dan ngakunya cuma ${decoy1}`,
          `Wah, sebelum masuk tas servis ini katanya ${decoy1}`,
        ],
        isDecoy: true,
        hintText: 'Cerita sampingan pemilik (bukan kerusakan langsung).',
      },
      {
        questionId: 'REPAIR_HISTORY',
        variants:
          idx % 2 === 0
            ? [
                clueA.historyLine,
                `Sebelum dibawa kemari, katanya sih ${decoy2}`,
              ]
            : [
                `Jujur aja belum pernah dibongkar, paling cuma ${decoy2}`,
                `Dulu sekali pernah coba dibersihkan kuas rias, selebihnya ${decoy2}`,
              ],
        isDecoy: idx % 2 !== 0,
        hintedModuleType: idx % 2 === 0 ? modA.type : undefined,
        hintedPart: idx % 2 === 0 ? partA : undefined,
        hintText:
          idx % 2 === 0
            ? `Riwayat komponen (${modA.label}): ${clueA.historyLine}`
            : 'Cerita lucu pemilik sebelum dibawa ke bengkel.',
      },
    ];
  });

  return map;
}

export const DEVICE_INTERVIEW_ENTRIES: DeviceInterviewMap = buildDeviceInterviewEntries();

export function validateInterviewsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const deviceId of Object.keys(DEVICES)) {
    const dev = DEVICES[deviceId];
    const entries = DEVICE_INTERVIEW_ENTRIES[deviceId];
    if (!entries || entries.length !== INTERVIEW_QUESTIONS.length) {
      errors.push(`Perangkat ${deviceId} tidak memiliki tepat 6 pertanyaan wawancara.`);
      continue;
    }

    const validModTypes = new Set<MiniGameType>(dev.modules.map((m) => m.type));
    const validParts = new Set<ComponentKey>(dev.estimatedParts);
    let realHintCount = 0;
    let decoyCount = 0;

    for (const item of entries) {
      if (item.variants.length === 0 || item.variants.some((v) => !v.trim())) {
        errors.push(`Teks jawaban kosong pada ${deviceId} / ${item.questionId}.`);
      }
      if (item.isDecoy) {
        decoyCount += 1;
      } else {
        realHintCount += 1;
        if (!item.hintedModuleType || !validModTypes.has(item.hintedModuleType)) {
          errors.push(
            `Petunjuk modul ${String(item.hintedModuleType)} pada ${deviceId}/${item.questionId} tidak ada di blueprint DEVICES.`
          );
        }
        if (item.hintedPart && !validParts.has(item.hintedPart)) {
          errors.push(
            `Petunjuk komponen ${String(item.hintedPart)} pada ${deviceId}/${item.questionId} tidak ada di estimatedParts.`
          );
        }
      }
    }

    if (realHintCount < 3) {
      errors.push(`Perangkat ${deviceId} memiliki kurang dari 3 petunjuk asli.`);
    }
    if (decoyCount < 1) {
      errors.push(`Perangkat ${deviceId} minimal harus memiliki 1 jawaban pengecoh lucu.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
