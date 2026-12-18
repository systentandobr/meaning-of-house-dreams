import { useState } from 'react';
import { area, fmt, parking, inn } from './model';
import type { Box, Site } from './model';

export function Drawing({ s, upper, opening }: { s: Site; upper: boolean; opening: number }) {
  const [focus, choose] = useState('');
  const floor = upper ? s.upper : s.ground,
    w = s.width,
    d = s.depth;
  const lodge = s.id === inn.id;
  const selectable = lodge && !upper ? [...floor, ...parking(s)] : floor;
  const name = (r: Box) => (lodge ? (r.kind === 'parking' ? 'Vaga ' + r.id.slice(1) : r.label || r.id) : r.id);
  const selected = selectable.find((r) => r.id === focus);
  function shape(r: Box) {
    const x = r.y,
      y = w - r.x - r.w,
      l = r.d,
      h = r.w,
      unit = r.id.startsWith('A');
    const walk = r.kind === 'walk' || r.kind === 'deck';
    const c = walk
      ? '#ecd5ad'
      : r.kind === 'parking'
        ? '#dedbc9'
        : r.kind === 'service'
          ? '#d5d9b4'
          : r.kind === 'bath'
            ? '#a6c4c6'
            : '#fff4dc';
    const interactive = selectable.some((item) => item.id === r.id);
    const picked = selected?.id === r.id;
    const top = w === 12 && r.x < 6;
    return (
      <g
        key={r.id}
        transform={`translate(${x} ${y})`}
        style={{ cursor: interactive ? 'pointer' : 'default' }}
        onClick={() => {
          if (interactive) choose(r.id);
        }}
      >
        <title>
          {name(r)} · {fmt(h)} × {fmt(l)} m
        </title>
        <rect
          width={l}
          height={h}
          fill={picked ? '#ffd798' : c}
          stroke={walk ? '#ad885b' : '#554e3e'}
          strokeWidth={interactive ? 0.1 : 0.038}
        />
        {lodge && r.kind === 'parking' && (
          <g>
            <rect
              x={0.2}
              y={0.21}
              width={l - 0.4}
              height={h - 0.42}
              rx=".28"
              fill={s.carport ? '#dbc098' : '#fcf8e8'}
              stroke="#977657"
              strokeDasharray=".24 .12"
              strokeWidth=".05"
            />
            <text x={l / 2} y={h / 2 - 0.67} textAnchor="middle" fontSize=".32" fill="#5c4029">
              {s.carport ? 'Coberta' : 'Descoberta'}
            </text>
          </g>
        )}
        {lodge && r.id === 'recepcao' && (
          <g>
            <path d="M0 .3v2.4" stroke="#51888a" strokeWidth=".18" />
            <rect x="1.97" y=".4" width=".44" height="2.2" fill="#b77748" rx=".08" />
          </g>
        )}
        {lodge && r.id === 'apoio' && (
          <g>
            <path d="M0 1v1" stroke={c} strokeWidth=".18" />
            {[0.22, 1.02].map((d) => (
              <g key={d}>
                <rect
                  x="2.12"
                  y={d}
                  width=".66"
                  height=".69"
                  fill="#fefae9"
                  stroke="#756659"
                  strokeWidth=".03"
                />
                <circle cx="2.45" cy={d + 0.34} r=".22" fill="#9fb8b0" />
              </g>
            ))}
          </g>
        )}
        {lodge && ['A04', 'A05'].includes(r.id) && (
          <path d={`M0 ${(h - opening) / 2}v${opening}`} stroke="#558d99" strokeWidth=".17" />
        )}
        {unit && (
          <>
            <rect
              x={l - 2.23}
              y={(h - 1.48) / 2}
              width="2"
              height="1.48"
              fill="#dddfce"
              stroke="#9da693"
              strokeWidth=".06"
              rx=".08"
            />
            <path d={`M${l - 0.7} ${h / 2 - 0.74}v1.48`} stroke="#9da693" strokeWidth=".06" />
            <path d="M1.6 0v1.4H.8" fill="none" stroke="#8e8168" strokeWidth=".09" />
            <rect x=".16" y={h - 0.72} width=".63" height=".58" fill="#c4ad90" />
            <path d={`M${(l - 1) * 0.55} ${top ? 0 : h}h1`} stroke={c} strokeWidth=".17" />
            <path d={`M${(l - opening) * 0.57} ${top ? h : 0}h${opening}`} stroke="#558d99" strokeWidth=".18" />
          </>
        )}
        {s.id === 'home' && r.kind === 'living' && (
          <g>
            <path d={`M0 ${h * 0.58 - 1.2}v2.4`} stroke="#558d99" strokeWidth=".18" />
            <path
              d={`M0 ${h * 0.79 - 0.61}v1.22`}
              stroke="#a8482a"
              strokeDasharray=".16 .08"
              strokeWidth=".22"
            />
            <rect x=".45" y=".22" width={l - 0.9} height=".76" rx=".06" fill="#d3b58f" />
            <rect x=".55" y={h - 1.6} width="2" height="1.1" rx=".17" fill="#c38759" />
          </g>
        )}
        {s.id === 'home' && r.kind === 'bed' && (
          <g>
            <rect x={l - 2.28} y={(h - 1.5) / 2} width="2" height="1.5" rx=".07" fill="#bfd0b8" />
            <rect x={l - 0.7} y={(h - 1.35) / 2} width=".34" height="1.35" rx=".05" fill="#fffaf0" />
          </g>
        )}
        {s.id === 'home' && r.kind !== 'living' && r.kind !== 'deck' && (
          <path
            d={`M${l} ${(h - (r.kind === 'bath' ? 0.75 : opening)) / 2}v${r.kind === 'bath' ? 0.75 : opening}`}
            stroke="#558d99"
            strokeWidth=".18"
          />
        )}
        {r.id === 'escada' &&
          Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${(l / 14) * (i + 1)} 0v${h}`} stroke="#a78051" strokeWidth=".037" />
          ))}
        <text
          x={l / 2}
          y={h / 2}
          fontSize={Math.min(0.59, (1.52 * l) / name(r).length)}
          textAnchor="middle"
          fill="#403424"
          fontWeight="bold"
          paintOrder="stroke"
          stroke={c}
          strokeWidth=".12"
        >
          {lodge && interactive
            ? name(r)
            : r.label && walk
              ? r.label.split(':')[0]
              : r.id === 'recepcao'
                ? 'Recepção'
                : r.id === 'apoio'
                  ? 'Apoio'
                  : r.id}
        </text>
        {interactive && h > 2 && (
          <text x={l / 2} y={h / 2 + 0.63} fontSize=".39" textAnchor="middle" fill="#6f583f">
            {fmt(l * h)} m²
          </text>
        )}
      </g>
    );
  }
  return (
    <div className="studio-plan">
      <svg
        className="eng-house"
        role="img"
        aria-label="Planta cotada de implantação"
        viewBox={`-2 -2 ${d + 4} ${w + 4}`}
      >
        <rect width={d} height={w} fill="#e0e5cd" stroke="#939b7a" strokeWidth=".07" />
        <text
          x={-w / 2}
          y="-0.6"
          transform="rotate(-90)"
          fontSize=".48"
          textAnchor="middle"
          letterSpacing=".16"
        >
          RUA
        </text>
        {lodge && !upper && (
          <g>
            <rect x="0" y="1" width="12.5" height="10" fill="#ede0ca" />
            <path d="M0 1.95H11.75V6H15.5" stroke="#faf5ea" strokeWidth="1.2" fill="none" />
            <text x="3" y="6.15" textAnchor="middle" fill="#746248" fontSize=".48">
              Manobra
            </text>
          </g>
        )}
        {(!upper ? parking(s) : []).map(shape)}
        {[...(upper ? s.g1 : s.g0), ...(s.stair ? [s.stair] : []), ...floor].map(shape)}
        <path
          d={`M0 -1.4v.8m0 -.4h${d}m0 -.4v.8 M${d + 0.6} 0h.8m-.4 0v${w}m-.4 0h.8`}
          stroke="#646453"
          strokeWidth=".045"
        />
        <text
          x={d / 2}
          y={-0.75}
          fontSize=".65"
          stroke="#f6f2e9"
          strokeWidth=".3"
          paintOrder="stroke"
          textAnchor="middle"
        >
          {fmt(d)} m
        </text>
        <text
          transform={`translate(${d + 0.78} ${w / 2}) rotate(90)`}
          fontSize=".65"
          stroke="#f6f2e9"
          strokeWidth=".3"
          paintOrder="stroke"
          textAnchor="middle"
        >
          {fmt(w)} m
        </text>
      </svg>
      <div className="floor-list">
        {selectable.map((r) => (
          <button key={r.id} aria-pressed={r === selected} onClick={() => choose(r.id)}>
            {name(r)}
          </button>
        ))}
      </div>
      <p>
        {selected
          ? name(selected) +
            ' · ' +
            fmt(selected.w) +
            ' × ' +
            fmt(selected.d) +
            ' m · ' +
            fmt(selected.w * selected.d) +
            (selected.kind === 'parking' ? ' m² por vaga' : ' m² brutos')
          : fmt(area(floor)) + ' m² fechados neste piso · Selecione um ambiente'}
      </p>
    </div>
  );
}
