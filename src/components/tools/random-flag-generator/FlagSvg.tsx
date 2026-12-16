import type { FlagBase, FlagOverlay, WorldFlagRecord } from '@/utils/worldFlags';

interface FlagSvgProps {
  flag: WorldFlagRecord;
  className?: string;
  decorative?: boolean;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function buildStarPoints(
  cx: number,
  cy: number,
  outerR: number,
  points = 5,
  innerRatio = 0.382,
  rotation = 0
): string {
  const innerR = outerR * innerRatio;
  const coords: string[] = [];
  const step = Math.PI / points;
  const start = degToRad(-90 + rotation);
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = start + i * step;
    coords.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return coords.join(' ');
}

function buildCrescentPath(
  cx: number,
  cy: number,
  r: number,
  cutDx: number,
  cutDy: number,
  cutR: number
): string {
  const d = Math.hypot(cutDx, cutDy);
  if (d <= 0.001 || d >= r + cutR) {
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  }
  if (d + cutR <= r) {
    const cx2 = cx + cutDx;
    const cy2 = cy + cutDy;
    return [
      `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`,
      `M ${cx2 - cutR} ${cy2} A ${cutR} ${cutR} 0 1 1 ${cx2 + cutR} ${cy2} A ${cutR} ${cutR} 0 1 1 ${cx2 - cutR} ${cy2} Z`,
    ].join(' ');
  }

  const a = (r * r - cutR * cutR + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r * r - a * a));
  const ux = cutDx / d;
  const uy = cutDy / d;
  const mx = cx + a * ux;
  const my = cy + a * uy;

  const p1x = mx - h * uy;
  const p1y = my + h * ux;
  const p2x = mx + h * uy;
  const p2y = my - h * ux;

  const outerLarge = a >= 0 ? 1 : 0;
  const innerLarge = a - d >= 0 ? 1 : 0;

  return `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} A ${r} ${r} 0 ${outerLarge} 1 ${p2x.toFixed(2)} ${p2y.toFixed(2)} A ${cutR} ${cutR} 0 ${innerLarge} 0 ${p1x.toFixed(2)} ${p1y.toFixed(2)} Z`;
}

function renderUnionJack(x = 0, y = 0, w = 300, h = 200) {
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 300 200" overflow="hidden">
      <rect x={0} y={0} width={300} height={200} fill="#00247D" />
      <path d="M0,0 L300,200 M300,0 L0,200" stroke="#FFFFFF" strokeWidth={40} />
      <path d="M0,0 L300,200 M300,0 L0,200" stroke="#CE1126" strokeWidth={18} />
      <rect x={120} y={0} width={60} height={200} fill="#FFFFFF" />
      <rect x={0} y={70} width={300} height={60} fill="#FFFFFF" />
      <rect x={132} y={0} width={36} height={200} fill="#CE1126" />
      <rect x={0} y={82} width={300} height={36} fill="#CE1126" />
    </svg>
  );
}

function renderHorizontalBands(bands: Array<[string, number?]>, x = 0, width = 300, height = 200) {
  const total = bands.reduce((sum, [, weight]) => sum + (weight ?? 1), 0);
  let cursor = 0;
  return bands.map(([color, weight], idx) => {
    const h = ((weight ?? 1) / total) * height;
    const y = cursor;
    cursor += h;
    return (
      <rect
        key={`hb-${idx}`}
        x={x}
        y={Number(y.toFixed(2))}
        width={width}
        height={Number((h + 0.4).toFixed(2))}
        fill={color}
      />
    );
  });
}

function renderVerticalBands(bands: Array<[string, number?]>, width = 300, height = 200) {
  const total = bands.reduce((sum, [, weight]) => sum + (weight ?? 1), 0);
  let cursor = 0;
  return bands.map(([color, weight], idx) => {
    const w = ((weight ?? 1) / total) * width;
    const x = cursor;
    cursor += w;
    return (
      <rect
        key={`vb-${idx}`}
        x={Number(x.toFixed(2))}
        y={0}
        width={Number((w + 0.4).toFixed(2))}
        height={height}
        fill={color}
      />
    );
  });
}

