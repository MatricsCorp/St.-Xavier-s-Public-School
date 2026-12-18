import { useMemo } from 'react';
import { CAMPUS_BUILDING_ROOMS, type SchoolRoomCell } from '../../core/schoolOsPreview';

interface Props {
  /** Current elapsed seconds of the 6s dawn sequence (0 -> 6). Defaults to 6 (settled dawn). */
  elapsedSec?: number;
  /** Which rooms currently have their classroom lights switched on. */
  litRoomIds: Set<string>;
  /** Click handler when a visitor clicks a classroom window. */
  onSelectRoom?: (roomId: string) => void;
  /** Show annotated Hero pointer tags for Class 11 Maths (lit) and Class 12 Computer (dark). */
  showWindowCallouts?: boolean;
  /** Hindi toggle for callout labels. */
  isHi?: boolean;
  /** Compact variant omits interactive buttons & callouts (used in Phone 1 / Admissions backdrop). */
  compact?: boolean;
  className?: string;
}

const COLS = 10;
const FLOORS = 5;

function getWindowRect(floorIndexTopDown: number, colIndexLeftRight: number) {
  // Building main orange wing spans x: 355..875, y: 175..410
  const startX = 362;
  const colStep = 51;
  const startY = 176;
  const rowStep = 45;
  return {
    x: startX + colIndexLeftRight * colStep,
    y: startY + floorIndexTopDown * rowStep,
    w: 41,
    h: 33,
  };
}

