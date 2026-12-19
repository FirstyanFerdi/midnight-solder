import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { ArrowRight, Clock, Compass, Search } from 'lucide-react';
import { ID_STRINGS } from '../i18n/id';
import { Badge, Button, EmptyState, ListItem, Modal } from './kit';

export interface QuickJumpItem {
  id: string;
  label: string;
  category: string;
  keywords: string;
}

export const QUICK_JUMP_CATALOG: readonly QuickJumpItem[] = [
  { id: 'BOOK:TARGETS', label: 'Papan Target & Tangga Teknisi', category: 'Buku Teknisi', keywords: 'target tangga harian level' },
  { id: 'BOOK:MAIN', label: 'Tokoh Utama & Catatan Cerita', category: 'Buku Teknisi', keywords: 'tokoh sari hendra mira raka k' },
  { id: 'BOOK:MEMORIES', label: 'Album Kenangan Polaroid', category: 'Koleksi', keywords: 'kenangan foto polaroid album' },
  { id: 'BOOK:HEIRLOOMS', label: 'Progres Restorasi Pusaka', category: 'Koleksi', keywords: 'pusaka antik etalase kemilau' },
  { id: 'BOOK:COMMISSIONS', label: 'Riwayat Pesanan Khusus', category: 'Bengkel', keywords: 'pesanan commission brief' },
  { id: 'BOOK:TAPES', label: 'Koleksi Kaset Mixtape', category: 'Koleksi', keywords: 'kaset mixtape musik lagu' },
  { id: 'BOOK:LETTERS', label: 'Kotak Surat & Kartu Pos', category: 'Gang', keywords: 'surat pos kartu mail' },
  { id: 'BOOK:EVENTS', label: 'Kabar & Kejadian Gang', category: 'Gang', keywords: 'kejadian berita malam' },
  { id: 'BOOK:GANG_MAP', label: 'Peta Gang & Kehangatan Tetangga', category: 'Gang', keywords: 'peta lokasi hangat gang' },
  { id: 'BOOK:VENDORS', label: 'Kartu Pedagang Pasar Loak', category: 'Gang', keywords: 'pedagang pasar loak junk' },
  { id: 'BOOK:CASES', label: 'Berkas Gang (Kasus Misteri)', category: 'Detektif', keywords: 'kasus misteri bukti detektif' },
  { id: 'BOOK:DAY_PHASE', label: 'Rekap Keliling Siang', category: 'Gang', keywords: 'siang keliling lokasi' },
  { id: 'BOOK:LAYOUT', label: 'Ringkasan Denah & Sinergi', category: 'Bengkel', keywords: 'denah tata ruang furnitur' },
  { id: 'BOOK:EXAMS', label: 'Ujian Sertifikasi Teknisi', category: 'Bengkel', keywords: 'ujian sertifikat teguh gelar' },
  { id: 'BOOK:RESEARCH', label: 'Papan Riset, Skema & Eureka', category: 'Buku Teknisi', keywords: 'riset skema eksperimen eureka laras' },
  { id: 'BOOK:FESTIVALS', label: 'Festival Gang & Tugu Lampu', category: 'Gang', keywords: 'festival tugu lampu gotong royong pasar malam' },
  { id: 'BOOK:NIGHT_CLASS', label: 'Kelas Malam Warga & Dimas TA', category: 'Gang', keywords: 'kelas malam murid dimas sinta bayu nisa' },
  { id: 'BOOK:RIVAL', label: 'Lomba Servis Bang Jarot', category: 'Mode', keywords: 'jarot rival lomba' },
  { id: 'BOOK:EXHIBITION', label: 'Pameran Gang', category: 'Koleksi', keywords: 'pameran karya pita' },
  { id: 'BOOK:PHOTOS', label: 'Album Foto Bengkel', category: 'Koleksi', keywords: 'foto jepret' },
  { id: 'BOOK:NIGHT_GUESTS', label: 'Arsip Tamu Seberang (02:00)', category: 'Gang', keywords: 'seberang hantu jam 2' },
  { id: 'BOOK:RECORDS', label: 'Rekor Pribadi, Hantu & Rahasia', category: 'Rekor', keywords: 'rekor hantu ghost rahasia easter egg' },
  { id: 'BOOK:ACHIEVEMENTS', label: 'Lencana & Statistik Bengkel', category: 'Rekor', keywords: 'lencana pencapaian statistik' },
  { id: 'BOOK:OTHER_NIGHTS', label: 'Malam Lain (24 Skenario)', category: 'Mode', keywords: 'malam lain skenario tantangan' },
  { id: 'ACTION:RESEARCH', label: 'Buka Papan Riset & Skema', category: 'Bengkel', keywords: 'riset skema eksperimen eureka board' },
  { id: 'ACTION:FESTIVAL', label: 'Buka Papan Festival Gang', category: 'Gang', keywords: 'festival tugu gotong royong' },
  { id: 'ACTION:NIGHT_CLASS', label: 'Buka Kelas Malam Warga', category: 'Gang', keywords: 'kelas malam murid bimbingan' },
  { id: 'ACTION:SETTINGS', label: 'Pengaturan, Audio, UI & Save', category: 'Sistem', keywords: 'atur pengaturan suara aksesibilitas kepadatan skala' },
  { id: 'ACTION:PRACTICE', label: 'Ruang Latihan Mini-Game', category: 'Bengkel', keywords: 'latihan praktik modul' },
  { id: 'ACTION:SPEC', label: 'Pohon Spesialisasi Keahlian', category: 'Bengkel', keywords: 'spesialisasi keahlian poin' },
  { id: 'ACTION:DECOR', label: 'Dekorasi, Tema & Tata Ruang', category: 'Bengkel', keywords: 'dekor tema tata ruangan' },
  { id: 'ACTION:AMBIENCE', label: 'Panel Suasana Toko', category: 'Bengkel', keywords: 'suasana ambience nyaman' },
  { id: 'ACTION:SHORTCUTS', label: 'Papan Pintasan Keyboard (?)', category: 'Sistem', keywords: 'pintasan tombol shortcut bantuan' },
] as const;

