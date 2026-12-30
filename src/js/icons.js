// Pure inline SVG helpers for UI icons, domed drink cap, and sweeping ingredients (Vanilla JS)

import { CAP_PALETTES, PARTICLE_MAP } from './data.js';

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function iconSvg(name, size = 16, strokeWidth = 2) {
  const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (name) {
    case 'check':
      return `<svg ${base}><path d="M20 6 9 17l-5-5"/></svg>`;
    case 'plus':
      return `<svg ${base}><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;
    case 'minus':
      return `<svg ${base}><path d="M5 12h14"/></svg>`;
    case 'x':
      return `<svg ${base}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
    case 'menu':
      return `<svg ${base}><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`;
    case 'bag':
      return `<svg ${base}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;
    case 'arrow-up-right':
      return `<svg ${base}><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`;
    case 'trash':
      return `<svg ${base}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;
    case 'clock':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    case 'check-circle':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;
    default:
      return '';
  }
}

export function renderDrinkCapHtml(flavorId, phaseClass = '', gradSuffix = 'main') {
  const palette = CAP_PALETTES[flavorId] || CAP_PALETTES['matcha-breeze'];
  const gradId = `cap-body-${flavorId}-${gradSuffix}`;
  const domeId = `cap-dome-${flavorId}-${gradSuffix}`;
  const ridges = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]
    .map(
      (x) =>
        `<line x1="${x}" y1="42.5" x2="${x}" y2="51.5" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.4" stroke-linecap="round"/>`
    )
    .join('');

  return `
    <div class="drink-cap ${phaseClass}" style="top:${palette.topOffsetPct}%" aria-hidden="true">
      <svg viewBox="0 0 180 68">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${palette.bodyDark}"/>
            <stop offset="28%" stop-color="${palette.bodyMain}"/>
            <stop offset="52%" stop-color="${palette.topLight}"/>
            <stop offset="78%" stop-color="${palette.bodyMain}"/>
            <stop offset="100%" stop-color="${palette.bodyDark}"/>
          </linearGradient>
          <radialGradient id="${domeId}" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stop-color="${palette.rimHighlight}" stop-opacity="0.88"/>
            <stop offset="48%" stop-color="${palette.bodyMain}" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${palette.bodyDark}" stop-opacity="0.92"/>
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="59" rx="68" ry="6.5" fill="${palette.shadow}" opacity="0.65"/>
        <g transform="rotate(14 96 18)">
          <rect x="92" y="-14" width="9" height="34" rx="4.5" fill="${palette.strawColor}" fill-opacity="0.92"/>
          <rect x="94" y="-12" width="2.2" height="28" rx="1.1" fill="#ffffff" fill-opacity="0.65"/>
        </g>
        <path d="M24 44 C26 20, 48 11, 90 11 C132 11, 154 20, 156 44 Z" fill="url(#${domeId})" stroke="${palette.rimHighlight}" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M42 36 C46 24, 62 17, 82 16" fill="none" stroke="#ffffff" stroke-opacity="0.58" stroke-width="3.2" stroke-linecap="round"/>
        <ellipse cx="90" cy="14" rx="16" ry="4.2" fill="${palette.bodyDark}" fill-opacity="0.65" stroke="${palette.rimHighlight}" stroke-opacity="0.55" stroke-width="1.1"/>
        <rect x="18" y="40" width="144" height="14" rx="7" fill="url(#${gradId})" stroke="${palette.rimHighlight}" stroke-opacity="0.5" stroke-width="1"/>
        ${ridges}
        <line x1="28" y1="41.5" x2="152" y2="41.5" stroke="${palette.rimHighlight}" stroke-opacity="0.7" stroke-width="1.1" stroke-linecap="round"/>
      </svg>
    </div>
  `;
}

function particleGlyphSvg(spec) {
  switch (spec.shape) {
    case 'leaf':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.35))"><path d="M4 20C5 10 11 4 20 4c0 9-6 15-16 16z" fill="${spec.color}" fill-opacity="0.92"/><path d="M6 18L17 7" stroke="${spec.secondary || '#ffffff'}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.7"/></svg>`;
    case 'bean':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.4))"><ellipse cx="12" cy="12" rx="7.5" ry="10" fill="${spec.color}"/><path d="M12 3c-2.5 4 2.5 14 0 18" fill="none" stroke="${spec.secondary || '#f4b062'}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.6"/></svg>`;
    case 'berry':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.35))"><circle cx="12" cy="12" r="9.5" fill="${spec.color}"/><circle cx="9" cy="9" r="2.8" fill="${spec.secondary || '#ffffff'}" fill-opacity="0.58"/></svg>`;
    case 'citrus':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.35))"><path d="M3 16a9 9 0 0 1 18 0z" fill="${spec.color}"/><path d="M5.5 15.2a6.6 6.6 0 0 1 13 0z" fill="${spec.secondary || '#fff'}" fill-opacity="0.72"/><path d="M12 15.2V8.8M12 15.2l-4.6-4.6M12 15.2l4.6-4.6" stroke="#ffffff" stroke-width="1.1" stroke-opacity="0.65"/></svg>`;
    case 'shard':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.4))"><polygon points="12,2 22,10 17,22 5,19 3,8" fill="${spec.color}"/><polygon points="12,2 22,10 12,12" fill="${spec.secondary || '#ffffff'}" fill-opacity="0.4"/></svg>`;
    case 'ice':
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.3))"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="${spec.color}" fill-opacity="0.34" stroke="#ffffff" stroke-opacity="0.68" stroke-width="1.3"/><path d="M8 9l4-1M8 12l2 4" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round"/></svg>`;
    case 'droplet':
    default:
      return `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.28))"><circle cx="12" cy="12" r="8" fill="${spec.color}" fill-opacity="0.78"/><circle cx="9.5" cy="9.5" r="2.3" fill="#ffffff" fill-opacity="0.6"/></svg>`;
  }
}

export function renderParticlesHtml(flavorId, phase, baseDelayMs = 0, sourceMap = PARTICLE_MAP) {
  const specs = sourceMap[flavorId] || sourceMap[Object.keys(sourceMap)[0]] || PARTICLE_MAP['matcha-breeze'];
  const animClass =
    phase === 'exit'
      ? 'animate-ingredient-sweep-out'
      : phase === 'enter'
        ? 'animate-ingredient-sweep-in'
        : '';

  return specs
    .map((spec) => {
      const delayMs = baseDelayMs + spec.staggerMs;
      const opacityStyle = phase === 'idle' ? `opacity:${spec.opacity};` : '';
      const style = `left:${spec.x};top:${spec.y};width:${spec.size}px;height:${spec.size}px;animation-delay:${phase === 'idle' ? 0 : delayMs}ms;${opacityStyle}--p-rot:${spec.rotate}deg;--p-arc-y:${spec.arcY}px;--p-in-x:${spec.inX}px;--p-out-x:${spec.outX}px;--p-mid-out-x:${spec.midOutX}px;--p-drift-x:${spec.driftX}px;--p-drift-y:${spec.driftY}px;--p-float-dur:${spec.duration};--p-opacity:${spec.opacity};--p-base-blur:${spec.baseBlur};`;
      return `
        <div class="particle-slot ${animClass}" style="${style}">
          <div class="particle-inner ${phase === 'idle' ? 'animate-ingredient-float' : ''}">
            ${particleGlyphSvg(spec)}
          </div>
        </div>
      `;
    })
    .join('');
}