export function CampusLitFacadeScene({
  elapsedSec = 6,
  litRoomIds,
  onSelectRoom,
  showWindowCallouts = false,
  isHi = false,
  compact = false,
  className = '',
}: Props) {
  const progress = Math.max(0, Math.min(1, elapsedSec / 6));

  // Camera glides down slightly & pulls out from 1.07x -> 1.00x during the 6s dawn sequence
  const cameraScale = compact ? 1 : 1.07 - progress * 0.07;
  const cameraTranslateY = compact ? 0 : (1 - progress) * 18;

  // Yellow bus drives smoothly from left road (x = -170) to campus drop-off bay (x = 92) between 0.3s and 4.6s
  const busProgress = compact ? 0.72 : Math.max(0, Math.min(1, (elapsedSec - 0.3) / 4.3));
  const busEased = 1 - Math.pow(1 - busProgress, 2.2);
  const busX = -150 + busEased * 265;

  // Morning students walk smoothly across plaza toward main white porch
  const walkProgress = compact ? 0.85 : Math.max(0, Math.min(1, (elapsedSec - 0.5) / 5.0));

  // Sky lightens warmly from pre-dawn dark pine (#072217) to golden morning sage (#1e5842 -> #d7a652)
  const dawnOverlayOpacity = 0.12 + progress * 0.56;

  // Group rooms cleanly into 5 rows × 10 columns (Floor 5 top -> Floor 1 bottom)
  const positionedRooms = useMemo(() => {
    return CAMPUS_BUILDING_ROOMS.map((room: SchoolRoomCell) => {
      const topDownRow = FLOORS - room.floor; // floor 5 -> row 0, floor 1 -> row 4
      const colIdx = room.column - 1;
      const rect = getWindowRect(topDownRow, colIdx);
      return { room, rect };
    });
  }, []);

  // Anchor coordinates for Class 11 Maths (Floor 5, Col 1 -> index 0) & Class 12 Computer (Floor 5, Col 10 -> index 9)
  const mathsAnchor = getWindowRect(0, 0);
  const csAnchor = getWindowRect(0, 9);

  return (
    <svg
      viewBox="0 0 1120 600"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="St. Xavier's Public School Korba 3D dusk-to-dawn campus facade with classroom windows lighting up"
      className={`select-none ${className}`}
    >
      <defs>
        <linearGradient id="sxps-dawn-sky" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#072217" />
          <stop offset="55%" stopColor="#0f3c2a" />
          <stop offset="100%" stopColor="#1b543b" />
        </linearGradient>
        <linearGradient id="sxps-sunrise-glow" x1="0" y1="1" x2="0.8" y2="0">
          <stop offset="0%" stopColor="#f3b24a" stopOpacity="0.42" />
          <stop offset="48%" stopColor="#6ea578" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0b2e20" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sxps-wing-ochre" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d98e2b" />
          <stop offset="100%" stopColor="#b86f1c" />
        </linearGradient>
        <linearGradient id="sxps-wing-pine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#124734" />
          <stop offset="100%" stopColor="#0a2d20" />
        </linearGradient>
        <linearGradient id="sxps-roof-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d65d30" />
          <stop offset="100%" stopColor="#9f3e1c" />
        </linearGradient>
        <linearGradient id="sxps-lit-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe598" />
          <stop offset="100%" stopColor="#f7b23b" />
        </linearGradient>
        <radialGradient id="sxps-lamp-spill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd778" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#ffd778" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sxps-pavement" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f4338" />
          <stop offset="45%" stopColor="#24352c" />
          <stop offset="100%" stopColor="#17241e" />
        </linearGradient>
      </defs>

      {/* Sky Backdrop + Dawn Horizon Warmth */}
      <rect width="1120" height="600" fill="url(#sxps-dawn-sky)" />
      <rect
        width="1120"
        height="480"
        fill="url(#sxps-sunrise-glow)"
        style={{ opacity: dawnOverlayOpacity, transition: 'opacity 180ms linear' }}
      />

      {/* Camera Transform Group (subtle rise + pull-out reveals school & arriving bus) */}
      <g
        style={{
          transformOrigin: '600px 320px',
          transform: `translateY(${cameraTranslateY}px) scale(${cameraScale})`,
          transition: 'transform 160ms ease-out',
        }}
      >
        {/* Background Tree Line Silhouette */}
        <g fill="#0e3a29" opacity="0.92">
          <ellipse cx="95" cy="405" rx="75" ry="48" />
          <ellipse cx="185" cy="395" rx="85" ry="58" />
          <ellipse cx="270" cy="410" rx="68" ry="46" />
          <ellipse cx="1030" cy="415" rx="75" ry="45" />
        </g>

        {/* Ground Courtyard, Curb & Roadway */}
        <rect x="0" y="468" width="1120" height="145" fill="url(#sxps-pavement)" />
        <rect x="0" y="468" width="1120" height="6" fill="#4f6d5c" />
        <line x1="0" y1="546" x2="1120" y2="546" stroke="#d9c68d" strokeWidth="2.5" strokeDasharray="18 18" opacity="0.48" />

        {/* Courtyard Lamp Posts */}
        {[290, 445, 790, 965].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1="418" x2={lx} y2="480" stroke="#9db2a5" strokeWidth="3.5" />
            <circle cx={lx} cy="414" r="14" fill="url(#sxps-lamp-spill)" />
            <circle cx={lx} cy="414" r="4.5" fill="#ffe7a3" />
          </g>
        ))}

        {/* Left Secondary Pine Academic Wing */}
        <polygon points="186,190 348,175 348,472 186,472" fill="url(#sxps-wing-pine)" stroke="#082419" strokeWidth="1.5" />
        <polygon points="180,190 348,174 348,158 194,174" fill="url(#sxps-roof-tile)" />
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2].map((c) => {
            const litLeft = progress > 0.25 + (r + c) * 0.08;
            return (
              <rect
                key={`lw-${r}-${c}`}
                x={206 + c * 42}
                y={202 + r * 46}
                width={26}
                height={30}
                rx={2}
                fill={litLeft ? '#ffd57a' : '#08261b'}
                stroke="#1c5942"
                strokeWidth="1.5"
              />
            );
          })
        )}

        {/* Right Curved Staircase Rotunda Wing */}
        <path d="M900,152 L986,162 Q1025,168 1025,205 L1025,472 L900,472 Z" fill="#c37b23" stroke="#965c14" strokeWidth="1.5" />
        <path d="M896,152 L1030,164 L1030,148 L900,136 Z" fill="url(#sxps-roof-tile)" />
        {[0, 1, 2, 3].map((r) => (
          <rect
            key={`rot-${r}`}
            x="930"
            y={200 + r * 54}
            width="58"
            height="28"
            rx="14"
            fill={progress > 0.4 + r * 0.1 ? '#ffd880' : '#0d3626'}
            stroke="#8a5411"
            strokeWidth="1.5"
          />
        ))}

        {/* Main 5-Storey Academic Facade Block */}
        <rect x="342" y="122" width="558" height="350" rx="3" fill="url(#sxps-wing-ochre)" stroke="#9e5e15" strokeWidth="1.5" />
        {/* Roofline Parapet + Terracotta Tile Cornice */}
        <polygon points="334,122 908,122 894,92 348,92" fill="url(#sxps-roof-tile)" />
        <rect x="342" y="118" width="558" height="44" fill="#c87b22" />
        <line x1="342" y1="162" x2="900" y2="162" stroke="#f0b65a" strokeWidth="2.5" opacity="0.7" />

        {/* Back-Lit Brass-Gold Rooftop School Sign — WITH APOSTROPHE */}
        <text
          x="621"
          y="148"
          textAnchor="middle"
          fill="#fff5cf"
          fontSize="24"
          fontWeight="800"
          letterSpacing="1.6"
          style={{
            fontFamily: '"Hubot Sans", "Plus Jakarta Sans", system-ui, sans-serif',
            filter: 'drop-shadow(0 0 8px rgba(255, 200, 98, 0.72))',
          }}
        >
          ST. XAVIER&apos;S PUBLIC SCHOOL
        </text>

        {/* 50 Classroom Windows (5 floors × 10 columns synced to heroLitSet) */}
        {positionedRooms.map(({ room, rect }) => {
          const isLit = litRoomIds.has(room.id);
          return (
            <g
              key={room.id}
              onClick={onSelectRoom && !compact ? () => onSelectRoom(room.id) : undefined}
              style={{ cursor: onSelectRoom && !compact ? 'pointer' : 'default' }}
            >
              {isLit && (
                <rect
                  x={rect.x - 4}
                  y={rect.y - 4}
                  width={rect.w + 8}
                  height={rect.h + 8}
                  rx="4"
                  fill="url(#sxps-lamp-spill)"
                />
              )}
              <rect
                x={rect.x}
                y={rect.y}
                width={rect.w}
                height={rect.h}
                rx="2"
                fill={isLit ? 'url(#sxps-lit-glass)' : '#0b2e20'}
                stroke={isLit ? '#f4c76b' : '#265340'}
                strokeWidth="1.5"
                style={{ transition: 'fill 260ms ease, stroke 260ms ease' }}
              />
              {/* Window mullion + subtle desk silhouettes inside lit classrooms */}
              <line
                x1={rect.x + rect.w / 2}
                y1={rect.y + 1}
                x2={rect.x + rect.w / 2}
                y2={rect.y + rect.h - 1}
                stroke={isLit ? '#c97e1c' : '#174231'}
                strokeWidth="1.4"
              />
              {isLit ? (
                <g fill="#a66417" opacity="0.45">
                  <rect x={rect.x + 6} y={rect.y + rect.h - 9} width="10" height="6" rx="1" />
                  <rect x={rect.x + 24} y={rect.y + rect.h - 9} width="10" height="6" rx="1" />
                </g>
              ) : null}
              <title>{`${room.label} — ${isLit ? 'Attendance marked' : 'Not marked yet'}`}</title>
            </g>
          );
        })}

        {/* Grand Cream Entrance Portico & Columns */}
        <g>
          <rect x="478" y="405" width="286" height="67" fill="#09291d" />
          <rect x="470" y="392" width="302" height="17" rx="2" fill="#f7f4eb" stroke="#d5cfc0" strokeWidth="1" />
          {/* Warm foyer inside entrance */}
          <rect x="530" y="418" width="182" height="54" fill="#ffe194" opacity={0.35 + progress * 0.55} />
          {[486, 518, 712, 744].map((px) => (
            <rect key={px} x={px} y="409" width="12" height="63" fill="#ebe5d5" />
          ))}
        </g>

        {/* Tropical Palm Trees Framing the Building */}
        {[
          { x: 325, h: 170 },
          { x: 446, h: 145 },
          { x: 785, h: 148 },
          { x: 896, h: 165 },
        ].map((palm) => {
          const topY = 472 - palm.h;
          return (
            <g key={palm.x}>
              <path
                d={`M${palm.x},472 Q${palm.x - 4},${topY + palm.h * 0.5} ${palm.x + 3},${topY}`}
                stroke="#6b4b2a"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
              />
              <g fill="#2d6e43">
                <ellipse cx={palm.x - 22} cy={topY + 4} rx="24" ry="7" transform={`rotate(-18 ${palm.x - 22} ${topY + 4})`} />
                <ellipse cx={palm.x + 25} cy={topY + 4} rx="24" ry="7" transform={`rotate(18 ${palm.x + 25} ${topY + 4})`} />
                <ellipse cx={palm.x - 16} cy={topY - 8} rx="22" ry="6" transform={`rotate(24 ${palm.x - 16} ${topY - 8})`} />
                <ellipse cx={palm.x + 19} cy={topY - 8} rx="22" ry="6" transform={`rotate(-24 ${palm.x + 19} ${topY - 8})`} />
                <ellipse cx={palm.x + 2} cy={topY - 12} rx="18" ry="6" />
              </g>
            </g>
          );
        })}

        {/* Animated Arriving Yellow School Bus */}
        <g transform={`translate(${busX}, 472)`} style={{ transition: 'transform 140ms linear' }}>
          {/* Ground shadow */}
          <ellipse cx="95" cy="48" rx="92" ry="7" fill="#07130e" opacity="0.55" />
          {/* Headlight cone */}
          <polygon points="184,30 250,18 250,48 184,40" fill="#ffe694" opacity="0.28" />
          {/* Bus body */}
          <rect x="6" y="4" width="178" height="39" rx="6" fill="#f3b629" stroke="#9e6d08" strokeWidth="1.5" />
          {/* Windows row */}
          {[16, 42, 68, 94, 120, 146].map((wx) => (
            <rect key={wx} x={wx} y="10" width="20" height="14" rx="2" fill="#17382c" />
          ))}
          {/* Green accent belt */}
          <rect x="6" y="27" width="178" height="4" fill="#0b2e20" />
          {/* Headlight & Taillight */}
          <circle cx="182" cy="34" r="3.5" fill="#fff5bf" />
          <circle cx="8" cy="34" r="3" fill="#e64e35" />
          {/* Wheels */}
          <circle cx="42" cy="44" r="9.5" fill="#18221e" stroke="#607268" strokeWidth="2" />
          <circle cx="42" cy="44" r="4" fill="#9fb0a7" />
          <circle cx="146" cy="44" r="9.5" fill="#18221e" stroke="#607268" strokeWidth="2" />
          <circle cx="146" cy="44" r="4" fill="#9fb0a7" />
        </g>

        {/* Arriving Students Walking Toward Porch */}
        {[
          { startX: 390, targetX: 548, color: '#ffffff', bag: '#cda643', scale: 1.0 },
          { startX: 430, targetX: 576, color: '#f3f6f4', bag: '#1f6b4a', scale: 0.94 },
          { startX: 730, targetX: 652, color: '#ffffff', bag: '#d97706', scale: 1.0 },
          { startX: 778, targetX: 678, color: '#f3f6f4', bag: '#215568', scale: 0.92 },
        ].map((st, idx) => {
          const sx = st.startX + (st.targetX - st.startX) * walkProgress;
          const bob = Math.sin(elapsedSec * 7 + idx * 1.4) * (compact ? 0 : 1.8);
          return (
            <g key={idx} transform={`translate(${sx}, ${456 + bob}) scale(${st.scale})`}>
              {/* Shadow */}
              <ellipse cx="0" cy="22" rx="6" ry="2.2" fill="#07130e" opacity="0.45" />
              {/* Green trousers */}
              <rect x="-3.5" y="10" width="3" height="11" rx="1" fill="#0b2e20" />
              <rect x="0.5" y="10" width="3" height="11" rx="1" fill="#0b2e20" />
              {/* White uniform shirt */}
              <rect x="-4.5" y="0" width="9" height="11" rx="2" fill={st.color} />
              {/* Backpack */}
              <rect x="-6.5" y="2" width="3" height="7" rx="1" fill={st.bag} />
              {/* Head */}
              <circle cx="0" cy="-4.5" r="3.6" fill="#d99f77" />
              <path d="M-3.6,-5.5 Q0,-9 3.6,-5.5" fill="#1b1c1c" />
            </g>
          );
        })}

        {/* Pixel-Exact Integrated Window Pointer Callouts (Class 11 Maths + Class 12 Computer) */}
        {showWindowCallouts && !compact && (
          <g className="hidden md:block">
            {/* Callout 1: Class 11 Maths (Floor 5, Col 1 -> LIT gold window) */}
            {(() => {
              const cx = mathsAnchor.x + mathsAnchor.w / 2;
              const cy = mathsAnchor.y + mathsAnchor.h / 2;
              const labelY = 90;
              return (
                <g
                  onClick={() => onSelectRoom?.('11-maths')}
                  style={{ cursor: 'pointer' }}
                >
                  <line x1={cx} y1={labelY + 20} x2={cx} y2={cy - 5} stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.88" />
                  <rect x={cx - 5} y={cy - 5} width="10" height="10" fill="#ffc862" stroke="#ffffff" strokeWidth="1.5" />
                  <rect x={cx - 6} y={labelY - 18} width="152" height="38" rx="4" fill="#082419" fillOpacity="0.88" stroke="#ffffff" strokeOpacity="0.32" />
                  <text x={cx + 6} y={labelY - 2} fill="#ffffff" fontSize="13" fontWeight="700" style={{ fontFamily: 'Mona Sans, sans-serif' }}>
                    {isHi ? 'कक्षा 11 गणित' : 'Class 11 Maths'}
                  </text>
                  <text x={cx + 6} y={labelY + 13} fill="#ffc862" fontSize="11" fontWeight="500" style={{ fontFamily: 'Mona Sans, sans-serif' }}>
                    {isHi ? 'उपस्थिति दर्ज' : 'Attendance marked'}
                  </text>
                </g>
              );
            })()}

            {/* Callout 2: Class 12 Computer (Floor 5, Col 10 -> DARK unlit window) */}
            {(() => {
              const cx = csAnchor.x + csAnchor.w / 2;
              const cy = csAnchor.y + csAnchor.h / 2;
              const labelY = 90;
              return (
                <g
                  onClick={() => onSelectRoom?.('12-cs')}
                  style={{ cursor: 'pointer' }}
                >
                  <line x1={cx} y1={labelY + 20} x2={cx} y2={cy - 5} stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.88" />
                  <rect x={cx - 5} y={cy - 5} width="10" height="10" fill="#0b2e20" stroke="#ffffff" strokeWidth="1.5" />
                  <rect x={cx - 146} y={labelY - 18} width="152" height="38" rx="4" fill="#082419" fillOpacity="0.88" stroke="#ffffff" strokeOpacity="0.32" />
                  <text
                    x={cx - 6}
                    y={labelY - 2}
                    textAnchor="end"
                    fill="#ffffff"
                    fontSize="13"
                    fontWeight="700"
                    style={{ fontFamily: 'Mona Sans, sans-serif' }}
                  >
                    {isHi ? 'कक्षा 12 कंप्यूटर' : 'Class 12 Computer'}
                  </text>
                  <text
                    x={cx - 6}
                    y={labelY + 13}
                    textAnchor="end"
                    fill="#d3dfd5"
                    fontSize="11"
                    fontWeight="500"
                    style={{ fontFamily: 'Mona Sans, sans-serif' }}
                  >
                    {isHi ? 'अभी दर्ज नहीं' : 'Not marked yet'}
                  </text>
                </g>
              );
            })()}
          </g>
        )}
      </g>
    </svg>
  );
}