interface QuickJumpPaletteProps {
  isOpen: boolean;
  recentIds: readonly string[];
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function QuickJumpPalette({
  isOpen,
  recentIds,
  onClose,
  onSelect,
}: QuickJumpPaletteProps) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setCursor(0);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const recentSet = new Set(recentIds);
      const recents = QUICK_JUMP_CATALOG.filter((it) => recentSet.has(it.id));
      const others = QUICK_JUMP_CATALOG.filter((it) => !recentSet.has(it.id));
      return [...recents, ...others].slice(0, 10);
    }
    return QUICK_JUMP_CATALOG.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.keywords.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query, recentIds]);

  const safeCursor = Math.min(cursor, Math.max(0, filtered.length - 1));

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(filtered.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && filtered[safeCursor]) {
      e.preventDefault();
      onSelect(filtered[safeCursor].id);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={ID_STRINGS.uiShell.quickJumpTrigger}
      subtitle="Ketik nama bab Buku Teknisi atau fitur bengkel, lalu tekan Enter"
      size="md"
      stackLevel={2}
      closeOnBackdrop
      onClose={onClose}
      footer={
        <Button variant="ghost" onClick={onClose}>
          Tutup (Esc)
        </Button>
      }
    >
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 ms-text-cyan absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Cari tujuan: kenangan, pusaka, pasar, pengaturan, target..."
            aria-label="Cari tujuan lompat cepat"
            className="ms-panel ms-9slice-inset w-full pl-9 pr-3 py-2 ms-text-body focus:outline-none"
          />
        </div>

        {recentIds.length > 0 && !query.trim() && (
          <div className="flex items-center gap-1.5 ms-text-caption font-mono ms-text-secondary">
            <Clock className="w-3.5 h-3.5 ms-text-amber" aria-hidden="true" />
            <span>Terakhir dibuka berada paling atas</span>
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            title="Tidak Ditemukan"
            hint="Coba kata kunci singkat seperti target, kaset, surat, atau atur."
          />
        ) : (
          <div className="space-y-2" role="listbox" aria-label="Hasil Lompat Cepat">
            {filtered.map((item, idx) => {
              const isRecent = recentIds.includes(item.id);
              return (
                <ListItem
                  key={item.id}
                  title={item.label}
                  subtitle={item.category}
                  active={idx === safeCursor}
                  leading={<Compass className="w-4 h-4 ms-text-amber" aria-hidden="true" />}
                  trailing={
                    <div className="flex items-center gap-2">
                      {isRecent && <Badge tone="info">Baru dibuka</Badge>}
                      <ArrowRight className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
                    </div>
                  }
                  onClick={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