function renderBase(base: FlagBase, width: number, height: number) {
  switch (base.type) {
    case 'solid':
      return <rect x={0} y={0} width={width} height={height} fill={base.bg} />;

    case 'h':
      return <g>{renderHorizontalBands(base.bands, 0, width, height)}</g>;

    case 'v':
      return <g>{renderVerticalBands(base.bands, width, height)}</g>;

    case 'quarter': {
      const [tl, tr, bl, br] = base.colors;
      const hw = width / 2;
      const hh = height / 2;
      return (
        <g>
          <rect x={0} y={0} width={hw} height={hh} fill={tl} />
          <rect x={hw} y={0} width={hw} height={hh} fill={tr} />
          <rect x={0} y={hh} width={hw} height={hh} fill={bl} />
          <rect x={hw} y={hh} width={hw} height={hh} fill={br} />
        </g>
      );
    }

    case 'nordic':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill={base.bg} />
          {base.fimbriation && (
            <>
              <rect x={80} y={0} width={44} height={height} fill={base.fimbriation} />
              <rect x={0} y={78} width={width} height={44} fill={base.fimbriation} />
            </>
          )}
          <rect x={88} y={0} width={28} height={height} fill={base.cross} />
          <rect x={0} y={86} width={width} height={28} fill={base.cross} />
        </g>
      );

    case 'cross':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill={base.bg} />
          {base.fimbriation && (
            <>
              <rect x={width / 2 - 22} y={0} width={44} height={height} fill={base.fimbriation} />
              <rect x={0} y={height / 2 - 22} width={width} height={44} fill={base.fimbriation} />
            </>
          )}
          <rect x={width / 2 - 14} y={0} width={28} height={height} fill={base.cross} />
          <rect x={0} y={height / 2 - 14} width={width} height={28} fill={base.cross} />
        </g>
      );

    case 'saltire':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill={base.bg} />
          {base.topBottom && (
            <>
              <polygon points={`0,0 ${width},0 ${width / 2},${height / 2}`} fill={base.topBottom} />
              <polygon points={`0,${height} ${width},${height} ${width / 2},${height / 2}`} fill={base.topBottom} />
            </>
          )}
          {base.leftRight && (
            <>
              <polygon points={`0,0 0,${height} ${width / 2},${height / 2}`} fill={base.leftRight} />
              <polygon points={`${width},0 ${width},${height} ${width / 2},${height / 2}`} fill={base.leftRight} />
            </>
          )}
          {base.fimbriation && (
            <path
              d={`M0,0 L${width},${height} M${width},0 L0,${height}`}
              stroke={base.fimbriation}
              strokeWidth={42}
            />
          )}
          <path
            d={`M0,0 L${width},${height} M${width},0 L0,${height}`}
            stroke={base.saltire}
            strokeWidth={28}
          />
        </g>
      );

    case 'diag': {
      const linePath = base.reverse
        ? `M0,${height} L${width},0`
        : `M0,0 L${width},${height}`;
      const tri1 = base.reverse
        ? `0,0 ${width},0 0,${height}`
        : `0,0 ${width},0 ${width},${height}`;
      const tri2 = base.reverse
        ? `${width},0 ${width},${height} 0,${height}`
        : `0,0 0,${height} ${width},${height}`;
      const sashW = base.sashWidth ?? 42;
      const borderW = base.borderWidth ?? 10;
      return (
        <g>
          <polygon points={tri1} fill={base.tl} />
          <polygon points={tri2} fill={base.br} />
          {base.sash && base.border && (
            <path d={linePath} stroke={base.border} strokeWidth={sashW + borderW * 2} />
          )}
          {base.sash && <path d={linePath} stroke={base.sash} strokeWidth={sashW} />}
        </g>
      );
    }

    case 'hoistSplit': {
      const hoistW = Math.round(width * base.hoistRatio);
      return (
        <g>
          <rect x={0} y={0} width={hoistW} height={height} fill={base.hoist} />
          {renderHorizontalBands(base.bands, hoistW, width - hoistW, height)}
        </g>
      );
    }

    case 'serrated': {
      const step = height / base.teeth;
      const pts: string[] = [`0,0`, `${base.splitX},0`];
      for (let i = 0; i < base.teeth; i++) {
        const midY = (i + 0.5) * step;
        const endY = (i + 1) * step;
        pts.push(`${base.splitX + base.toothDepth},${midY.toFixed(2)}`);
        pts.push(`${base.splitX},${endY.toFixed(2)}`);
      }
      pts.push(`0,${height}`);
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill={base.fly} />
          <polygon points={pts.join(' ')} fill={base.hoist} />
        </g>
      );
    }

    case 'pall':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height / 2} fill={base.top} />
          <rect x={0} y={height / 2} width={width} height={height / 2} fill={base.bottom} />
          {base.pallBorder && (
            <path
              d={`M0,0 L124,${height / 2} L0,${height} M124,${height / 2} L${width},${height / 2}`}
              fill="none"
              stroke={base.pallBorder}
              strokeWidth={56}
              strokeLinejoin="miter"
            />
          )}
          <path
            d={`M0,0 L124,${height / 2} L0,${height} M124,${height / 2} L${width},${height / 2}`}
            fill="none"
            stroke={base.pall}
            strokeWidth={36}
            strokeLinejoin="miter"
          />
          {base.hoistBorder && (
            <polygon points={`0,20 100,${height / 2} 0,${height - 20}`} fill={base.hoistBorder} />
          )}
          <polygon points={`0,34 82,${height / 2} 0,${height - 34}`} fill={base.hoist} />
        </g>
      );

    case 'unionJack':
      return renderUnionJack(0, 0, width, height);

    case 'seychelles':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill="#007A3D" />
          <polygon points="0,200 0,0 100,0" fill="#0038A8" />
          <polygon points="0,200 100,0 200,0" fill="#FCD116" />
          <polygon points="0,200 200,0 300,0 300,67" fill="#CE1126" />
          <polygon points="0,200 300,67 300,134" fill="#FFFFFF" />
          <polygon points="0,200 300,134 300,200" fill="#007A3D" />
        </g>
      );

    case 'nepal':
      return (
        <g>
          <rect x={0} y={0} width={width} height={height} fill="#F8FAFC" />
          <polygon
            points="68,14 218,92 126,92 232,186 68,186"
            fill="#DC143C"
            stroke="#00247D"
            strokeWidth={8}
            strokeLinejoin="miter"
          />
          <path
            d={buildCrescentPath(112, 74, 17, 0, -7, 15)}
            fill="#FFFFFF"
            fillRule="evenodd"
          />
          <polygon points={buildStarPoints(112, 74, 9, 8, 0.5)} fill="#FFFFFF" />
          <polygon points={buildStarPoints(118, 148, 22, 12, 0.52)} fill="#FFFFFF" />
        </g>
      );
  }
}

