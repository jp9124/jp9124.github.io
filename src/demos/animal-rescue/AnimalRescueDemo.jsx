import { useMemo, useState } from 'react';
import './AnimalRescueDemo.css';
import {
  ANIMALS,
  ANIMAL_BY_ID,
  TASK_BY_ID,
  createDefaultTreatments,
  formatDuration,
  formatHour,
  formatScheduleCsv,
  formatScheduleIcs,
  formatScheduleText,
  partitionBackupSlot,
  runScheduler,
  suggestConflictFixes,
} from './schedulerEngine';

const ALL_HOURS = Array.from({ length: 24 }, (_, i) => i);

function getTomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AnimalRescueDemo({ portfolioTheme = 'light' }) {
  const [treatments, setTreatments] = useState(createDefaultTreatments);
  const [strategy, setStrategy] = useState('optimal');
  const [activeTab, setActiveTab] = useState('timeline');
  const [localDark, setLocalDark] = useState(portfolioTheme === 'dark');
  const [statusMessage, setStatusMessage] = useState(
    'Generated schedule using Optimal (Branch & Bound) solver.',
  );

  // Drag & drop state
  const [draggedTreatmentId, setDraggedTreatmentId] = useState(null);
  const [dropTargetHour, setDropTargetHour] = useState(null);
  const [pendingMove, setPendingMove] = useState(null);

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [draftHours, setDraftHours] = useState({});
  const [helpOpen, setHelpOpen] = useState(false);
  const [backupQueue, setBackupQueue] = useState([]);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const tomorrow = useMemo(getTomorrow, []);
  const dateLabel = useMemo(
    () =>
      tomorrow.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    [tomorrow],
  );
  const isoDate = useMemo(
    () =>
      `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`,
    [tomorrow],
  );

  const result = useMemo(
    () => runScheduler(ANIMALS, treatments, strategy),
    [treatments, strategy],
  );

  const conflictSuggestions = useMemo(() => {
    if (result.ok) return [];
    return suggestConflictFixes(
      ANIMALS,
      treatments,
      result.movableTreatmentIds,
      strategy,
      3,
    );
  }, [result, treatments, strategy]);

  const scheduleText = useMemo(
    () => (result.ok ? formatScheduleText(result.schedule, dateLabel) : ''),
    [result, dateLabel],
  );

  const openEditor = () => {
    const initial = {};
    for (const tr of treatments) initial[tr.id] = tr.startHour;
    setDraftHours(initial);
    setEditorOpen(true);
  };

  const handleSaveEditor = () => {
    const next = treatments.map((tr) => ({
      ...tr,
      startHour: draftHours[tr.id] ?? tr.startHour,
    }));
    setTreatments(next);
    setEditorOpen(false);
    const check = runScheduler(ANIMALS, next, strategy);
    if (check.ok) {
      setStatusMessage(
        `Updated treatment start hours — ${check.schedule.backupHours.length} backup ${check.schedule.backupHours.length === 1 ? 'hour' : 'hours'} required.`,
      );
      if (check.schedule.backupHours.length > 0) {
        setBackupQueue(check.schedule.backupHours);
      }
    } else {
      setStatusMessage('Conflict detected after editing treatment start hours.');
    }
  };

  const handleRegenerate = () => {
    const check = runScheduler(ANIMALS, treatments, strategy);
    if (check.ok) {
      setStatusMessage(
        `Schedule generated for ${dateLabel} (${strategy === 'optimal' ? 'Optimal' : 'Greedy'}).`,
      );
      if (check.schedule.backupHours.length > 0) {
        setBackupQueue(check.schedule.backupHours);
      }
    } else {
      setStatusMessage('Schedule could not be completed — see suggested fixes.');
    }
  };

  const handleSimulateConflict = () => {
    // Pack multiple 1-hour-window treatments into 10 PM so even backup (120 min) overflows
    const next = treatments.map((tr) => {
      if (tr.id === 15 || tr.id === 18 || tr.id === 19 || tr.id === 20) {
        return { ...tr, startHour: 22 };
      }
      return tr;
    });
    setTreatments(next);
    setStatusMessage('Simulated an overbooked 10 PM hour to demonstrate Conflict Resolver.');
  };

  const handleResetDemo = () => {
    setTreatments(createDefaultTreatments());
    setBackupQueue([]);
    setStatusMessage('Reset to default 15 animals and 29 medical treatments.');
  };

  const handleApplySuggestion = (suggestion) => {
    const next = treatments.map((tr) => {
      const move = suggestion.moves.find((m) => m.treatmentId === tr.id);
      return move ? { ...tr, startHour: move.toHour } : tr;
    });
    setTreatments(next);
    setStatusMessage(`Applied fix: ${suggestion.summary}`);
    const check = runScheduler(ANIMALS, next, strategy);
    if (check.ok && check.schedule.backupHours.length > 0) {
      setBackupQueue(check.schedule.backupHours);
    }
  };

  const handleDropOnHour = (targetHour) => {
    setDropTargetHour(null);
    if (draggedTreatmentId == null) return;
    const tr = treatments.find((t) => t.id === draggedTreatmentId);
    setDraggedTreatmentId(null);
    if (!tr || tr.startHour === targetHour) return;
    const animal = ANIMAL_BY_ID[tr.animalId];
    const taskDef = TASK_BY_ID[tr.taskId];
    setPendingMove({
      treatmentId: tr.id,
      label: `${taskDef.description} (${animal.nickname})`,
      fromHour: tr.startHour,
      toHour: targetHour,
    });
  };

  const confirmPendingMove = () => {
    if (!pendingMove) return;
    const next = treatments.map((tr) =>
      tr.id === pendingMove.treatmentId
        ? { ...tr, startHour: pendingMove.toHour }
        : tr,
    );
    setTreatments(next);
    setStatusMessage(
      `Rescheduled "${pendingMove.label}" from ${formatHour(pendingMove.fromHour)} to ${formatHour(pendingMove.toHour)}.`,
    );
    setPendingMove(null);
    const check = runScheduler(ANIMALS, next, strategy);
    if (check.ok && check.schedule.backupHours.length > 0) {
      setBackupQueue(check.schedule.backupHours);
    }
  };

  const handleExport = (fmt) => {
    setExportMenuOpen(false);
    if (!result.ok) return;
    if (fmt === 'txt') {
      downloadFile(`schedule_${isoDate}.txt`, scheduleText, 'text/plain');
      setStatusMessage(`Exported schedule_${isoDate}.txt`);
    } else if (fmt === 'csv') {
      downloadFile(
        `schedule_${isoDate}.csv`,
        formatScheduleCsv(result.schedule, isoDate),
        'text/csv',
      );
      setStatusMessage(`Exported schedule_${isoDate}.csv`);
    } else if (fmt === 'ics') {
      downloadFile(
        `schedule_${isoDate}.ics`,
        formatScheduleIcs(result.schedule, tomorrow),
        'text/calendar',
      );
      setStatusMessage(`Exported schedule_${isoDate}.ics`);
    }
  };

  const renderTrackBlocks = (entries, laneLabel) =>
    entries.map((entry) => {
      const widthPct = (entry.minutes / 60) * 100;
      const isMed = entry.category === 'MEDICAL';
      const cls =
        entry.category === 'MEDICAL'
          ? 'is-medical'
          : entry.category === 'FEEDING'
            ? 'is-feeding'
            : 'is-cleaning';
      const displayLabel =
        entry.minutes >= 20
          ? entry.label
          : entry.minutes >= 12
            ? entry.description
            : entry.animalNames;

      return (
        <div
          key={entry.uid}
          className={`ars-block ${cls}`}
          style={{ width: `${widthPct}%` }}
          draggable={isMed}
          onDragStart={() => {
            if (isMed && entry.treatmentId) {
              setDraggedTreatmentId(entry.treatmentId);
            }
          }}
          onDragEnd={() => {
            setDraggedTreatmentId(null);
            setDropTargetHour(null);
          }}
          title={`${entry.label} · ${entry.minutes} min · ${entry.category}${laneLabel ? ` (${laneLabel} volunteer)` : ''}${isMed ? ' — Drag to another hour to reschedule' : ''}`}
        >
          {displayLabel}
        </div>
      );
    });

  return (
    <div className={`ars-shell${localDark ? ' is-dark' : ''}`}>
      {/* ── Header ── */}
      <div className="ars-header">
        <div>
          <h2 className="ars-title">Daily Volunteer Schedule</h2>
          <p className="ars-subtitle">{dateLabel}</p>
        </div>

        <div className="ars-actions">
          <select
            aria-label="Scheduling strategy"
            className="ars-select"
            value={strategy}
            onChange={(e) => {
              setStrategy(e.target.value);
              setStatusMessage(
                `Switched solver to ${e.target.value === 'optimal' ? 'Optimal (Branch & Bound)' : 'Greedy (Fast)'}.`,
              );
            }}
          >
            <option value="optimal">Optimal (Branch &amp; Bound)</option>
            <option value="greedy">Greedy (Fast)</option>
          </select>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="ars-btn"
              disabled={!result.ok}
              onClick={() => setExportMenuOpen((v) => !v)}
            >
              Export ▾
            </button>
            {exportMenuOpen && result.ok && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 6px)',
                  zIndex: 20,
                  background: 'var(--ars-surface)',
                  border: '1px solid var(--ars-line)',
                  borderRadius: 10,
                  padding: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 160,
                  boxShadow: '0 12px 28px rgba(0,0,0,0.2)',
                }}
              >
                <button type="button" className="ars-btn" onClick={() => handleExport('txt')}>
                  Plain Text (.txt)
                </button>
                <button type="button" className="ars-btn" onClick={() => handleExport('csv')}>
                  Spreadsheet (.csv)
                </button>
                <button type="button" className="ars-btn" onClick={() => handleExport('ics')}>
                  Calendar (.ics)
                </button>
              </div>
            )}
          </div>

          <button type="button" className="ars-btn" onClick={openEditor}>
            Edit Treatment Start Hours
          </button>

          <button
            type="button"
            className="ars-btn ars-btn-primary"
            onClick={handleRegenerate}
          >
            Generate Tomorrow&apos;s Schedule
          </button>
        </div>
      </div>

      {/* ── KPI Summary Cards ── */}
      {result.ok && (
        <div className="ars-kpi-grid">
          <div className="ars-kpi-card" data-idx="0">
            <div className="ars-kpi-label">Work scheduled</div>
            <div className="ars-kpi-value">
              {formatDuration(result.schedule.workMinutes)}
            </div>
          </div>
          <div className="ars-kpi-card" data-idx="1">
            <div className="ars-kpi-label">Free time</div>
            <div className="ars-kpi-value">
              {formatDuration(result.schedule.freeMinutes)}
            </div>
          </div>
          <div className="ars-kpi-card" data-idx="2">
            <div className="ars-kpi-label">Full hours</div>
            <div className="ars-kpi-value">{result.schedule.fullHours}</div>
          </div>
          <div className="ars-kpi-card" data-idx="3">
            <div className="ars-kpi-label">Empty hours</div>
            <div className="ars-kpi-value">{result.schedule.emptyHours}</div>
          </div>
          <div className="ars-kpi-card" data-idx="4">
            <div className="ars-kpi-label">Backup hours</div>
            <div className="ars-kpi-value">
              {result.schedule.backupHours.length}
            </div>
          </div>
        </div>
      )}

      {/* ── Main Card (Timeline / Details OR Conflict View) ── */}
      <div className="ars-card">
        {!result.ok ? (
          <div className="ars-conflict-card">
            <h3 className="ars-conflict-title">
              Schedule could not be completed
            </h3>
            <div className="ars-conflict-box">{result.reason}</div>

            {conflictSuggestions.length > 0 && (
              <>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                  Suggested minimal fixes:
                </div>
                <div className="ars-suggestions">
                  {conflictSuggestions.map((s, idx) => (
                    <div key={idx} className="ars-suggestion-item">
                      <span>
                        <strong>{idx + 1}.</strong> {s.summary}
                      </span>
                      <button
                        type="button"
                        className="ars-btn ars-btn-primary"
                        onClick={() => handleApplySuggestion(s)}
                      >
                        Apply Fix &amp; Regenerate
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="ars-btn" onClick={openEditor}>
                Edit Treatment Start Hours
              </button>
              <button type="button" className="ars-btn" onClick={handleResetDemo}>
                Reset Default Treatments
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="ars-tabs-bar">
              <div className="ars-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'timeline'}
                  className={`ars-tab${activeTab === 'timeline' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('timeline')}
                >
                  Timeline
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'details'}
                  className={`ars-tab${activeTab === 'details' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('details')}
                >
                  Details
                </button>
              </div>
              <span className="ars-drag-hint">
                Tip: Drag any blue vet treatment block onto another hour to reschedule it.
              </span>
            </div>

            {activeTab === 'timeline' ? (
              <div className="ars-timeline-wrap">
                <div className="ars-legend-row">
                  <div className="ars-legend">
                    <span className="ars-legend-item">
                      <span className="ars-swatch" style={{ background: 'var(--ars-med-bg)' }} />
                      Vet treatment (draggable)
                    </span>
                    <span className="ars-legend-item">
                      <span className="ars-swatch" style={{ background: 'var(--ars-feed-bg)' }} />
                      Feeding
                    </span>
                    <span className="ars-legend-item">
                      <span className="ars-swatch" style={{ background: 'var(--ars-clean-bg)' }} />
                      Cage cleaning
                    </span>
                    <span className="ars-legend-item">
                      <span className="ars-swatch" style={{ background: 'var(--ars-free)', border: '1px solid var(--ars-line)' }} />
                      Free time
                    </span>
                  </div>
                </div>

                <div className="ars-axis-row">
                  <div />
                  <div className="ars-axis-ticks">
                    <span>0</span>
                    <span>15</span>
                    <span>30</span>
                    <span>45</span>
                    <span>60 min</span>
                  </div>
                  <div />
                </div>

                <div className="ars-rows">
                  {result.schedule.slots.map((slot) => {
                    const isDrop = dropTargetHour === slot.hour;
                    if (slot.backupRequired) {
                      const { main, backup, mainSum, backupSum } =
                        partitionBackupSlot(slot.entries);
                      const mainFree = 60 - mainSum;
                      const bakFree = 60 - backupSum;
                      return (
                        <div
                          key={slot.hour}
                          className={`ars-hour-row is-backup${isDrop ? ' is-drop-target' : ''}`}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropTargetHour(slot.hour);
                          }}
                          onDragLeave={() => setDropTargetHour(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDropOnHour(slot.hour);
                          }}
                        >
                          <div className="ars-hour-label">
                            {formatHour(slot.hour)}
                            <span className="ars-hour-sub">Main</span>
                            <span className="ars-hour-sub">Backup</span>
                          </div>
                          <div className="ars-lanes">
                            <div className="ars-track">
                              {renderTrackBlocks(main, 'Main')}
                            </div>
                            <div className="ars-track">
                              {renderTrackBlocks(backup, 'Backup')}
                            </div>
                          </div>
                          <div className="ars-status-col">
                            <span className="ars-pill is-backup">
                              Backup · {slot.usedMinutes}m
                            </span>
                            <span className="ars-pill is-free">
                              {mainFree + bakFree === 0
                                ? 'Both full'
                                : `${mainFree + bakFree}m free`}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    const free = 60 - slot.usedMinutes;
                    return (
                      <div
                        key={slot.hour}
                        className={`ars-hour-row${isDrop ? ' is-drop-target' : ''}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDropTargetHour(slot.hour);
                        }}
                        onDragLeave={() => setDropTargetHour(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropOnHour(slot.hour);
                        }}
                      >
                        <div className="ars-hour-label">
                          {formatHour(slot.hour)}
                        </div>
                        <div className="ars-track">
                          {renderTrackBlocks(slot.entries, null)}
                        </div>
                        <div className="ars-status-col">
                          <span
                            className={`ars-pill ${free === 0 ? 'is-full' : 'is-free'}`}
                          >
                            {free === 0 ? 'Full' : `${free} min free`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="ars-details-wrap">
                <div className="ars-details-toolbar">
                  <button
                    type="button"
                    className="ars-btn"
                    onClick={() => handleExport('txt')}
                  >
                    Download .txt
                  </button>
                  <button
                    type="button"
                    className="ars-btn"
                    onClick={() => handleExport('csv')}
                  >
                    Download .csv
                  </button>
                  <button
                    type="button"
                    className="ars-btn"
                    onClick={() => handleExport('ics')}
                  >
                    Download .ics
                  </button>
                </div>
                <pre className="ars-details-pre">{scheduleText}</pre>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="ars-footer">
        <span>{statusMessage}</span>
        <div className="ars-footer-actions">
          <button type="button" className="ars-btn" onClick={handleSimulateConflict}>
            Simulate Conflict
          </button>
          <button type="button" className="ars-btn" onClick={handleResetDemo}>
            Reset Demo
          </button>
          <button
            type="button"
            className="ars-btn"
            onClick={() => setLocalDark((d) => !d)}
          >
            {localDark ? 'Light Sanctuary' : 'Midnight Canopy'}
          </button>
          <button type="button" className="ars-btn" onClick={() => setHelpOpen(true)}>
            Help
          </button>
        </div>
      </div>

      {/* ── Edit Treatment Start Hours Modal ── */}
      {editorOpen && (
        <div className="ars-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Treatment Start Hours">
          <div className="ars-modal">
            <div className="ars-modal-header">
              <h3>Edit Treatment Start Hours</h3>
              <button type="button" className="ars-btn" onClick={() => setEditorOpen(false)}>
                Close
              </button>
            </div>
            <div className="ars-modal-body" style={{ padding: 0 }}>
              <table className="ars-table">
                <thead>
                  <tr>
                    <th>Animal</th>
                    <th>Species</th>
                    <th>Treatment</th>
                    <th>Min</th>
                    <th>Window</th>
                    <th>Start Hour</th>
                  </tr>
                </thead>
                <tbody>
                  {treatments.map((tr) => {
                    const animal = ANIMAL_BY_ID[tr.animalId];
                    const taskDef = TASK_BY_ID[tr.taskId];
                    const currentVal = draftHours[tr.id] ?? tr.startHour;
                    const isChanged = currentVal !== tr.startHour;
                    const isConflict =
                      !result.ok && result.movableTreatmentIds.includes(tr.id);
                    const windowText =
                      taskDef.maxWindow === 1
                        ? `Exactly ${formatHour(currentVal)}`
                        : `${formatHour(currentVal)} to ${formatHour(currentVal + taskDef.maxWindow)}`;
                    return (
                      <tr
                        key={tr.id}
                        className={
                          isChanged
                            ? 'is-changed'
                            : isConflict
                              ? 'is-conflict'
                              : undefined
                        }
                      >
                        <td>{animal.nickname}</td>
                        <td style={{ textTransform: 'capitalize' }}>{animal.species}</td>
                        <td>{taskDef.description}</td>
                        <td>{taskDef.duration}</td>
                        <td>{windowText}</td>
                        <td>
                          <select
                            className="ars-select"
                            value={currentVal}
                            onChange={(e) =>
                              setDraftHours((prev) => ({
                                ...prev,
                                [tr.id]: Number(e.target.value),
                              }))
                            }
                          >
                            {ALL_HOURS.map((h) => (
                              <option key={h} value={h}>
                                {formatHour(h)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="ars-modal-footer">
              <button type="button" className="ars-btn" onClick={() => setEditorOpen(false)}>
                Cancel
              </button>
              <button type="button" className="ars-btn ars-btn-primary" onClick={handleSaveEditor}>
                Save Changes &amp; Regenerate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Drag-and-Drop Confirmation Modal ── */}
      {pendingMove && (
        <div className="ars-modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm reschedule">
          <div className="ars-modal is-compact">
            <div className="ars-modal-header">
              <h3>Confirm Treatment Move</h3>
            </div>
            <div className="ars-modal-body">
              Reschedule <strong>{pendingMove.label}</strong> from{' '}
              <strong>{formatHour(pendingMove.fromHour)}</strong> to{' '}
              <strong>{formatHour(pendingMove.toHour)}</strong>?
            </div>
            <div className="ars-modal-footer">
              <button type="button" className="ars-btn" onClick={() => setPendingMove(null)}>
                Cancel
              </button>
              <button type="button" className="ars-btn ars-btn-primary" onClick={confirmPendingMove}>
                Move &amp; Regenerate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Backup Volunteer Confirmation Modal ── */}
      {backupQueue.length > 0 && (
        <div className="ars-modal-backdrop" role="dialog" aria-modal="true" aria-label="Backup volunteer confirmation">
          <div className="ars-modal is-compact">
            <div className="ars-modal-header">
              <h3>Backup Volunteer Required</h3>
            </div>
            <div className="ars-modal-body">
              <p>
                There is too much work at{' '}
                <strong>{formatHour(backupQueue[0])}</strong> for one volunteer.
              </p>
              <p style={{ marginTop: 10 }}>
                Please call the backup volunteer and ask them to work from{' '}
                <strong>{formatHour(backupQueue[0])}</strong> to{' '}
                <strong>{formatHour(backupQueue[0] + 1)}</strong>. Confirm below
                once you have called them.
              </p>
            </div>
            <div className="ars-modal-footer">
              <button
                type="button"
                className="ars-btn ars-btn-primary"
                onClick={() => setBackupQueue((q) => q.slice(1))}
              >
                I have called the backup volunteer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Help Modal ── */}
      {helpOpen && (
        <div className="ars-modal-backdrop" role="dialog" aria-modal="true" aria-label="How it works">
          <div className="ars-modal is-compact">
            <div className="ars-modal-header">
              <h3>How Animal Rescue Scheduler Works</h3>
              <button type="button" className="ars-btn" onClick={() => setHelpOpen(false)}>
                Close
              </button>
            </div>
            <div className="ars-modal-body">
              <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <li>
                  <strong>Generate:</strong> Combines 29 veterinary treatments,
                  species-specific feeding windows (nocturnal foxes, crepuscular
                  coyotes &amp; porcupines), and 15 cage cleanings into a 24-hour
                  volunteer plan using either the <em>Optimal (Branch &amp; Bound)</em>{' '}
                  or <em>Greedy</em> solver.
                </li>
                <li>
                  <strong>Drag &amp; Drop or Edit:</strong> Drag any blue vet
                  treatment block to another hour, or open{' '}
                  <em>Edit Treatment Start Hours</em> to adjust schedules and watch
                  backup volunteer lanes appear automatically when an hour exceeds
                  60 minutes.
                </li>
                <li>
                  <strong>Resolve Conflicts &amp; Export:</strong> Try{' '}
                  <em>Simulate Conflict</em> to see the Conflict Resolver compute
                  minimal 1- or 2-treatment shift fixes, or export the schedule as{' '}
                  <code>.txt</code>, <code>.csv</code>, or <code>.ics</code>.
                </li>
              </ol>
            </div>
            <div className="ars-modal-footer">
              <button type="button" className="ars-btn ars-btn-primary" onClick={() => setHelpOpen(false)}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
