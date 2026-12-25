import { useEffect, useMemo, useRef, useState } from 'react';
import './SubwayScreenDemo.css';
import {
  LINES,
  NEWS_NOTICES,
  STATIONS,
  STATIONS_BY_LINE,
  WEATHER_PRESETS,
  composeAnnouncement,
  createInitialTrains,
  getEligibleAds,
  getTrainContext,
  stepTrains,
} from './subwayData';

const AD_DURATION_SEC = 10;
const MAP_DURATION_SEC = 5;

const ALERT_TEMPLATES = {
  none: null,
  advisory: {
    severity: 'warning',
    title: 'Minor Signal Delay',
    message: 'Expect 3–5 minute headway adjustments through the central transfer corridor.',
  },
  critical: {
    severity: 'critical',
    title: 'Emergency Service Hold',
    message: 'Trains holding at stations due to an operational incident. Listen for staff announcements.',
  },
};

function WeatherIcon({ type }) {
  if (type === 'sun') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="10" fill="#FFC83D" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="24"
            y1="4"
            x2="24"
            y2="9"
            stroke="#FFC83D"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
      </svg>
    );
  }
  if (type === 'rain') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M14 29h21a8 8 0 0 0 1-15.9A11 11 0 0 0 15 15a7 7 0 0 0-1 14z"
          fill="#DDE3EE"
        />
        <line x1="16" y1="34" x2="13" y2="42" stroke="#6FB7FF" strokeWidth="3" strokeLinecap="round" />
        <line x1="25" y1="34" x2="22" y2="42" stroke="#6FB7FF" strokeWidth="3" strokeLinecap="round" />
        <line x1="34" y1="34" x2="31" y2="42" stroke="#6FB7FF" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'snow') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M14 29h21a8 8 0 0 0 1-15.9A11 11 0 0 0 15 15a7 7 0 0 0-1 14z"
          fill="#DDE3EE"
        />
        <circle cx="16" cy="36" r="2.4" fill="#FFFFFF" />
        <circle cx="24" cy="40" r="2.4" fill="#FFFFFF" />
        <circle cx="32" cy="36" r="2.4" fill="#FFFFFF" />
      </svg>
    );
  }
  if (type === 'storm') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M14 28h21a8 8 0 0 0 1-15.9A11 11 0 0 0 15 14a7 7 0 0 0-1 14z"
          fill="#C9D3E3"
        />
        <polygon points="25,28 19,38 24,38 22,45 31,34 26,34" fill="#FFC83D" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M13 33h23a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 14.5 18 7.5 7.5 0 0 0 13 33z"
        fill="#DDE3EE"
      />
    </svg>
  );
}