function renderEmblem(
  kind: Extract<FlagOverlay, { type: 'emblem' }>['kind'],
  cx: number,
  cy: number,
  scale = 1,
  color: string,
  color2 = '#FFFFFF'
) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {kind === 'maple' && (
        <path
          d="M0,-44 L9,-26 L22,-31 L17,-14 L34,-18 L27,-4 L40,2 L22,12 L25,22 L4,18 L4,40 L-4,40 L-4,18 L-25,22 L-22,12 L-40,2 L-27,-4 L-34,-18 L-17,-14 L-22,-31 L-9,-26 Z"
          fill={color}
        />
      )}
      {kind === 'cedar' && (
        <g fill={color}>
          <polygon points="0,-38 18,-14 8,-14 26,4 12,4 32,20 -32,20 -12,4 -26,4 -8,-14 -18,-14" />
          <rect x={-5} y={18} width={10} height={18} />
        </g>
      )}
      {kind === 'taegeuk' && (
        <g>
          <circle cx={0} cy={0} r={40} fill={color} />
          <path d="M-40,0 A40,40 0 0,0 40,0 A20,20 0 0,0 0,0 A20,20 0 0,1 -40,0 Z" fill={color2} />
          <g fill="#111111">
            <g transform="translate(-62 -36) rotate(-34)">
              <rect x={-16} y={-9} width={32} height={4} />
              <rect x={-16} y={-2} width={32} height={4} />
              <rect x={-16} y={5} width={32} height={4} />
            </g>
            <g transform="translate(62 -36) rotate(34)">
              <rect x={-16} y={-9} width={14} height={4} />
              <rect x={2} y={-9} width={14} height={4} />
              <rect x={-16} y={-2} width={32} height={4} />
              <rect x={-16} y={5} width={14} height={4} />
              <rect x={2} y={5} width={14} height={4} />
            </g>
            <g transform="translate(-62 36) rotate(34)">
              <rect x={-16} y={-9} width={32} height={4} />
              <rect x={-16} y={-2} width={14} height={4} />
              <rect x={2} y={-2} width={14} height={4} />
              <rect x={-16} y={5} width={32} height={4} />
            </g>
            <g transform="translate(62 36) rotate(-34)">
              <rect x={-16} y={-9} width={14} height={4} />
              <rect x={2} y={-9} width={14} height={4} />
              <rect x={-16} y={-2} width={14} height={4} />
              <rect x={2} y={-2} width={14} height={4} />
              <rect x={-16} y={5} width={14} height={4} />
              <rect x={2} y={5} width={14} height={4} />
            </g>
          </g>
        </g>
      )}
      {kind === 'chakra' && (
        <g stroke={color} fill="none">
          <circle cx={0} cy={0} r={24} strokeWidth={3.2} />
          <circle cx={0} cy={0} r={4.5} fill={color} stroke="none" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = degToRad(i * 15);
            const x = Math.cos(angle) * 23;
            const y = Math.sin(angle) * 23;
            return (
              <line
                key={`sp-${i}`}
                x1={-x}
                y1={-y}
                x2={x}
                y2={y}
                strokeWidth={1.6}
              />
            );
          })}
        </g>
      )}
      {kind === 'david' && (
        <g fill="none" stroke={color} strokeWidth={5.5} strokeLinejoin="miter">
          <polygon points="0,-32 28,16 -28,16" />
          <polygon points="0,32 28,-16 -28,-16" />
        </g>
      )}
      {kind === 'shield' && (
        <g>
          <path
            d="M-20,-24 L20,-24 L20,4 C20,18 0,28 0,28 C0,28 -20,18 -20,4 Z"
            fill={color}
            stroke={color2}
            strokeWidth={3}
          />
          <path d="M-20,-6 L20,-6 M0,-24 L0,25" stroke={color2} strokeWidth={3} />
          <polygon points="-14,-30 -7,-24 0,-32 7,-24 14,-30 12,-22 -12,-22" fill={color2} />
        </g>
      )}
      {kind === 'eagle' && (
        <g fill={color}>
          <path d="M0,-28 L8,-16 L32,-20 L22,-2 L34,8 L14,10 L18,28 L0,18 L-18,28 L-14,10 L-34,8 L-22,-2 L-32,-20 L-8,-16 Z" />
          <circle cx={-6} cy={-26} r={5} />
          <circle cx={6} cy={-26} r={5} />
        </g>
      )}
      {kind === 'crown' && (
        <g fill={color}>
          <path d="M-24,14 L-28,-12 L-10,0 L0,-20 L10,0 L28,-12 L24,14 Z" />
          <rect x={-24} y={16} width={48} height={7} rx={2} />
          <circle cx={0} cy={-24} r={4} fill={color2} />
        </g>
      )}
      {kind === 'sunFace' && (
        <g fill={color}>
          <circle cx={0} cy={0} r={18} />
        </g>
      )}
      {kind === 'trident' && (
        <g fill={color}>
          <rect x={-4} y={-22} width={8} height={54} />
          <polygon points="0,-40 9,-20 -9,-20" />
          <path d="M-28,-22 C-26,6 -16,12 -4,12 L-4,4 C-12,4 -18,-2 -18,-18 L-12,-14 L-22,-36 L-34,-14 Z" />
          <path d="M28,-22 C26,6 16,12 4,12 L4,4 C12,4 18,-2 18,-18 L12,-14 L22,-36 L34,-14 Z" />
        </g>
      )}
      {kind === 'temple' && (
        <g fill={color} stroke={color2} strokeWidth={1.5}>
          <rect x={-46} y={16} width={92} height={10} />
          <rect x={-38} y={6} width={76} height={10} />
          <polygon points="-28,6 -22,-18 -16,6" />
          <polygon points="-8,6 0,-32 8,6" />
          <polygon points="16,6 22,-18 28,6" />
        </g>
      )}
      {kind === 'wheel' && (
        <g fill="none" stroke={color} strokeWidth={5}>
          <circle cx={0} cy={0} r={26} />
          <path d="M-20,-16 L20,16 M-20,16 L20,-16" strokeWidth={3.5} />
        </g>
      )}
      {kind === 'cyprus' && (
        <g>
          <path
            d="M-38,8 C-28,-12 -6,-18 18,-14 L42,-26 L32,-6 C20,8 4,14 -18,16 Z"
            fill={color}
          />
          <path
            d="M-24,24 C-12,34 0,34 0,24 C0,34 12,34 24,24"
            fill="none"
            stroke={color2}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      )}
      {kind === 'sword' && (
        <g fill={color}>
          <rect x={-44} y={-14} width={88} height={8} rx={4} />
          <rect x={-32} y={-2} width={64} height={6} rx={3} />
          <rect x={-38} y={12} width={72} height={5} rx={2} />
          <polygon points="34,10 46,14.5 34,19" />
          <rect x={-44} y={8} width={6} height={13} rx={2} />
        </g>
      )}
      {kind === 'lion' && (
        <g fill={color}>
          <path d="M-30,12 C-28,-12 -10,-20 12,-14 L28,-22 L24,-4 L34,8 L18,16 L-12,18 L-24,28 Z" />
          <circle cx={18} cy={-16} r={7} />
        </g>
      )}
      {kind === 'bird' && (
        <g fill={color}>
          <path d="M-24,6 C-12,-16 8,-22 26,-10 C12,-4 6,6 18,22 C2,14 -10,16 -24,6 Z" />
          <circle cx={10} cy={-14} r={5} fill={color2} />
        </g>
      )}
      {kind === 'wreath' && (
        <g fill="none" stroke={color} strokeWidth={5} strokeLinecap="round">
          <path d="M-12,-24 A26,26 0 1,0 12,-24" />
          <circle cx={0} cy={0} r={10} fill={color} stroke="none" />
        </g>
      )}
      {kind === 'pentagram' && (
        <polygon
          points={buildStarPoints(0, 0, 32, 5, 0.382)}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinejoin="miter"
        />
      )}
      {kind === 'guls' && (
        <g>
          {[-72, -36, 0, 36, 72].map((yPos, idx) => (
            <polygon
              key={`gul-${idx}`}
              points={`0,${yPos - 12} 12,${yPos} 0,${yPos + 12} -12,${yPos}`}
              fill={idx % 2 === 0 ? color : color2}
            />
          ))}
        </g>
      )}
      {kind === 'hat' && (
        <g fill={color}>
          <path d="M-26,18 L0,-22 L26,18 Z" />
          <circle cx={0} cy={-24} r={5} fill="none" stroke={color} strokeWidth={3} />
          <rect x={-30} y={16} width={60} height={6} rx={3} />
        </g>
      )}
      {kind === 'spears' && (
        <g>
          <path d="M-30,-30 L30,30 M30,-30 L-30,30" stroke={color2} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={0} cy={0} rx={18} ry={34} fill={color} stroke={color2} strokeWidth={3} />
          <ellipse cx={0} cy={0} rx={4} ry={12} fill={color2} />
        </g>
      )}
    </g>
  );
}

