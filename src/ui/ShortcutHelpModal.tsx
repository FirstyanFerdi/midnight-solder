import { HelpCircle, Keyboard } from 'lucide-react';
import { ID_STRINGS } from '../i18n/id';
import type { GamePhase, KeyBindings } from '../types/game';
import { Badge, Button, KeyHint, Modal, Panel } from './kit';

interface ShortcutHelpModalProps {
  isOpen: boolean;
  phase: GamePhase;
  keyBindings: KeyBindings;
  onClose: () => void;
}

function fmtKey(key: string): string {
  return key === ' ' || key === 'Space' ? 'Spasi' : key.toUpperCase();
}

const CONTEXT_GUIDE: Record<GamePhase, { label: string; tips: string[] }> = {
  TITLE: {
    label: 'Layar Judul',
    tips: [
      'Pilih Lanjutkan Shift, Shift Harian/Mingguan, atau Mulai Shift Malam Baru.',
      'Buka ?ui=1 atau ?feel=1 lewat URL jika ingin mengecek galeri komponen UI.',
    ],
  },
  DAY_PHASE: {
    label: 'Keliling Gang (Siang Hari)',
    tips: [
      'Klik simpul lokasi pada peta gang — berkeliling tidak memakai slot, hanya aktivitas.',
      'Klik Langsung ke Sore kapan saja tanpa kehilangan progres apa pun.',
    ],
  },
  MORNING_PREP: {
    label: 'Meja Pagi (Persiapan Sore)',
    tips: [
      'Atur stok komponen di tab Stok & Pasar sebelum menekan Sakelar Buka Toko.',
      'Gunakan Ctrl+K untuk melompat cepat ke bagian Buku Teknisi mana saja.',
    ],
  },
  NIGHT_SHIFT: {
    label: 'Shift Malam (21:00–03:00)',
    tips: [
      'TAB berpindah antara Konter Depan dan Meja Kerja secara instan.',
      'Angka 1–6 memilih Obeng, Kuas, Multimeter, Solder, Sedot Timah, dan Kabel.',
      'R melakukan Uji Nyala setelah seluruh modul selesai; D pindah ke order berikutnya.',
    ],
  },
  DAILY_LEDGER: {
    label: 'Rekap Malam',
    tips: [
      'Periksa bintang malam, target terdekat, dan teaser cuaca besok sebelum lanjut.',
      'Tombol Simpan & Keluar selalu aman tanpa penalti absen.',
    ],
  },
  ENDING: {
    label: 'Penutup Cerita',
    tips: ['Kamu dapat menyimpan ekspor JSON atau melanjutkan ke Mode Santai / NG+.'],
  },
};

export function ShortcutHelpModal({
  isOpen,
  phase,
  keyBindings,
  onClose,
}: ShortcutHelpModalProps) {
  const ctx = CONTEXT_GUIDE[phase] ?? CONTEXT_GUIDE.TITLE;

  return (
    <Modal
      isOpen={isOpen}
      title={ID_STRINGS.uiShell.shortcutHelpTitle}
      subtitle="Referensi cepat keyboard, navigasi bertingkat, & tips fase aktif"
      size="lg"
      stackLevel={2}
      onClose={onClose}
      headerBadge={<Badge tone="info">?</Badge>}
      footer={
        <Button variant="primary" onClick={onClose}>
          Mengerti (Esc)
        </Button>
      }
    >
      <div className="space-y-4">
        <Panel
          variant="elevated"
          title={`Bantuan Kontekstual: ${ctx.label}`}
          headerActions={<HelpCircle className="w-5 h-5 ms-text-cyan" aria-hidden="true" />}
        >
          <ul className="space-y-1.5 ms-text-body ms-text-cream list-disc list-inside">
            {ctx.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </Panel>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Panel title="Pintasan Global">
            <div className="space-y-2.5">
              <KeyHint keys={['Ctrl', 'K']} label="Buka Lompat Cepat" />
              <KeyHint keys={['?']} label="Tampilkan Bantuan Pintasan Ini" />
              <KeyHint keys={['B']} label="Buka / Tutup Buku Teknisi" />
              <KeyHint keys={['M']} label="Bisu / Nyalakan Musik" />
              <KeyHint keys={['Esc']} label="Tutup modal lapisan teratas" />
              <KeyHint keys={[fmtKey(keyBindings.menu)]} label="Buka Pengaturan" />
            </div>
          </Panel>

          <Panel
            title="Operasi Bengkel & Mini-Game"
            headerActions={<Keyboard className="w-4 h-4 ms-text-amber" aria-hidden="true" />}
          >
            <div className="space-y-2.5">
              <KeyHint keys={[fmtKey(keyBindings.toggleView)]} label="Konter ↔ Meja Kerja" />
              <KeyHint keys={[fmtKey(keyBindings.pause)]} label="Jeda / Lanjut Waktu" />
              <KeyHint keys={['F']} label="Minum Kopi / Teh Fokus" />
              <KeyHint keys={['1–6']} label="Pilih Alat Bengkel" />
              <KeyHint keys={['R / D']} label="Uji Nyala / Order Berikutnya" />
              <KeyHint keys={['WASD / Q E']} label="Gerak & Putar di Mini-Game" />
            </div>
          </Panel>
        </div>
      </div>
    </Modal>
  );
}