function AdSlideView({ ad, slideElapsed, slideDuration }) {
  const isPdfPage2 = ad.kind === 'library-pdf' && slideElapsed >= slideDuration / 2;
  const pct = Math.min(100, (slideElapsed / slideDuration) * 100);

  return (
    <div className="ssp-ad-slide">
      {ad.kind === 'transit-pass' && (
        <div className="ssp-ad-visual ssp-ad-transit">
          <div className="ssp-ad-copy">
            <span className="ssp-ad-kicker">Metro Transit · All Lines</span>
            <h2 className="ssp-ad-headline">One pass. Three lines.</h2>
            <p className="ssp-ad-sub">Tap through every gate, all month long.</p>
            <p className="ssp-ad-detail">Reload online in seconds — unlimited rides across Red, Blue, and Green lines.</p>
          </div>
          <div className="ssp-pass-card">
            <span className="ssp-pass-badge">CITY X TRANSIT</span>
            <div>
              <div className="ssp-pass-title">MONTHLY PASS</div>
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>ALL ZONES · CONTACTLESS</div>
            </div>
          </div>
        </div>
      )}

      {ad.kind === 'farmers-market' && (
        <div className="ssp-ad-visual ssp-ad-market">
          <div className="ssp-ad-copy">
            <span className="ssp-ad-kicker">Geofenced · Near Riverside Station (B24)</span>
            <h2 className="ssp-ad-headline">Riverside Farmers Market</h2>
            <p className="ssp-ad-sub">Every Saturday, 8 am – 2 pm</p>
            <p className="ssp-ad-detail">Fresh local produce, baked goods, and flowers steps from Riverside Station.</p>
          </div>
          <div className="ssp-produce-cluster" aria-hidden="true">
            <div className="ssp-produce-dot" style={{ width: 64, height: 64, left: 10, top: 20, background: '#ef4444' }} />
            <div className="ssp-produce-dot" style={{ width: 58, height: 58, left: 60, top: 8, background: '#f97316' }} />
            <div className="ssp-produce-dot" style={{ width: 52, height: 52, left: 108, top: 34, background: '#facc15' }} />
            <div className="ssp-produce-dot" style={{ width: 60, height: 60, left: 32, top: 68, background: '#84cc16' }} />
            <div className="ssp-produce-dot" style={{ width: 48, height: 48, left: 86, top: 76, background: '#dc2626' }} />
          </div>
        </div>
      )}

      {ad.kind === 'library-pdf' && !isPdfPage2 && (
        <div className="ssp-ad-visual ssp-ad-library-p1">
          <div className="ssp-ad-copy" style={{ maxWidth: '80%' }}>
            <span className="ssp-ad-kicker">PDF Document · Page 1 of 2</span>
            <h2 className="ssp-ad-headline">Library Week</h2>
            <p className="ssp-ad-sub">Workshops · Author talks · Late-night reading room</p>
            <p className="ssp-ad-detail">City X Public Library, Central Square Station</p>
          </div>
        </div>
      )}

      {ad.kind === 'library-pdf' && isPdfPage2 && (
        <div className="ssp-ad-visual ssp-ad-library-p2">
          <div className="ssp-ad-copy" style={{ maxWidth: '88%' }}>
            <span className="ssp-ad-kicker" style={{ color: '#263480' }}>PDF Document · Page 2 of 2</span>
            <h2 className="ssp-ad-headline" style={{ color: '#131a4a', fontSize: 'clamp(20px, 2.5vw, 32px)' }}>
              This week&apos;s schedule
            </h2>
            <div className="ssp-library-list">
              <div>Mon — Coding for beginners, 6 pm</div>
              <div>Wed — Author talk: Riverstone stories, 7 pm</div>
              <div>Fri — Late-night reading room until midnight</div>
              <div>Sat — Kids&apos; story hour, 10 am</div>
            </div>
          </div>
        </div>
      )}

      {ad.kind === 'music-festival' && (
        <div className="ssp-ad-visual ssp-ad-festival">
          <div className="ssp-ad-copy">
            <span className="ssp-ad-kicker" style={{ color: '#fca5a5' }}>
              Video Ad · Geofenced Red Line
            </span>
            <h2 className="ssp-ad-headline">Maplewood Music Festival</h2>
            <p className="ssp-ad-sub">Three stages. One weekend.</p>
            <p className="ssp-ad-detail">Ride the Red Line directly to Maplewood Station (R01). Doors open 2 pm.</p>
          </div>
          <div className="ssp-eq-bars" aria-hidden="true">
            {[0.1, 0.4, 0.2, 0.65, 0.3, 0.8, 0.15].map((delay, i) => (
              <div
                key={i}
                className="ssp-eq-bar"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {ad.kind === 'bakery' && (
        <div className="ssp-ad-visual ssp-ad-bakery">
          <div className="ssp-ad-copy">
            <span className="ssp-ad-kicker">Hilltop Station · Local Partner</span>
            <h2 className="ssp-ad-headline">Hilltop Bakery</h2>
            <p className="ssp-ad-sub" style={{ color: '#451a03' }}>Warm bread, every morning.</p>
            <p className="ssp-ad-detail" style={{ color: '#fff', fontWeight: 700 }}>
              Show your transit pass: 10% off any loaf
            </p>
          </div>
          <div className="ssp-sourdough" aria-hidden="true" />
        </div>
      )}

      {ad.kind === 'text' && (
        <div className="ssp-ad-visual ssp-ad-text">
          <div className="ssp-ad-copy" style={{ maxWidth: '82%' }}>
            <span className="ssp-ad-kicker">Public Service Announcement</span>
            <h2 className="ssp-ad-headline">{ad.title}</h2>
            <div style={{ width: 96, height: 4, background: '#ffc83d', borderRadius: 2 }} />
            <p className="ssp-ad-detail">{ad.body}</p>
          </div>
        </div>
      )}

      <div className="ssp-ad-caption-wrap">
        <span className="ssp-ad-tag">AD · {ad.advertiser}</span>
        <div className="ssp-ad-caption">{ad.body}</div>
      </div>

      <div className="ssp-slide-progress">
        <div className="ssp-slide-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function NetworkMapView({
  trains,
  selectedTrainId,
  onSelectTrain,
  lastUpdated,
  slideElapsed,
  slideDuration,
  autoRotate,
}) {
  const ownTrain = trains.find((t) => t.number === selectedTrainId) || trains[0];
  const ownCtx = getTrainContext(ownTrain);

  // Project station coordinates (X: 0..1170, Y: 0..685) into SVG viewBox (0 0 1000 580)
  const project = (x, y) => ({
    px: 56 + (x / 1165) * 888,
    py: 68 + (y / 675) * 474,
  });

  // Group trains at same station so overlapping numbers offset cleanly
  const trainsByStation = useMemo(() => {
    const map = new Map();
    for (const t of trains) {
      const st = STATIONS_BY_LINE[t.line][t.index];
      const list = map.get(st.code) || [];
      list.push(t);
      map.set(st.code, list);
    }
    return map;
  }, [trains]);

  const ownPt = project(ownCtx.current.x, ownCtx.current.y);
  const nextPt = ownCtx.next ? project(ownCtx.next.x, ownCtx.next.y) : null;

  const terminals = [
    { st: STATIONS_BY_LINE.R[0], dx: 0, dy: -16 },
    { st: STATIONS_BY_LINE.R[STATIONS_BY_LINE.R.length - 1], dx: -28, dy: 20 },
    { st: STATIONS_BY_LINE.B[0], dx: 8, dy: 20 },
    { st: STATIONS_BY_LINE.B[STATIONS_BY_LINE.B.length - 1], dx: -36, dy: -14 },
    { st: STATIONS_BY_LINE.G[0], dx: 6, dy: -16 },
    { st: STATIONS_BY_LINE.G[STATIONS_BY_LINE.G.length - 1], dx: -66, dy: -16 },
  ];

  const pct = autoRotate ? Math.min(100, (slideElapsed / slideDuration) * 100) : 0;

  return (
    <div className="ssp-map-wrap">
      <div className="ssp-map-header">
        <span className="ssp-map-title">Network map</span>
        <span className="ssp-map-sub">
          You are on train {ownTrain.number} ({LINES[ownTrain.line].name} line, at{' '}
          {ownCtx.current.name}) · updated {lastUpdated}
        </span>
      </div>

      <svg
        className="ssp-map-svg"
        viewBox="0 0 1000 580"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Live subway network map showing Red, Blue, and Green lines and 12 trains"
      >
        {/* Polylines for all 3 lines */}
        {['R', 'G', 'B'].map((code) => {
          const pts = STATIONS_BY_LINE[code]
            .map((s) => {
              const { px, py } = project(s.x, s.y);
              return `${px.toFixed(1)},${py.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polyline
              key={code}
              points={pts}
              fill="none"
              stroke={LINES[code].color}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Regular stations */}
        {STATIONS.filter((s) => s.transfers.length === 0).map((s) => {
          const { px, py } = project(s.x, s.y);
          return (
            <circle
              key={s.code}
              cx={px}
              cy={py}
              r="4.2"
              fill="#0B1220"
              stroke={LINES[s.line].color}
              strokeWidth="2.1"
            >
              <title>{`${s.name} (${s.code})`}</title>
            </circle>
          );
        })}

        {/* Interchange hubs */}
        {['R22', 'R23', 'R24', 'R25'].map((code) => {
          const s = STATIONS.find((st) => st.code === code);
          const { px, py } = project(s.x, s.y);
          return (
            <circle
              key={code}
              cx={px}
              cy={py}
              r="7.5"
              fill="#FFFFFF"
              stroke="#0B1220"
              strokeWidth="2.4"
            >
              <title>{`${s.name} (Transfer Hub)`}</title>
            </circle>
          );
        })}

        {/* Terminal labels */}
        {terminals.map(({ st, dx, dy }) => {
          const { px, py } = project(st.x, st.y);
          return (
            <text
              key={st.code}
              x={px + dx}
              y={py + dy}
              fill="#95A3BD"
              fontSize="12"
              fontWeight="600"
            >
              {st.shortName}
            </text>
          );
        })}

        {/* Next stop label */}
        {nextPt && (
          <g transform={`translate(${nextPt.px + 10}, ${nextPt.py - 16})`}>
            <rect x="-4" y="-12" width={ownCtx.next.shortName.length * 7 + 46} height="17" rx="3" fill="rgba(11,18,32,0.82)" />
            <text x="0" y="0" fill="#F2F5FA" fontSize="11.5" fontWeight="700">
              Next: {ownCtx.next.shortName}
            </text>
          </g>
        )}

        {/* You are here label */}
        <g transform={`translate(${ownPt.px - 42}, ${ownPt.py + 28})`}>
          <rect x="-5" y="-12" width="84" height="17" rx="3" fill="rgba(11,18,32,0.84)" />
          <text x="0" y="0" fill="#FFC83D" fontSize="11.5" fontWeight="800">
            You are here
          </text>
        </g>

        {/* All 12 live trains */}
        {trains.map((t) => {
          const st = STATIONS_BY_LINE[t.line][t.index];
          const stack = trainsByStation.get(st.code) || [t];
          const stackIdx = stack.findIndex((item) => item.number === t.number);
          const offset = (stackIdx - (stack.length - 1) / 2) * 14;
          const { px, py } = project(st.x, st.y);
          const cx = px + offset;
          const cy = py - offset * 0.5;
          const isOwn = t.number === selectedTrainId;

          return (
            <g
              key={t.number}
              className="ssp-train-dot"
              onClick={() => onSelectTrain(t.number)}
            >
              <title>{`Train ${t.number} (${LINES[t.line].name} Line) — ${st.name}. Click to board.`}</title>
              {isOwn && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="14"
                  fill="none"
                  stroke="#FFC83D"
                  strokeWidth="2.5"
                  className="ssp-train-pulse"
                />
              )}
              {t.delayed && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="15"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.2"
                  strokeDasharray="4 3"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isOwn ? '11.5' : '9.5'}
                fill={LINES[t.line].color}
                stroke={isOwn ? '#FFC83D' : '#FFFFFF'}
                strokeWidth={isOwn ? '2.8' : '2'}
              />
              <text
                x={cx}
                y={cy + 3.6}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={isOwn ? '11' : '10'}
                fontWeight="800"
                pointerEvents="none"
              >
                {t.number}
              </text>
            </g>
          );
        })}
      </svg>

      {autoRotate && (
        <div className="ssp-slide-progress">
          <div className="ssp-slide-progress-fill" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export default function SubwayScreenDemo() {
  const [trains, setTrains] = useState(createInitialTrains);
  const [selectedTrainId, setSelectedTrainId] = useState(7);
  const [tick, setTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1); // 1x = 4s, 2x = 2s, 4x = 1s
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'ad'
  const [adIndex, setAdIndex] = useState(0);
  const [slideElapsed, setSlideElapsed] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [weatherId, setWeatherId] = useState('calgary');
  const [alertKey, setAlertKey] = useState('none');
  const [alertScope, setAlertScope] = useState('ALL');
  const [impressions, setImpressions] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const lastSpokenRef = useRef('');

  const selectedTrain = useMemo(
    () => trains.find((t) => t.number === selectedTrainId) || trains[0],
    [trains, selectedTrainId],
  );
  const trainCtx = useMemo(() => getTrainContext(selectedTrain), [selectedTrain]);
  const announcement = useMemo(
    () => composeAnnouncement(selectedTrain, trainCtx),
    [selectedTrain, trainCtx],
  );
  const eligibleAds = useMemo(
    () => getEligibleAds(selectedTrain, trainCtx),
    [selectedTrain, trainCtx],
  );
  const currentAd = eligibleAds[adIndex % eligibleAds.length] || eligibleAds[0];
  const weather = useMemo(
    () => WEATHER_PRESETS.find((w) => w.id === weatherId) || WEATHER_PRESETS[0],
    [weatherId],
  );

  // Live clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Train movement timer
  useEffect(() => {
    if (!isPlaying) return undefined;
    const ms = Math.round(4000 / speed);
    const id = window.setInterval(() => {
      setTick((prevTick) => {
        const nextTick = prevTick + 1;
        setTrains((prevTrains) => stepTrains(prevTrains, nextTick));
        return nextTick;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [isPlaying, speed]);

  // Slide rotation timer (10s Ad <-> 5s Network Map)
  useEffect(() => {
    if (!autoRotate) return undefined;
    const id = window.setInterval(() => {
      setSlideElapsed((prev) => {
        const next = prev + 0.25;
        const limit = viewMode === 'map' ? MAP_DURATION_SEC : AD_DURATION_SEC;
        if (next >= limit) {
          if (viewMode === 'map') {
            setViewMode('ad');
            setImpressions((c) => c + 1);
          } else {
            setViewMode('map');
            setAdIndex((i) => i + 1);
          }
          return 0;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [autoRotate, viewMode]);

  // Optional Web Speech API TTS
  const speakText = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore browser speech synthesis errors
    }
  };

  useEffect(() => {
    if (!ttsEnabled) return;
    if (lastSpokenRef.current !== announcement) {
      lastSpokenRef.current = announcement;
      speakText(announcement);
    }
  }, [announcement, ttsEnabled]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStepOnce = () => {
    setTick((prevTick) => {
      const nextTick = prevTick + 1;
      setTrains((prevTrains) => stepTrains(prevTrains, nextTick));
      return nextTick;
    });
  };

  const handleJumpMap = () => {
    setViewMode('map');
    setSlideElapsed(0);
  };

  const handleNextAd = () => {
    setViewMode('ad');
    setAdIndex((i) => i + 1);
    setSlideElapsed(0);
    setImpressions((c) => c + 1);
  };

  const activeAlert =
    alertKey !== 'none' &&
    (alertScope === 'ALL' || alertScope === selectedTrain.line)
      ? ALERT_TEMPLATES[alertKey]
      : null;

  const lineInfo = LINES[selectedTrain.line];
  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?[AP]M$/i, '');
  const updatedStr = now.toTimeString().slice(0, 8);
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Track slots: [0: PREVIOUS, 1: NOW, 2..5: upcoming]
  const slots = [
    trainCtx.previous ? { role: 'prev', station: trainCtx.previous } : null,
    { role: 'now', station: trainCtx.current },
    ...trainCtx.upcoming.slice(0, 4).map((u, idx) => ({
      role: idx === 0 ? 'next' : 'upcoming',
      station: u.station,
      etaMinutes: u.etaMinutes,
    })),
  ];
  while (slots.length < 6) slots.push(null);

  const remainingSegments = Math.max(0, trainCtx.upcoming.length);
  const remainingWidthPct = (remainingSegments / 6) * 100;

  return (
    <div className="ssp-page">
      {/* ── 16:9 Subway Display Screen ── */}
      <div className="ssp-stage-wrap" aria-label="Subway Screen Plus live display">
        {/* Top Row */}
        <div className="ssp-top-row">
          <div className="ssp-main-stage">
            {viewMode === 'map' ? (
              <NetworkMapView
                trains={trains}
                selectedTrainId={selectedTrainId}
                onSelectTrain={(num) => setSelectedTrainId(num)}
                lastUpdated={updatedStr}
                slideElapsed={slideElapsed}
                slideDuration={MAP_DURATION_SEC}
                autoRotate={autoRotate}
              />
            ) : (
              <AdSlideView
                ad={currentAd}
                slideElapsed={slideElapsed}
                slideDuration={AD_DURATION_SEC}
              />
            )}

            {activeAlert && (
              <div
                className={`ssp-alert-overlay is-${activeAlert.severity}`}
                role="alert"
              >
                <span className="ssp-alert-pill">
                  {activeAlert.severity === 'critical' ? 'SERVICE ALERT' : 'ADVISORY'}
                </span>
                <div className="ssp-alert-text">
                  <strong>{activeAlert.title}</strong>
                  <span>{activeAlert.message}</span>
                </div>
              </div>
            )}
          </div>

          {/* Clock & Weather Sidebar */}
          <aside className="ssp-weather-panel" aria-label="Clock and weather">
            <div className="ssp-clock-block">
              <div className="ssp-clock-time">{timeStr}</div>
              <div className="ssp-clock-date">{dateStr}</div>
            </div>
            <div className="ssp-weather-body">
              <div>
                <div className="ssp-weather-city">{weather.city}</div>
                <div className="ssp-weather-hero">
                  <WeatherIcon type={weather.icon} />
                  <span className="ssp-weather-temp">{weather.temp}°</span>
                </div>
                <div className="ssp-weather-cond">{weather.condition}</div>
                <div className="ssp-weather-meta">
                  <span>Feels like {weather.feelsLike}°C</span>
                  <span>Humidity {weather.humidity}%</span>
                  <span>Wind {weather.wind}</span>
                </div>
              </div>
              <div className="ssp-weather-updated">
                Updated {now.toTimeString().slice(0, 5)} · wttr.in
              </div>
            </div>
          </aside>
        </div>

        {/* News Ticker Band */}
        <div className="ssp-news-band" aria-label="Transit news ticker">
          <div className="ssp-news-label">
            <span className="ssp-news-label-main">NEWS</span>
            <span className="ssp-news-label-city">{weather.newsFilter}</span>
          </div>
          <div className="ssp-news-track">
            <div className={`ssp-news-marquee${isPlaying ? '' : ' is-paused'}`}>
              {[0, 1].map((dup) => (
                <span key={dup}>
                  {NEWS_NOTICES.map((item, idx) => (
                    <span key={`${dup}-${idx}`}>
                      {item.title}
                      <span className="ssp-news-src">({item.source})</span>
                      <span className="ssp-news-sep">●</span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Route Strip */}
        <div className="ssp-route-section" aria-label="Route progress strip">
          <div className="ssp-route-header">
            <span
              className="ssp-line-badge"
              style={{ backgroundColor: lineInfo.color }}
            >
              {lineInfo.upper} LINE · TRAIN {selectedTrain.number}
            </span>
            <span className="ssp-route-towards">
              Towards <strong>{trainCtx.destination.name}</strong>
            </span>
            {selectedTrain.delayed && (
              <span className="ssp-delay-pill">
                DELAYED +{Math.round(selectedTrain.delaySeconds / 60)}m
              </span>
            )}
            <div className="ssp-announce-box" title={announcement}>
              <span aria-hidden="true">🔊</span>
              <span className="ssp-announce-text">{announcement}</span>
            </div>
          </div>

          <div className="ssp-route-track">
            {trainCtx.previous && <div className="ssp-track-line-passed" />}
            {remainingSegments > 0 && (
              <div
                className="ssp-track-line-remaining"
                style={{
                  backgroundColor: lineInfo.color,
                  width: `${remainingWidthPct}%`,
                }}
              />
            )}
            {remainingSegments > 0 && (
              <div className="ssp-chevrons" aria-hidden="true">
                <span className="ssp-chevron">&gt;</span>
                <span className="ssp-chevron">&gt;</span>
                <span className="ssp-chevron">&gt;</span>
              </div>
            )}

            {slots.map((slot, idx) => {
              if (!slot) {
                return <div key={idx} className="ssp-stop-slot" />;
              }
              const isNow = slot.role === 'now';
              const isNext = slot.role === 'next';
              const isPrev = slot.role === 'prev';
              const topLabel = isPrev
                ? 'PREVIOUS'
                : isNow
                  ? trainCtx.isTerminal
                    ? 'END OF LINE'
                    : 'NOW'
                  : isNext
                    ? `NEXT · ${slot.etaMinutes} MIN`
                    : `${slot.etaMinutes} MIN`;

              return (
                <div key={slot.station.code} className="ssp-stop-slot">
                  <span
                    className={`ssp-stop-top${isNow ? ' is-now' : ''}${isNext ? ' is-next' : ''}`}
                  >
                    {topLabel}
                  </span>
                  <span
                    className={`ssp-stop-dot${isNow ? ' is-now' : ''}`}
                    style={
                      isPrev
                        ? undefined
                        : { borderColor: lineInfo.color }
                    }
                  />
                  <div
                    className={`ssp-stop-name${isNow ? ' is-now' : ''}${isNext ? ' is-next' : ''}`}
                  >
                    <div>{slot.station.name}</div>
                    {slot.station.transferLines.length > 0 && (
                      <div className="ssp-transfer-badges">
                        {slot.station.transferLines.map((tl) => (
                          <span
                            key={tl}
                            className="ssp-transfer-badge"
                            style={{ backgroundColor: LINES[tl].color }}
                            title={`Transfer to ${LINES[tl].name} Line`}
                          >
                            {tl}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Interactive Control Deck ── */}
      <div className="ssp-controls">
        <div className="ssp-control-card">
          <div className="ssp-control-label">Board a Train (1–12)</div>
          <div className="ssp-btn-row">
            {trains.map((t) => (
              <button
                key={t.number}
                type="button"
                className={`ssp-btn${t.number === selectedTrainId ? ' is-active' : ''}`}
                onClick={() => setSelectedTrainId(t.number)}
                title={`Train ${t.number} (${LINES[t.line].name} Line)`}
              >
                <span
                  style={{
                    display: 'inline-block',
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: LINES[t.line].color,
                    marginRight: 5,
                  }}
                />
                T{t.number}
              </button>
            ))}
          </div>
          <div className="ssp-telemetry-note">
            Click any train pill above or directly on the network map. Train 7 periodically simulates a realistic signal hold delay.
          </div>
        </div>

        <div className="ssp-control-card">
          <div className="ssp-control-label">Simulation &amp; Slides</div>
          <div className="ssp-btn-row">
            <button
              type="button"
              className={`ssp-btn${isPlaying ? ' is-active' : ''}`}
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? 'Pause Trains' : 'Resume Trains'}
            </button>
            <button type="button" className="ssp-btn" onClick={handleStepOnce}>
              Step +1 Stop
            </button>
            {[1, 2, 4].map((s) => (
              <button
                key={s}
                type="button"
                className={`ssp-btn${speed === s ? ' is-active' : ''}`}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
          <div className="ssp-btn-row">
            <button
              type="button"
              className={`ssp-btn${autoRotate ? ' is-active' : ''}`}
              onClick={() => setAutoRotate((r) => !r)}
            >
              Auto-Rotate: {autoRotate ? 'On' : 'Off'}
            </button>
            <button type="button" className="ssp-btn" onClick={handleJumpMap}>
              Show Map
            </button>
            <button type="button" className="ssp-btn" onClick={handleNextAd}>
              Next Ad
            </button>
          </div>
          <div className="ssp-btn-row">
            <button
              type="button"
              className={`ssp-btn${ttsEnabled ? ' is-active' : ''}`}
              onClick={() => setTtsEnabled((v) => !v)}
            >
              Spoken TTS: {ttsEnabled ? 'On' : 'Muted'}
            </button>
            <button
              type="button"
              className="ssp-btn"
              onClick={() => speakText(announcement)}
            >
              Replay Announcement
            </button>
          </div>
        </div>

        <div className="ssp-control-card">
          <div className="ssp-control-label">Weather &amp; Emergency Alerts</div>
          <div className="ssp-btn-row">
            <label htmlFor="ssp-weather-select" className="ssp-telemetry-note" style={{ alignSelf: 'center' }}>
              City:
            </label>
            <select
              id="ssp-weather-select"
              className="ssp-select"
              value={weatherId}
              onChange={(e) => setWeatherId(e.target.value)}
            >
              {WEATHER_PRESETS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.city} ({w.temp}°C, {w.condition})
                </option>
              ))}
            </select>
          </div>
          <div className="ssp-btn-row">
            {(['none', 'advisory', 'critical']).map((key) => (
              <button
                key={key}
                type="button"
                className={`ssp-btn${alertKey === key ? ' is-active' : ''}`}
                onClick={() => setAlertKey(key)}
              >
                {key === 'none' ? 'Clear Alert' : key === 'advisory' ? 'Advisory' : 'Service Alert'}
              </button>
            ))}
            <select
              aria-label="Alert line scope"
              className="ssp-select"
              value={alertScope}
              onChange={(e) => setAlertScope(e.target.value)}
            >
              <option value="ALL">All Lines</option>
              <option value="R">Red Line</option>
              <option value="B">Blue Line</option>
              <option value="G">Green Line</option>
            </select>
          </div>
          <div className="ssp-telemetry-note">
            <span className="ssp-telemetry-pill">
              Eligible ads: {eligibleAds.length}/6
            </span>
            <span>Impressions: {impressions}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
