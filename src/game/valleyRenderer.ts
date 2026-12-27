import { blendAtmosphere, type ValleyAtmosphere } from './solsticePalette';
import type {
  FrostMoth,
  HarvestSpark,
  PineTree,
  SnowSquall,
  ToranGate,
  ValleyWorld,
  VillageHut,
  WindStream,
} from './worldTypes';

function rgba(c: [number, number, number], a = 1): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

function drawSkyAndCelestials(ctx: CanvasRenderingContext2D, w: ValleyWorld): ValleyAtmosphere {
  const sky = blendAtmosphere(w.skyClock);
  const grad = ctx.createLinearGradient(0, 0, 0, w.riverTopY);
  grad.addColorStop(0, rgba(sky.top));
  grad.addColorStop(0.55, rgba(sky.middle));
  grad.addColorStop(1, rgba(sky.horizon));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w.width, w.riverTopY + 2);

  // Subtle Surge golden rim wash
  if (w.surgeActive) {
    const pulse = 0.08 + Math.sin(w.time * 8) * 0.03;
    const fg = ctx.createRadialGradient(w.lantern.x, w.lantern.y, 40, w.lantern.x, w.lantern.y, Math.max(w.width, w.height) * 0.85);
    fg.addColorStop(0, `rgba(254, 240, 138, ${pulse + 0.08})`);
    fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w.width, w.riverTopY + 2);
  }

  // Stars
  if (sky.starAlpha > 0.02) {
    for (const st of w.stars) {
      const tw = 0.45 + Math.sin(w.time * 2.1 + st.phase) * 0.55;
      ctx.fillStyle = `rgba(248, 250, 255, ${sky.starAlpha * tw})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Undulating Aurora Borealis curtains
  if (sky.auroraAlpha > 0.04) {
    ctx.save();
    for (let band = 0; band < 2; band++) {
      const baseH = w.height * (0.14 + band * 0.09);
      const curtainH = w.height * 0.22;
      const color = band === 0 ? sky.auroraPrimary : sky.auroraSecondary;
      ctx.beginPath();
      const step = 36;
      for (let x = 0; x <= w.width + step; x += step) {
        const wave =
          Math.sin(x * 0.0055 + w.time * (0.45 + band * 0.12) + band * 1.9) * 26 +
          Math.cos(x * 0.012 - w.time * 0.35 + band) * 14;
        const y = baseH + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let x = w.width + step; x >= 0; x -= step) {
        const wave =
          Math.sin(x * 0.0055 + w.time * (0.45 + band * 0.12) + band * 1.9) * 26 +
          Math.cos(x * 0.012 - w.time * 0.35 + band) * 14;
        const y = baseH + wave + curtainH;
        ctx.lineTo(x, y);
      }
      ctx.closePath();

      const ag = ctx.createLinearGradient(0, baseH - 25, 0, baseH + curtainH + 25);
      ag.addColorStop(0, rgba(color, 0));
      ag.addColorStop(0.35, rgba(color, sky.auroraAlpha * (band === 0 ? 0.3 : 0.22)));
      ag.addColorStop(0.75, rgba(color, sky.auroraAlpha * 0.1));
      ag.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = ag;
      ctx.fill();
    }
    ctx.restore();
  }

  // Winter Moon / Low Solstice Sun
  const cx = w.width * sky.celestialX;
  const cy = w.height * sky.celestialY;
  const cr = Math.min(w.width, w.height) * 0.062;
  const halo = ctx.createRadialGradient(cx, cy, cr * 0.3, cx, cy, cr * 4.2);
  halo.addColorStop(0, rgba(sky.celestialGlow, 0.48));
  halo.addColorStop(0.45, rgba(sky.celestialGlow, 0.15));
  halo.addColorStop(1, rgba(sky.celestialGlow, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, cr * 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgba(sky.moonOrSun, 0.96);
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.fill();

  return sky;
}

function drawRidgeLayer(
  ctx: CanvasRenderingContext2D,
  w: ValleyWorld,
  scrollFactor: number,
  baseY: number,
  amp: number,
  freq: number,
  seed: number,
  fill: [number, number, number],
  snowCap: [number, number, number],
  snowAlpha: number
): void {
  const offset = w.scrollX * scrollFactor;
  const step = 42;

  ctx.beginPath();
  ctx.moveTo(0, w.riverTopY + 2);
  for (let x = 0; x <= w.width + step; x += step) {
    const wx = x + offset;
    const ridge =
      Math.sin(wx * freq + seed) * amp +
      Math.cos(wx * freq * 2.15 + seed * 1.7) * (amp * 0.42) +
      Math.sin(wx * freq * 0.45) * (amp * 0.3);
    ctx.lineTo(x, baseY - Math.abs(ridge));
  }
  ctx.lineTo(w.width, w.riverTopY + 2);
  ctx.closePath();
  ctx.fillStyle = rgba(fill);
  ctx.fill();

  // Crisp snow highlight along ridge crest
  if (snowAlpha > 0.02) {
    ctx.beginPath();
    for (let x = 0; x <= w.width + step; x += step) {
      const wx = x + offset;
      const ridge =
        Math.sin(wx * freq + seed) * amp +
        Math.cos(wx * freq * 2.15 + seed * 1.7) * (amp * 0.42) +
        Math.sin(wx * freq * 0.45) * (amp * 0.3);
      const y = baseY - Math.abs(ridge);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(snowCap, snowAlpha);
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
}

function drawPineRow(ctx: CanvasRenderingContext2D, w: ValleyWorld, pines: PineTree[], factor: number, color: [number, number, number], alpha: number): void {
  const span = 2000;
  const offset = (w.scrollX * factor) % span;
  ctx.save();
  ctx.fillStyle = rgba(color, alpha);
  for (const p of pines) {
    let sx = p.x - offset;
    while (sx < -p.w) sx += span;
    while (sx > w.width + p.w) sx -= span;
    if (sx < -p.w || sx > w.width + p.w) continue;

    const baseY = w.riverTopY + 2;
    const tierH = p.h / p.tiers;
    for (let t = 0; t < p.tiers; t++) {
      const widthScale = 1 - t * 0.24;
      const halfW = (p.w * 0.5) * widthScale;
      const botY = baseY - t * tierH * 0.72;
      const topY = botY - tierH * 1.28;
      ctx.beginPath();
      ctx.moveTo(sx, topY);
      ctx.lineTo(sx - halfW, botY);
      ctx.lineTo(sx + halfW, botY);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawVillageHuts(ctx: CanvasRenderingContext2D, w: ValleyWorld, sky: ValleyAtmosphere): void {
  const span = 2000;
  const offset = (w.scrollX * 0.42) % span;

  for (const h of w.huts as VillageHut[]) {
    let sx = h.x - offset;
    while (sx < -h.w - 20) sx += span;
    while (sx > w.width + h.w + 20) sx -= span;
    if (sx < -h.w || sx > w.width + h.w) continue;

    const baseY = w.riverTopY + 1;
    // Wall
    ctx.fillStyle = rgba(sky.hutSilhouette, 0.96);
    ctx.fillRect(sx, baseY - h.h, h.w, h.h);

    // Pitched snowy roof
    ctx.beginPath();
    ctx.moveTo(sx - 5, baseY - h.h + 1);
    ctx.lineTo(sx + h.w * 0.5, baseY - h.h - h.roofPitch);
    ctx.lineTo(sx + h.w + 5, baseY - h.h + 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rgba(sky.snowCap, 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 5, baseY - h.h + 1);
    ctx.lineTo(sx + h.w * 0.5, baseY - h.h - h.roofPitch);
    ctx.lineTo(sx + h.w + 5, baseY - h.h + 1);
    ctx.stroke();

    // Warm hearth window glow
    if (h.lit) {
      const wg = ctx.createRadialGradient(sx + h.w * 0.5, baseY - h.h * 0.45, 2, sx + h.w * 0.5, baseY - h.h * 0.45, 16);
      wg.addColorStop(0, 'rgba(255, 214, 122, 0.6)');
      wg.addColorStop(1, 'rgba(255, 150, 56, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(sx + h.w * 0.5, baseY - h.h * 0.45, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.fillRect(sx + h.w * 0.5 - 3.5, baseY - h.h * 0.58, 7, 7);
    }
  }
}

function drawValleyRiver(ctx: CanvasRenderingContext2D, w: ValleyWorld, sky: ValleyAtmosphere): void {
  const rY = w.riverTopY;
  const rH = w.height - rY + 4;
  const rg = ctx.createLinearGradient(0, rY, 0, w.height);
  rg.addColorStop(0, rgba(sky.waterTop));
  rg.addColorStop(1, rgba(sky.waterBottom));
  ctx.fillStyle = rg;
  ctx.fillRect(0, rY, w.width, rH);

  // Subtle harvest-bank golden snow rim separating ground & water
  ctx.fillStyle = rgba(sky.wheatField, 0.55);
  ctx.fillRect(0, rY - 2, w.width, 4);

  // Celestial reflection column on water
  const cx = w.width * sky.celestialX;
  for (let i = 0; i < 6; i++) {
    const ry = rY + 8 + i * (rH / 6.5);
    const rw = (38 - i * 4) + Math.sin(w.time * 2.8 + i * 1.4) * 14;
    ctx.fillStyle = rgba(sky.moonOrSun, 0.14 - i * 0.015);
    ctx.fillRect(cx - rw * 0.5, ry, rw, 2.6);
  }

  // Real-time warm reflection of player's festival lantern directly below on water
  const lx = w.lantern.x;
  const distFactor = Math.max(0.28, 1 - (rY - w.lantern.y) / (w.height * 0.9));
  const poolR = 72 * distFactor + (w.surgeActive ? 34 : 0);
  const pg = ctx.createRadialGradient(lx, rY + 18, 4, lx, rY + 18, poolR);
  pg.addColorStop(0, w.surgeActive ? 'rgba(254, 240, 138, 0.52)' : 'rgba(253, 186, 116, 0.36)');
  pg.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = pg;
  ctx.fillRect(lx - poolR, rY, poolR * 2, rH);

  // Horizontal shimmering ripples
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.16)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 10; i++) {
    const ry = rY + 10 + ((i * 19) % Math.max(20, rH - 12));
    const rx = ((i * 217 - w.scrollX * 0.32) % (w.width + 140) + (w.width + 140)) % (w.width + 140) - 70;
    const len = 34 + (i % 3) * 18;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + len, ry);
    ctx.stroke();
  }
}

function drawWindStreams(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const st of w.streams as WindStream[]) {
    ctx.save();
    const bg = ctx.createLinearGradient(st.x, st.y, st.x + st.length, st.y);
    bg.addColorStop(0, 'rgba(186, 230, 253, 0)');
    bg.addColorStop(0.22, 'rgba(186, 230, 253, 0.16)');
    bg.addColorStop(0.78, 'rgba(224, 242, 254, 0.16)');
    bg.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(st.x, st.y, st.length, st.thickness, st.thickness * 0.5);
    ctx.fill();

    // Animated silver slipstream curves
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ly = st.y + ((i + 0.5) / 4) * st.thickness;
      const travel = ((w.time * 260 + i * 74) % st.length);
      const sx = st.x + travel;
      const segLen = Math.min(72, st.x + st.length - sx);
      if (segLen < 8) continue;
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.56)';
      ctx.lineWidth = i % 2 === 0 ? 2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(sx, ly + Math.sin(w.time * 6 + i) * 3);
      ctx.quadraticCurveTo(sx + segLen * 0.5, ly - Math.sin(w.time * 6 + i) * 4, sx + segLen, ly);
      ctx.stroke();
    }

    // Subtle directional chevron inside entrance
    const cx = st.x + 28 + Math.sin(w.time * 5 + st.phase) * 4;
    const cy = st.y + st.thickness * 0.5;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 8);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx - 5, cy + 8);
    ctx.stroke();
    ctx.restore();
  }
}

function drawToranGates(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const g of w.gates as ToranGate[]) {
    const topEnd = g.gapCenterY - g.gapHeight * 0.5;
    const botStart = g.gapCenterY + g.gapHeight * 0.5;
    const hw = g.width * 0.5;

    ctx.save();
    // Upper cedar beam pillar
    const woodGrad = ctx.createLinearGradient(g.x - hw, 0, g.x + hw, 0);
    woodGrad.addColorStop(0, '#3e2723');
    woodGrad.addColorStop(0.5, '#6d4c41');
    woodGrad.addColorStop(1, '#2d1b18');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(g.x - hw, 0, g.width, topEnd);

    // Lower pillar extending into river bank
    ctx.fillRect(g.x - hw, botStart, g.width, w.riverTopY - botStart + 4);

    // Brass collar caps flanking the safe passage
    const capColor = g.passed ? '#86efac' : '#fbbf24';
    ctx.fillStyle = capColor;
    ctx.fillRect(g.x - hw - 5, topEnd - 12, g.width + 10, 12);
    ctx.fillRect(g.x - hw - 5, botStart, g.width + 10, 12);

    // Soft snow tuft on lower gate cap
    ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
    ctx.beginPath();
    ctx.ellipse(g.x, botStart + 1, hw + 3, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Decorative gold edge lines
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(g.x - hw, 0, g.width, topEnd);
    ctx.strokeRect(g.x - hw, botStart, g.width, w.riverTopY - botStart + 4);

    // Hanging brass festival bell inside upper archway edge
    ctx.save();
    ctx.translate(g.x, topEnd);
    ctx.rotate(g.bellSwing);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.fillStyle = g.passed ? '#bbf7d0' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 14, 5, Math.PI, 0);
    ctx.lineTo(7, 20);
    ctx.lineTo(-7, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle center guide shimmer before passing
    if (!g.passed) {
      const midPulse = 0.25 + Math.sin(w.time * 5 + g.phase) * 0.14;
      ctx.strokeStyle = `rgba(254, 240, 138, ${midPulse})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(g.x, g.gapCenterY - 22);
      ctx.lineTo(g.x, g.gapCenterY + 22);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}

function drawSparks(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const sp of w.sparks as HarvestSpark[]) {
    ctx.save();
    ctx.translate(sp.x, sp.y);
    const pulse = 1 + Math.sin(w.time * 6.5 + sp.phase) * 0.1;
    ctx.scale(pulse, pulse);

    if (sp.kind === 'halo') {
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
      g.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
    } else if (sp.kind === 'ember') {
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
      g.addColorStop(0, 'rgba(253, 186, 116, 0.8)');
      g.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff7ed';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.quadraticCurveTo(10, -2, 0, 11);
      ctx.quadraticCurveTo(-10, -2, 0, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Golden harvest wheat spark
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(w.time * 1.8 + sp.phase);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.moveTo(0, -11);
        ctx.lineTo(3, -3);
        ctx.lineTo(11, 0);
        ctx.lineTo(3, 3);
        ctx.lineTo(0, 0);
      }
      ctx.fill();

      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawSqualls(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const sq of w.squalls as SnowSquall[]) {
    ctx.save();
    ctx.translate(sq.x, sq.y);

    // Chilling icy halo
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, sq.radius * 1.65);
    g.addColorStop(0, 'rgba(224, 242, 254, 0.65)');
    g.addColorStop(0.55, 'rgba(56, 189, 248, 0.25)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, sq.radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Rotating crystalline snowflake vortex
    ctx.rotate(sq.spin);
    ctx.strokeStyle = w.surgeActive ? '#fde047' : '#e0f2fe';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -sq.radius);
      ctx.moveTo(-5, -sq.radius * 0.62);
      ctx.lineTo(0, -sq.radius * 0.78);
      ctx.lineTo(5, -sq.radius * 0.62);
      ctx.stroke();
    }

    // Core whirl
    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

function drawMoths(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const m of w.moths as FrostMoth[]) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const flap = Math.sin(m.wingPhase) * 0.62;

    // Wing silhouettes (indigo-silver frost moths)
    ctx.fillStyle = w.surgeActive ? '#fde68a' : '#312e81';
    ctx.strokeStyle = w.surgeActive ? '#fbbf24' : '#a5b4fc';
    ctx.lineWidth = 1.6;

    // Upper wing
    ctx.save();
    ctx.scale(1, Math.max(0.32, Math.abs(flap) + 0.3));
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(10, -24, 20, -10);
    ctx.quadraticCurveTo(14, 0, 4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Body
    ctx.fillStyle = '#e0e7ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye glint
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-8, -1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawLanternPlayer(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  const l = w.lantern;
  if (l.graceTimer > 0 && Math.floor(w.time * 16) % 2 === 0 && !w.surgeActive) {
    return;
  }

  // Trailing silk festival ribbon
  if (l.ribbon.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < l.ribbon.length; i++) {
      const ratio = 1 - i / l.ribbon.length;
      ctx.strokeStyle = w.surgeActive
        ? `rgba(253, 224, 71, ${ratio * 0.9})`
        : l.surfing
          ? `rgba(186, 230, 253, ${ratio * 0.85})`
          : `rgba(253, 186, 116, ${ratio * 0.72})`;
      ctx.lineWidth = 6 * ratio + 1;
      ctx.beginPath();
      ctx.moveTo(l.ribbon[i - 1].x, l.ribbon[i - 1].y);
      ctx.lineTo(l.ribbon[i].x, l.ribbon[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(l.x, l.y);

  // Warm ambient light bloom (expands during Surge!)
  const flicker = 0.94 + Math.sin(w.time * 11) * 0.06;
  const bloomR = (w.surgeActive ? 92 : l.surfing ? 72 : 60) * flicker;
  const bloom = ctx.createRadialGradient(0, 0, 6, 0, 0, bloomR);
  bloom.addColorStop(0, w.surgeActive ? 'rgba(254, 240, 138, 0.78)' : 'rgba(253, 186, 116, 0.62)');
  bloom.addColorStop(0.45, 'rgba(249, 115, 22, 0.22)');
  bloom.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(l.tilt);

  // Brass hanging tassel beneath lantern
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, 27);
  ctx.stroke();
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.moveTo(-4, 27);
  ctx.lineTo(4, 27);
  ctx.lineTo(0, 34);
  ctx.closePath();
  ctx.fill();

  // Hexagonal rice-paper lantern body
  const bodyGrad = ctx.createRadialGradient(0, -2, 2, 0, 2, 22);
  bodyGrad.addColorStop(0, '#fffbeb');
  bodyGrad.addColorStop(0.55, w.surgeActive ? '#fde047' : '#fb923c');
  bodyGrad.addColorStop(1, '#c2410c');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(10, -16);
  ctx.lineTo(17, -4);
  ctx.lineTo(14, 14);
  ctx.lineTo(-14, 14);
  ctx.lineTo(-17, -4);
  ctx.closePath();
  ctx.fill();

  // Outer crisp brass ribs
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.7;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, -16);
  ctx.lineTo(-6, 14);
  ctx.moveTo(5, -16);
  ctx.lineTo(6, 14);
  ctx.stroke();

  // Brass cap & base
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-11, -19, 22, 4);
  ctx.fillRect(-11, 13.5, 22, 4);

  // Inner bright wick flame
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 2, 4.5, 6.2 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle brass carry bail
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -19, 5, Math.PI, 0);
  ctx.stroke();

  ctx.restore();

  // Protective Hearth Halo shield ring
  if (l.hasHalo) {
    ctx.save();
    ctx.translate(l.x, l.y);
    const r = 34 + Math.sin(w.time * 5.2) * 2.5;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    const sg = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r);
    sg.addColorStop(0, 'rgba(125, 211, 252, 0.04)');
    sg.addColorStop(1, 'rgba(125, 211, 252, 0.28)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSnowflakes(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  ctx.save();
  for (const s of w.snowflakes) {
    ctx.fillStyle = `rgba(241, 245, 249, ${s.alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  for (const p of w.particles) {
    const t = p.life / p.maxLife;
    const alpha = Math.max(0, 1 - t);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'diamond') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.72, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.72, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCallouts(ctx: CanvasRenderingContext2D, w: ValleyWorld): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const c of w.callouts) {
    const t = c.life / c.maxLife;
    const alpha = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
    const s = c.scale * (t < 0.14 ? 0.78 + (t / 0.14) * 0.3 : 1.04 - t * 0.1);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(s, s);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.strokeStyle = 'rgba(11, 19, 43, 0.78)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(c.label, 0, 0);
    ctx.fillStyle = c.color;
    ctx.fillText(c.label, 0, 0);

    if (c.sublabel) {
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      ctx.strokeStyle = 'rgba(11, 19, 43, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeText(c.sublabel, 0, 16);
      ctx.fillStyle = '#fef9c3';
      ctx.fillText(c.sublabel, 0, 16);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function renderValley(ctx: CanvasRenderingContext2D, world: ValleyWorld): void {
  ctx.save();
  ctx.translate(world.shakeX, world.shakeY);

  const sky = drawSkyAndCelestials(ctx, world);

  // Parallax alpine mountain ridges
  drawRidgeLayer(ctx, world, 0.08, world.riverTopY - 68, 92, 0.0028, 0.5, sky.ridgeFar, sky.snowCap, 0.25);
  drawRidgeLayer(ctx, world, 0.16, world.riverTopY - 40, 62, 0.0042, 2.2, sky.ridgeMid, sky.snowCap, 0.35);
  drawPineRow(ctx, world, world.pinesFar, 0.28, sky.ridgeNear, 0.75);
  drawRidgeLayer(ctx, world, 0.32, world.riverTopY - 12, 28, 0.0056, 4.1, sky.ridgeNear, sky.snowCap, 0.45);
  drawVillageHuts(ctx, world, sky);
  drawPineRow(ctx, world, world.pinesNear, 0.55, sky.hutSilhouette, 0.92);

  // Reflective winter valley river
  drawValleyRiver(ctx, world, sky);

  // Foreground atmospheric drifting snow
  drawSnowflakes(ctx, world);

  // Active gameplay entities
  drawWindStreams(ctx, world);
  drawToranGates(ctx, world);
  drawSparks(ctx, world);
  drawMoths(ctx, world);
  drawSqualls(ctx, world);
  drawLanternPlayer(ctx, world);
  drawParticles(ctx, world);
  drawCallouts(ctx, world);

  ctx.restore();

  if (world.flashAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = world.flashAlpha;
    ctx.fillStyle = world.flashTint;
    ctx.fillRect(0, 0, world.width, world.height);
    ctx.restore();
  }
}
