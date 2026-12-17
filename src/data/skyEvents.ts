import { SkyEventId } from '../types/game';

export interface SkyEventSpec {
  id: SkyEventId;
  name: string;
  subtitle: string;
  observationText: string;
  bautReaction: string;
  musicNote: string;
  photoTag: string;
  skyTintHex: string;
  accentHex: string;
  memoryId: string;
}

export const SKY_EVENTS_CATALOG: readonly SkyEventSpec[] = [
  {
    id: 'PELANGI_MALAM',
    name: 'Pelangi Malam Tipis',
    subtitle: 'Pembiasan tipis cahaya lampu merkuri jalanan',
    observationText:
      'Selepas gerimis mereda sebentar, lengkung pelangi pucat memantul samar di atas atap seng seberang.',
    bautReaction: 'Baut menegakkan telinga lalu menjilat kaca jendela seolah ikut melihat warna kuningnya.',
    musicNote: 'Nada Rhodes mengalir sedikit lebih cerah di balik rintik gerimis.',
    photoTag: 'pelangi_malam',
    skyTintHex: '#182A46',
    accentHex: '#4EF0D0',
    memoryId: 'mem_sky_01_pelangi',
  },
  {
    id: 'HUJAN_METEOR',
    name: 'Hujan Meteor Tenang',
    subtitle: 'Goresan cahaya hangat pelan melintas di balik awan tipis',
    observationText:
      'Dua tiga garis cahaya halus meluncur pelan tinggi di atas menara radio timur tepat pukul setengah satu.',
    bautReaction: 'Baut mendongak tenang dari bantal kotaknya, ekornya mengetuk meja satu kali.',
    musicNote: 'Lapisan melodi lo-fi mengambang lebih hening dan lega.',
    photoTag: 'hujan_meteor',
    skyTintHex: '#0F1830',
    accentHex: '#F5D67B',
    memoryId: 'mem_sky_02_meteor',
  },
  {
    id: 'GERHANA_BULAN',
    name: 'Gerhana Bulan Sabit',
    subtitle: 'Lingkar teduh di ufuk jendela atas bengkel',
    observationText:
      'Bulan sabit separuh redup tertutup bayangan tipis, membuat neon "WARUNG SARI" tampak lebih tajam.',
    bautReaction: 'Baut melingkar diam di samping stoples kapasitor sambil mendengkur berat.',
    musicNote: 'Progresi bass turun setengah tingkat menjadi lebih teduh.',
    photoTag: 'gerhana_bulan',
    skyTintHex: '#111322',
    accentHex: '#C8B8E8',
    memoryId: 'mem_sky_03_gerhana',
  },
  {
    id: 'KABUT_TEBAL',
    name: 'Kabut Tebal Pukul Dua',
    subtitle: 'Lapisan embun putih perak menyelimuti gang selatan',
    observationText:
      'Kabut rendah menyapu ujung aspal hingga hanya papan kedai Bu Sari dan lampu bengkel yang terlihat utuh.',
    bautReaction: 'Baut menempelkan hidungnya ke kaca dingin lalu bersin kecil sekali.',
    musicNote: 'Suara vinyl crackle melembut dan jarak ketukan terasa semakin akrab.',
    photoTag: 'kabut_tebal',
    skyTintHex: '#192935',
    accentHex: '#A6D9D5',
    memoryId: 'mem_sky_04_kabut',
  },
  {
    id: 'BULAN_MERAH',
    name: 'Bulan Pijar Merah Bata',
    subtitle: 'Cakram hangat berwarna tembaga di langit rendah',
    observationText:
      'Uap panas kota siang tadi menyisakan pantulan tembaga lembut pada bundaran bulan di antara atap.',
    bautReaction: 'Baut menguap lebar-lebar, tampak puas menghadap arah kaca selatan.',
    musicNote: 'Nada Rhodes membawa resonansi analog sehangat lampu pijar tua.',
    photoTag: 'bulan_merah',
    skyTintHex: '#251724',
    accentHex: '#E05A47',
    memoryId: 'mem_sky_05_bulan_merah',
  },
  {
    id: 'KUNANG_KUNANG',
    name: 'Kawanan Kunang-Kunang Gang',
    subtitle: 'Titik cahaya alami menari pelan di semak seberang jalan',
    observationText:
      'Beberapa titik pijar kuning pelan singgah di dekat saluran air bersih ujung pagar, menyapa balik neon konter.',
    bautReaction: 'Baut mengetuk kaca jendela dengan cakar empuk tanpa kuku sambil mengejar satu cahaya kuning.',
    musicNote: 'Pluck halus menyapa seolah berdialog dengan kerlip kunang-kunang.',
    photoTag: 'kunang_kunang',
    skyTintHex: '#14232A',
    accentHex: '#F5A623',
    memoryId: 'mem_sky_06_kunang',
  },
  {
    id: 'LANGIT_JINGGA',
    name: 'Langit Jingga Refleksi Kota',
    subtitle: 'Sisa pantulan lampu kota pada awan tinggi pascagerimis',
    observationText:
      'Awan tinggi memantulkan warna keemasan lembut yang membuat seluruh gang terasa masih pukul sembilan malam.',
    bautReaction: 'Baut meregangkan punggung panjang di atas bantalan koran.',
    musicNote: 'Ketukan drum mengayun hangat tanpa terburu-buru.',
    photoTag: 'langit_jingga',
    skyTintHex: '#2B1F27',
    accentHex: '#F5A623',
    memoryId: 'mem_sky_07_jingga',
  },
  {
    id: 'LAYANG_LAYANG',
    name: 'Layang-Layang Berlampung Anak Gang',
    subtitle: 'Satu lampu LED kecil nyangkut tenang di angin malam',
    observationText:
      'Seseorang memasang LED kancing di rangka layangan plastik yang melayang stabil tepat di samping menara Raka.',
    bautReaction: 'Baut memiringkan kepala 45 derajat mengamati titik hijau-kuning itu berayun.',
    musicNote: 'Nada melodi naik ringan membawa senyum kering di sela solderan.',
    photoTag: 'layang_malam',
    skyTintHex: '#122038',
    accentHex: '#4EF0D0',
    memoryId: 'mem_sky_08_layang',
  },
];

export const SKY_EVENTS_BY_ID: Record<SkyEventId, SkyEventSpec> = Object.fromEntries(
  SKY_EVENTS_CATALOG.map((e) => [e.id, e])
) as Record<SkyEventId, SkyEventSpec>;