function renderOverlay(overlay: FlagOverlay, idx: number) {
  switch (overlay.type) {
    case 'circle':
      return (
        <circle
          key={`ov-${idx}`}
          cx={overlay.cx}
          cy={overlay.cy}
          r={overlay.r}
          fill={overlay.fill}
          stroke={overlay.stroke}
          strokeWidth={overlay.strokeWidth}
        />
      );

    case 'star':
      return (
        <polygon
          key={`ov-${idx}`}
          points={buildStarPoints(
            overlay.cx,
            overlay.cy,
            overlay.r,
            overlay.points ?? 5,
            overlay.innerRatio ?? 0.382,
            overlay.rotation ?? 0
          )}
          fill={overlay.fill}
          stroke={overlay.stroke}
          strokeWidth={overlay.strokeWidth}
        />
      );

    case 'starRing': {
      const startAngle = overlay.startAngle ?? -90;
      const arcSpan = overlay.arcSpan ?? 360;
      const divisor = arcSpan >= 360 ? overlay.count : Math.max(1, overlay.count - 1);
      return (
        <g key={`ov-${idx}`}>
          {Array.from({ length: overlay.count }).map((_, i) => {
            const angle = degToRad(startAngle + (arcSpan * i) / divisor);
            const sx = overlay.cx + overlay.ringR * Math.cos(angle);
            const sy = overlay.cy + overlay.ringR * Math.sin(angle);
            return (
              <polygon
                key={`sr-${i}`}
                points={buildStarPoints(sx, sy, overlay.starR)}
                fill={overlay.fill}
              />
            );
          })}
        </g>
      );
    }

    case 'starGrid': {
      const stars: Array<{ x: number; y: number }> = [];
      const rowStep = overlay.rows > 1 ? overlay.h / (overlay.rows - 1) : 0;
      const colStep = overlay.cols > 1 ? overlay.w / (overlay.cols - 1) : 0;
      for (let r = 0; r < overlay.rows; r++) {
        for (let c = 0; c < overlay.cols; c++) {
          stars.push({
            x: overlay.x + c * colStep,
            y: overlay.y + r * rowStep,
          });
        }
        if (overlay.staggered && r < overlay.rows - 1) {
          for (let c = 0; c < overlay.cols - 1; c++) {
            stars.push({
              x: overlay.x + (c + 0.5) * colStep,
              y: overlay.y + (r + 0.5) * rowStep,
            });
          }
        }
      }
      return (
        <g key={`ov-${idx}`}>
          {stars.map((pt, i) => (
            <polygon
              key={`sg-${i}`}
              points={buildStarPoints(pt.x, pt.y, overlay.starR)}
              fill={overlay.fill}
            />
          ))}
        </g>
      );
    }

    case 'crescent':
      return (
        <path
          key={`ov-${idx}`}
          d={buildCrescentPath(
            overlay.cx,
            overlay.cy,
            overlay.r,
            overlay.cutDx,
            overlay.cutDy,
            overlay.cutR
          )}
          fill={overlay.fill}
          fillRule="evenodd"
        />
      );

    case 'diamond':
      return (
        <polygon
          key={`ov-${idx}`}
          points={`${overlay.cx},${overlay.cy - overlay.ry} ${overlay.cx + overlay.rx},${overlay.cy} ${overlay.cx},${overlay.cy + overlay.ry} ${overlay.cx - overlay.rx},${overlay.cy}`}
          fill={overlay.fill}
          stroke={overlay.stroke}
          strokeWidth={overlay.strokeWidth}
        />
      );

    case 'polygon':
      return (
        <polygon
          key={`ov-${idx}`}
          points={overlay.points}
          fill={overlay.fill}
          stroke={overlay.stroke}
          strokeWidth={overlay.strokeWidth}
        />
      );

    case 'rect':
      return (
        <rect
          key={`ov-${idx}`}
          x={overlay.x}
          y={overlay.y}
          width={overlay.w}
          height={overlay.h}
          fill={overlay.fill}
          stroke={overlay.stroke}
          strokeWidth={overlay.strokeWidth}
        />
      );

    case 'cross': {
      const halfSize = overlay.size / 2;
      const halfArm = overlay.arm / 2;
      return (
        <g key={`ov-${idx}`} fill={overlay.fill}>
          <rect
            x={overlay.cx - halfArm}
            y={overlay.cy - halfSize}
            width={overlay.arm}
            height={overlay.size}
          />
          <rect
            x={overlay.cx - halfSize}
            y={overlay.cy - halfArm}
            width={overlay.size}
            height={overlay.arm}
          />
        </g>
      );
    }

    case 'rays': {
      const wedge = (Math.PI / overlay.count) * 0.6;
      return (
        <g key={`ov-${idx}`} fill={overlay.fill}>
          {Array.from({ length: overlay.count }).map((_, i) => {
            const angle = (2 * Math.PI * i) / overlay.count;
            const x1 = overlay.cx + overlay.innerR * Math.cos(angle - wedge);
            const y1 = overlay.cy + overlay.innerR * Math.sin(angle - wedge);
            const x2 = overlay.cx + overlay.outerR * Math.cos(angle);
            const y2 = overlay.cy + overlay.outerR * Math.sin(angle);
            const x3 = overlay.cx + overlay.innerR * Math.cos(angle + wedge);
            const y3 = overlay.cy + overlay.innerR * Math.sin(angle + wedge);
            return (
              <polygon
                key={`ray-${i}`}
                points={`${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${x3.toFixed(2)},${y3.toFixed(2)}`}
              />
            );
          })}
        </g>
      );
    }

    case 'unionJack':
      return (
        <g key={`ov-${idx}`}>
          {renderUnionJack(overlay.x, overlay.y, overlay.w, overlay.h)}
        </g>
      );

    case 'emblem':
      return (
        <g key={`ov-${idx}`}>
          {renderEmblem(
            overlay.kind,
            overlay.cx,
            overlay.cy,
            overlay.scale,
            overlay.color,
            overlay.color2
          )}
        </g>
      );
  }
}

