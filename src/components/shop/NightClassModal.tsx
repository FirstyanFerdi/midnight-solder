import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Hammer,
  MessageCircle,
  Play,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { STUDENT_SPRITE_BY_ID } from '../../art/sprites/studentSprites';
import { NIGHT_CLASS_BALANCE } from '../../data/balance';
import { CLASS_STUDENTS, CLASS_STUDENTS_BY_ID } from '../../data/students';
import { canRunClassSessionToday, computeClassPassiveBonuses } from '../../engine/ClassEngine';
import { useGameStore } from '../../store/useGameStore';
import { ClassStudentId, MiniGameResult, RepairModule } from '../../types/game';
import {
  Badge,
  Button,
  KeyHint,
  Modal,
  Panel,
  ProgressBar,
  Tab,
  type TabItem,
} from '../../ui/kit';
import { SpriteIcon } from '../common/SpriteIcon';
import { getAllMiniGameDefinitions } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

export interface NightClassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ClassTabId = 'SESI' | 'PROYEK';

export function NightClassModal({ isOpen, onClose }: NightClassModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const classState = useGameStore((s) => s.classState);
  const internRecruited = useGameStore((s) => s.internState.recruited);
  const runNightClassSessionAction = useGameStore((s) => s.runNightClassSessionAction);
  const runStudentExamSimAction = useGameStore((s) => s.runStudentExamSimAction);

  const [tab, setTab] = useState<ClassTabId>('SESI');
  const [selectedStudentId, setSelectedStudentId] = useState<ClassStudentId>('stud_dimas');
  const [demoStudentId, setDemoStudentId] = useState<ClassStudentId | null>(null);
  const [lastSimNote, setLastSimNote] = useState<string | null>(null);

  const canSessionToday = canRunClassSessionToday(classState, day);
  const passiveBonuses = computeClassPassiveBonuses(classState);

  const selectedSpec = CLASS_STUDENTS_BY_ID[selectedStudentId] ?? CLASS_STUDENTS[0];
  const selectedEntry = classState.students[selectedSpec.id];
  const currentSessionIdx = Math.min(
    selectedSpec.guidanceSessions.length - 1,
    selectedEntry.approachesUsed.BIMBINGAN ?? 0
  );
  const currentGuidance = selectedSpec.guidanceSessions[currentSessionIdx];

  const demoSpec = demoStudentId ? CLASS_STUDENTS_BY_ID[demoStudentId] : null;
  const demoDef = useMemo(() => {
    if (!demoSpec) return null;
    return getAllMiniGameDefinitions().find((d) => d.id === demoSpec.demoModuleType) ?? null;
  }, [demoSpec]);

  const demoModule: RepairModule | null = useMemo(() => {
    if (!demoSpec) return null;
    return {
      id: `class_demo_${demoSpec.id}_d${day}`,
      label: `Demo Kelas · ${demoSpec.demoModuleLabel}`,
      type: demoSpec.demoModuleType,
      variant: 'CLASSIC',
      moduleSeed: seed + day * 89 + demoSpec.id.length * 31,
      position: { x: 50, y: 50 },
      requiredPart: demoSpec.demoModuleType === 'COMPONENT_SWAP' ? 'resistor' : undefined,
      difficulty: 1,
      isDiagnosed: true,
      isCompleted: false,
      accuracyScore: 0,
    };
  }, [day, demoSpec, seed]);

  if (!isOpen) return null;

  if (demoStudentId && demoDef && demoModule) {
    return (
      <MiniGameShell
        definition={demoDef}
        module={demoModule}
        isPractice={true}
        ghostEligible={false}
        onComplete={(res: MiniGameResult) => {
          runNightClassSessionAction({
            studentId: demoStudentId,
            approach: 'DEMONSTRASI',
            accuracy: res.accuracy,
          });
        }}
        onClose={() => setDemoStudentId(null)}
      />
    );
  }

  const tabs: TabItem<ClassTabId>[] = [
    {
      id: 'SESI',
      label: 'Kelas & Bimbingan',
      icon: <GraduationCap className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${classState.skilledCitizensCount}/${CLASS_STUDENTS.length} Lulus`,
    },
    {
      id: 'PROYEK',
      label: 'Proyek & Pajangan',
      icon: <Hammer className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${classState.studentProjectsCompleted.length}/${CLASS_STUDENTS.length}`,
    },
  ];

  const curActToShow =
    selectedSpec.arcActs[Math.max(0, Math.min(2, (selectedEntry.arcStage || 1) - 1))];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      stackLevel={1}
      title="Kelas Malam & Warga Terampil"
      subtitle="Bimbing warga secara santai (maks 1 sesi/malam · 0 kegagalan, murid tidak pernah mundur) · Dimas Asisten Kelas"
      headerBadge={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={canSessionToday ? 'success' : 'info'}>
            {canSessionToday ? '1 Sesi Siap' : 'Sesi Hari Ini Selesai'}
          </Badge>
          <Badge tone="warning" showSymbol={false}>
            Dimas TA Lv.{classState.dimasAssistantRank}
          </Badge>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex flex-wrap items-center gap-3">
            <KeyHint keys={['Tab']} label="Pilih Murid" />
            <KeyHint keys={['ESC']} label="Tutup" />
          </div>
          <Button variant="secondary" onClick={onClose}>
            Tutup Kelas
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Ringkasan Dimas Asisten & Bonus Pasif Terbatas */}
        <Panel variant="inset" className="p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="ms-text-body font-bold ms-text-cream">
                Dimas Asisten Pengajar ·{' '}
                <span className="ms-text-cyan">
                  {internRecruited
                    ? 'Penerus Magang Sore di Meja Kelas'
                    : 'Sukarelawan Pencatat Kelas'}
                </span>
              </p>
              <p className="ms-text-caption ms-text-secondary">
                Efek Kolektif Warga Terampil (Cap Keras +
                {Math.round(NIGHT_CLASS_BALANCE.maxPassiveBonusCap * 100)}%): Kesabaran +
                {Math.round(passiveBonuses.patienceBonus * 100)}% · XP +
                {Math.round(passiveBonuses.xpBonusRate * 100)}%
              </p>
            </div>
            <Badge tone="info" showSymbol={false}>
              Simulasi Lulus: {classState.examSimulationsPassed}
            </Badge>
          </div>
        </Panel>

        <Tab
          items={tabs}
          activeId={tab}
          ariaLabel="Bagian Kelas Malam"
          onSelect={setTab}
        />

        {/* TAB 1: SESI KELAS */}
        {tab === 'SESI' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Daftar 4 Murid */}
            <div className="space-y-2.5" role="list" aria-label="Daftar Murid Kelas Malam">
              {CLASS_STUDENTS.map((st) => {
                const entry = classState.students[st.id];
                const sprite = STUDENT_SPRITE_BY_ID[st.spriteId];
                const isSelected = st.id === selectedSpec.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setSelectedStudentId(st.id);
                      setLastSimNote(null);
                    }}
                    className={`w-full text-left p-3 ms-9slice-panel cursor-pointer flex items-center gap-3 ${
                      isSelected ? 'ms-tone-warning ring-2 ring-current' : 'ms-tone-muted'
                    }`}
                  >
                    {sprite && (
                      <div className="shrink-0 ms-9slice-panel ms-9slice-inset p-1 rounded">
                        <SpriteIcon sprite={sprite} scale={1} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="ms-text-body font-bold ms-text-cream truncate">
                          {st.name}
                        </span>
                        {entry.graduatedSkilledCitizen && (
                          <CheckCircle2 className="w-4 h-4 ms-text-cyan shrink-0" aria-label="Warga Terampil" />
                        )}
                      </div>
                      <p className="ms-text-caption ms-text-secondary truncate">{st.role}</p>
                      <ProgressBar
                        label={
                          entry.graduatedSkilledCitizen
                            ? st.skilledTitle
                            : `Kemahiran (${entry.skillPoints}/${NIGHT_CLASS_BALANCE.graduatedThresholdSkill})`
                        }
                        value={Math.min(NIGHT_CLASS_BALANCE.graduatedThresholdSkill, entry.skillPoints)}
                        max={NIGHT_CLASS_BALANCE.graduatedThresholdSkill}
                        tone={entry.graduatedSkilledCitizen ? 'success' : 'info'}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Detail & 3 Gaya Mengajar */}
            <div className="lg:col-span-2 space-y-3">
              <Panel variant="card" className="p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="ms-text-caption font-mono ms-text-cyan font-bold">
                      {selectedSpec.role} · Babak {selectedEntry.arcStage}/3
                    </p>
                    <h3 className="ms-text-heading ms-text-amber">{selectedSpec.name}</h3>
                    <p className="ms-text-caption ms-text-secondary">{selectedSpec.personality}</p>
                  </div>
                  <Badge tone={selectedEntry.graduatedSkilledCitizen ? 'success' : 'warning'}>
                    {selectedEntry.graduatedSkilledCitizen ? 'Warga Terampil' : 'Murid Aktif'}
                  </Badge>
                </div>

                {/* Babak cerita murid saat ini */}
                <Panel variant="inset" className="p-3 space-y-1">
                  <p className="ms-text-caption font-mono font-bold ms-text-amber">
                    {curActToShow.title}
                  </p>
                  <p className="ms-text-body ms-text-cream">{curActToShow.line}</p>
                  <p className="ms-text-caption ms-text-secondary">{curActToShow.reflection}</p>
                </Panel>

                {/* 3 Pendekatan Mengajar Seimbang */}
                <div className="space-y-2.5">
                  <p className="ms-text-caption font-mono font-bold ms-text-cyan">
                    Pilih 1 Pendekatan Sesi Malam Ini (15 menit santai):
                  </p>

                  {/* 1. Demonstrasi */}
                  <Panel variant="inset" className="p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 flex-1 min-w-48">
                      <p className="ms-text-body font-bold ms-text-cream flex items-center gap-1.5">
                        <Play className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />
                        <span>1. Demonstrasi Praktik: {selectedSpec.demoModuleLabel}</span>
                      </p>
                      <p className="ms-text-caption ms-text-secondary">
                        Tunjukkan langsung lewat mini-game singkat (+5 s/d +8 Kemahiran · +5 XP).
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      disabled={!canSessionToday}
                      onClick={() => setDemoStudentId(selectedSpec.id)}
                    >
                      Demonstrasikan
                    </Button>
                  </Panel>

                  {/* 2. Bimbingan Dialog */}
                  <Panel variant="inset" className="p-3 space-y-2">
                    <p className="ms-text-body font-bold ms-text-cream flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />
                      <span>2. Bimbingan Dialog Tenang</span>
                    </p>
                    <p className="ms-text-caption ms-text-cream">{currentGuidance.prompt}</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      {currentGuidance.choices.map((choice) => (
                        <Button
                          key={choice.id}
                          variant="secondary"
                          disabled={!canSessionToday}
                          className="flex-1 text-left justify-start"
                          onClick={() => {
                            runNightClassSessionAction({
                              studentId: selectedSpec.id,
                              approach: 'BIMBINGAN',
                              guidanceChoiceId: choice.id,
                            });
                            setLastSimNote(`${selectedSpec.name}: ${choice.studentReply}`);
                          }}
                        >
                          {choice.label}
                        </Button>
                      ))}
                    </div>
                  </Panel>

                  {/* 3. Proyek Kecil & Simulasi Ujian */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Panel variant="inset" className="p-3 flex flex-col justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="ms-text-body font-bold ms-text-cream flex items-center gap-1.5">
                          <Hammer className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />
                          <span>3. Proyek: {selectedSpec.project.title}</span>
                        </p>
                        <p className="ms-text-caption ms-text-secondary">
                          {selectedSpec.project.description}
                        </p>
                      </div>
                      <Button
                        variant="primary"
                        disabled={!canSessionToday}
                        onClick={() =>
                          runNightClassSessionAction({
                            studentId: selectedSpec.id,
                            approach: 'PROYEK_KECIL',
                          })
                        }
                      >
                        Kerjakan Bersama
                      </Button>
                    </Panel>

                    <Panel variant="inset" className="p-3 flex flex-col justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="ms-text-body font-bold ms-text-cream flex items-center gap-1.5">
                          <Award className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />
                          <span>Simulasi Ujian Murid</span>
                        </p>
                        <p className="ms-text-caption ms-text-secondary">
                          Fokus: {selectedSpec.examSimFocus} (Skor terbaik: {selectedEntry.examSimScore}/100).
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          const simRes = runStudentExamSimAction(selectedSpec.id);
                          if (simRes) setLastSimNote(simRes.summary);
                        }}
                      >
                        Uji Simulasi Santai
                      </Button>
                    </Panel>
                  </div>
                </div>

                {lastSimNote && (
                  <p aria-live="polite" className="ms-text-caption font-mono ms-text-amber">
                    {lastSimNote}
                  </p>
                )}
              </Panel>
            </div>
          </div>
        )}

        {/* TAB 2: PROYEK & PAJANGAN BERSAMA */}
        {tab === 'PROYEK' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CLASS_STUDENTS.map((st) => {
              const entry = classState.students[st.id];
              const done = Boolean(entry.projectCompletedId);
              return (
                <Panel key={st.id} variant={done ? 'card' : 'inset'} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="ms-text-body font-bold ms-text-amber flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{st.project.title}</span>
                    </span>
                    <Badge tone={done ? 'success' : 'disabled'}>
                      {done ? 'Terselesaikan' : 'Dalam Bimbingan'}
                    </Badge>
                  </div>
                  <p className="ms-text-caption ms-text-cream">
                    Karya bersama <strong>{st.name}</strong> — {st.project.description}
                  </p>
                  <p className="ms-text-caption ms-text-secondary flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{st.project.festivalTieIn}</span>
                  </p>
                </Panel>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