/**
 * Pure offline parametric HD vector SVG national flag renderer.
 * Zero network requests, zero external CDN dependencies, crisp at any DPR.
 */
export function FlagSvg({ flag, className = 'w-full h-auto', decorative = false }: FlagSvgProps) {
  const { design } = flag;
  const width = design.isSquare ? 200 : 300;
  const height = 200;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      overflow="hidden"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${flag.name} (${flag.code})`}
    >
      {renderBase(design.base, width, height)}

      {design.canton && (
        design.canton.unionJack ? (
          renderUnionJack(0, 0, design.canton.w, design.canton.h)
        ) : (
          <rect
            x={0}
            y={0}
            width={design.canton.w}
            height={design.canton.h}
            fill={design.canton.color}
          />
        )
      )}

      {design.hoistTriangle && (
        <g>
          {design.hoistTriangle.border && (
            <polygon
              points={`0,0 ${(design.hoistTriangle.tipX ?? 125) + (design.hoistTriangle.borderWidth ?? 8)},${height / 2} 0,${height}`}
              fill={design.hoistTriangle.border}
            />
          )}
          <polygon
            points={`0,0 ${design.hoistTriangle.tipX ?? 125},${height / 2} 0,${height}`}
            fill={design.hoistTriangle.color}
          />
        </g>
      )}

      {design.overlays?.map((overlay, idx) => renderOverlay(overlay, idx))}
    </svg>
  );
}
