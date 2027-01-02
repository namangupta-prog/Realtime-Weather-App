import { useEffect, useLayoutEffect, useRef } from 'react';

const KAPPA = 0.5522847498;
const SETTLE_POS_EPS = 0.3;
const SETTLE_VEL_EPS = 0.7;
const FIXED_DT = 1 / 240;
const ANIMATION_TIME_SCALE = 0.7;

// 5 distinct, staggered liquid tendrils that extend first, anchor at the destination, and reel the body in
export const TENTACLE_CONFIGS = [
  {
    delayMs: 0,
    tipStiffness: 350,
    tipDamping: 26,
    rootRatio: 0.62,
    reachScale: 1.02,
    destOffsetX: 21,
    waveFreq: 1.45,
    wavePhase: 0.12,
    waveAmp: 12,
    wrapY: 16,
    hookY: 8,
    curlInX: -17,
    rootWidth: 10.2,
    tipWidth: 1.6,
  },
  {
    delayMs: 40,
    tipStiffness: 330,
    tipDamping: 25.5,
    rootRatio: 0.24,
    reachScale: 0.98,
    destOffsetX: -18,
    waveFreq: 1.22,
    wavePhase: 1.58,
    waveAmp: -10,
    wrapY: 13,
    hookY: 6,
    curlInX: 14,
    rootWidth: 8.8,
    tipWidth: 1.4,
  },
  {
    delayMs: 85,
    tipStiffness: 310,
    tipDamping: 25,
    rootRatio: 0.45,
    reachScale: 0.94,
    destOffsetX: 10,
    waveFreq: 1.68,
    wavePhase: 2.65,
    waveAmp: 8.5,
    wrapY: 11,
    hookY: 5,
    curlInX: -10,
    rootWidth: 7.4,
    tipWidth: 1.2,
  },
  {
    delayMs: 130,
    tipStiffness: 295,
    tipDamping: 24.5,
    rootRatio: 0.74,
    reachScale: 0.9,
    destOffsetX: 24,
    waveFreq: 1.15,
    wavePhase: 0.85,
    waveAmp: 9.5,
    wrapY: 9.5,
    hookY: 4,
    curlInX: -14,
    rootWidth: 6.6,
    tipWidth: 1.1,
  },
  {
    delayMs: 175,
    tipStiffness: 280,
    tipDamping: 24,
    rootRatio: 0.14,
    reachScale: 0.86,
    destOffsetX: -11,
    waveFreq: 1.52,
    wavePhase: 3.35,
    waveAmp: -7.5,
    wrapY: 8,
    hookY: 3.5,
    curlInX: 9.5,
    rootWidth: 6.0,
    tipWidth: 1.0,
  },
];

// Tuned for Phase 3 pull (450-850ms) and Phase 4 merge & settle (850-1100ms)
const LIQUID_PROFILE = {
  headStiffness: 215,
  headDamping: 23.5,
  tailStiffness: 132,
  tailDamping: 19.2,
  cohesion: 265,
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function f(num) {
  return Number(num.toFixed(2));
}

/**
 * Generates a single continuous, strictly monotonic, C1-smooth SVG path
 * attached to x = 0 (the right edge of the left grey vertical strip).
 */
export function buildVerticalLiquidPath({
  whiteWidth,
  topY,
  botY,
  topVel = 0,
  botVel = 0,
  preStrain = 0,
  radialBloom = 0,
  baseHeight,
  rightMargin = 22,
  direction = 0,
}) {
  const halfH = Math.max(6, baseHeight * 0.5);
  const loY = Math.min(topY, botY);
  const hiY = Math.max(topY, botY);
  const sep = Math.max(0, hiY - loY);

  const cx = whiteWidth * 0.5;
  const rightXBase = Math.min(whiteWidth - rightMargin, cx + halfH + 2);
  const maxSpan = Math.max(36, rightXBase);

  const stretchT = clamp(sep / (baseHeight * 1.1), 0, 1);
  const topSpeed = clamp(Math.abs(topVel) / 520, 0, 1);
  const botSpeed = clamp(Math.abs(botVel) / 520, 0, 1);
  const avgSpeed = (topSpeed + botSpeed) * 0.5;

  // Include Phase 1 preStrain so the body visibly stretches/strains while tentacles pull
  const flowT =
    direction !== 0
      ? clamp(Math.max(stretchT, avgSpeed * 0.88, preStrain * 0.55), 0, 1)
      : 0;
  const leadEnergy =
    direction > 0
      ? clamp(Math.max(botSpeed * 0.72 + stretchT * 0.45, preStrain * 0.65), 0, 1)
      : direction < 0
        ? clamp(Math.max(topSpeed * 0.72 + stretchT * 0.45, preStrain * 0.65), 0, 1)
        : 0;
  const trailEnergy =
    direction > 0
      ? clamp(Math.max(topSpeed * 0.55 + stretchT * 0.7, preStrain * 0.42), 0, 1)
      : direction < 0
        ? clamp(Math.max(botSpeed * 0.55 + stretchT * 0.7, preStrain * 0.42), 0, 1)
        : 0;

  const captureSquash = clamp(radialBloom, -0.04, 0.06);

  const topHalfH =
    halfH *
    (1 -
      captureSquash * 0.85 +
      (direction < 0
        ? 0.28 * leadEnergy
        : direction > 0
          ? 0.36 * trailEnergy
          : 0));
  const botHalfH =
    halfH *
    (1 -
      captureSquash * 0.85 +
      (direction > 0
        ? 0.28 * leadEnergy
        : direction < 0
          ? 0.36 * trailEnergy
          : 0));

  const yTop = loY - topHalfH;
  const yBot = hiY + botHalfH;
  const totalH = Math.max(baseHeight * 0.88, yBot - yTop);

  const rightX = clamp(
    maxSpan * (1 - 0.2 * flowT + captureSquash * 0.7),
    42,
    whiteWidth - 8
  );

  const noseT =
    direction > 0
      ? 0.5 + 0.165 * flowT
      : direction < 0
        ? 0.5 - 0.165 * flowT
        : 0.5;
  const noseY = yTop + totalH * noseT;
  const upperH = Math.max(6, noseY - yTop);
  const lowerH = Math.max(6, yBot - noseY);

  const baseFilletY = Math.min(26, baseHeight * 0.48);
  const baseSpread = Math.min(34, maxSpan * 0.38);

  const filletTop = Math.max(
    11,
    baseFilletY *
    (1 +
      (direction > 0
        ? 0.74 * flowT
        : direction < 0
          ? -0.28 * leadEnergy
          : 0))
  );
  const filletBot = Math.max(
    11,
    baseFilletY *
    (1 +
      (direction < 0
        ? 0.74 * flowT
        : direction > 0
          ? -0.28 * leadEnergy
          : 0))
  );

  const neckTopX = clamp(
    baseSpread *
    (1 -
      (direction > 0
        ? 0.56 * flowT
        : direction < 0
          ? 0.28 * flowT
          : 0)),
    8,
    rightX - 18
  );
  const neckBotX = clamp(
    baseSpread *
    (1 -
      (direction < 0
        ? 0.56 * flowT
        : direction > 0
          ? 0.28 * flowT
          : 0)),
    8,
    rightX - 18
  );

  const baseR = Math.min(halfH, Math.max(8, rightX - Math.max(neckTopX, neckBotX)));
  const capTopX = clamp(
    rightX -
    baseR *
    (1 +
      (direction > 0
        ? 0.42 * flowT
        : direction < 0
          ? 0.16 * flowT
          : 0)),
    neckTopX + 2,
    rightX - 6
  );
  const capBotX = clamp(
    rightX -
    baseR *
    (1 +
      (direction < 0
        ? 0.42 * flowT
        : direction > 0
          ? 0.16 * flowT
          : 0)),
    neckBotX + 2,
    rightX - 6
  );

  const neckTopY = yTop;
  const neckBotY = yBot;

  const topTaper =
    direction > 0
      ? upperH * 0.28 * flowT
      : direction < 0
        ? upperH * 0.14 * flowT
        : 0;
  const botTaper =
    direction < 0
      ? lowerH * 0.28 * flowT
      : direction > 0
        ? lowerH * 0.14 * flowT
        : 0;

  const topCapY = neckTopY + topTaper;
  const botCapY = neckBotY - botTaper;

  const topSpanX = Math.max(1, capTopX - neckTopX);
  const botSpanX = Math.max(1, capBotX - neckBotX);

  const topNeckCtrlX = neckTopX + topSpanX * 0.36;
  const topNeckCtrlY = neckTopY + topTaper * 0.4;
  const topWallHandleX = neckTopX * 0.45;
  const topWallHandleY = Math.max(
    yTop - filletTop * 0.36,
    neckTopY -
    (topNeckCtrlY - neckTopY) * ((neckTopX - topWallHandleX) / Math.max(1, topNeckCtrlX - neckTopX))
  );

  const botNeckCtrlX = neckBotX + botSpanX * 0.36;
  const botNeckCtrlY = neckBotY - botTaper * 0.4;
  const botWallHandleX = neckBotX * 0.45;
  const botWallHandleY = Math.min(
    yBot + filletBot * 0.36,
    neckBotY +
    (neckBotY - botNeckCtrlY) * ((neckBotX - botWallHandleX) / Math.max(1, botNeckCtrlX - neckBotX))
  );

  const topOuterCapHandleX = capTopX - topSpanX * 0.38;
  const topOuterCapHandleY = topCapY - topTaper * 0.38;
  const rTopCapX = rightX - capTopX;
  const topRightCapSlopeY = Math.min(
    (noseY - topCapY) * 0.45,
    (topCapY - topOuterCapHandleY) * ((rTopCapX * KAPPA) / Math.max(1, capTopX - topOuterCapHandleX))
  );

  const botOuterCapHandleX = capBotX - botSpanX * 0.38;
  const botOuterCapHandleY = botCapY + botTaper * 0.38;
  const rBotCapX = rightX - capBotX;
  const botRightCapSlopeY = Math.min(
    (botCapY - noseY) * 0.45,
    (botOuterCapHandleY - botCapY) * ((rBotCapX * KAPPA) / Math.max(1, capBotX - botOuterCapHandleX))
  );

  return [
    `M 0 ${f(yTop - filletTop)}`,
    `C 0 ${f(yTop - filletTop * 0.36)}, ${f(topWallHandleX)} ${f(topWallHandleY)}, ${f(neckTopX)} ${f(neckTopY)}`,
    `C ${f(topNeckCtrlX)} ${f(topNeckCtrlY)}, ${f(topOuterCapHandleX)} ${f(topOuterCapHandleY)}, ${f(capTopX)} ${f(topCapY)}`,
    `C ${f(capTopX + rTopCapX * KAPPA)} ${f(topCapY + topRightCapSlopeY)}, ${f(rightX)} ${f(noseY - (noseY - topCapY) * KAPPA)}, ${f(rightX)} ${f(noseY)}`,
    `C ${f(rightX)} ${f(noseY + (botCapY - noseY) * KAPPA)}, ${f(capBotX + rBotCapX * KAPPA)} ${f(botCapY - botRightCapSlopeY)}, ${f(capBotX)} ${f(botCapY)}`,
    `C ${f(botOuterCapHandleX)} ${f(botOuterCapHandleY)}, ${f(botNeckCtrlX)} ${f(botNeckCtrlY)}, ${f(neckBotX)} ${f(neckBotY)}`,
    `C ${f(botWallHandleX)} ${f(botWallHandleY)}, 0 ${f(yBot + filletBot * 0.36)}, 0 ${f(yBot + filletBot)}`,
    'Z',
  ].join(' ');
}

function buildSmoothRibbonPath(pts, widths) {
  const n = pts.length;
  if (n < 3) return '';

  const left = [];
  const right = [];

  for (let i = 0; i < n; i += 1) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = widths[i];
    left.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
    right.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
  }

  const parts = [`M ${f(left[0].x)} ${f(left[0].y)}`];
  const tension = 1 / 6;

  for (let i = 0; i < n - 1; i += 1) {
    const p0 = left[Math.max(0, i - 1)];
    const p1 = left[i];
    const p2 = left[i + 1];
    const p3 = left[Math.min(n - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;
    parts.push(`C ${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(p2.x)} ${f(p2.y)}`);
  }

  const tip = pts[n - 1];
  const beforeTip = pts[n - 2];
  const tdx = tip.x - beforeTip.x;
  const tdy = tip.y - beforeTip.y;
  const tLen = Math.hypot(tdx, tdy) || 1;
  const tipExt = Math.max(1.2, widths[n - 1] * 1.35);
  const tipL = left[n - 1];
  const tipR = right[n - 1];
  const apexX = tip.x + (tdx / tLen) * tipExt;
  const apexY = tip.y + (tdy / tLen) * tipExt;
  parts.push(
    `C ${f(tipL.x + (tdx / tLen) * tipExt * 0.7)} ${f(tipL.y + (tdy / tLen) * tipExt * 0.7)}, ${f(apexX)} ${f(apexY)}, ${f(tipR.x)} ${f(tipR.y)}`
  );

  for (let i = n - 1; i > 0; i -= 1) {
    const p0 = right[Math.min(n - 1, i + 1)];
    const p1 = right[i];
    const p2 = right[i - 1];
    const p3 = right[Math.max(0, i - 2)];
    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;
    parts.push(`C ${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(p2.x)} ${f(p2.y)}`);
  }

  parts.push('Z');
  return parts.join(' ');
}

/**
 * Generates 5 staggered liquid tendrils anchored inside the leading half of the
 * main liquid body. During Phases 1-2 they extend and latch onto `targetCenter`;
 * during Phase 3 they stay anchored at `targetCenter` while pulling the body in.
 */
export function buildTendrilPaths({
  whiteWidth,
  topY,
  botY,
  tips,
  targetCenter,
  baseHeight,
  rightMargin = 22,
  direction = 0,
}) {
  if (direction === 0 || !tips || tips.length !== TENTACLE_CONFIGS.length) {
    return TENTACLE_CONFIGS.map(() => '');
  }

  const halfH = Math.max(6, baseHeight * 0.5);
  const cx = whiteWidth * 0.5;
  const maxSpan = Math.min(whiteWidth - rightMargin, cx + halfH + 2);
  const leadBodyY = direction > 0 ? Math.max(topY, botY) : Math.min(topY, botY);
  const bodySep = Math.abs(botY - topY);

  const rootY = leadBodyY - direction * halfH * 0.25;
  const remainingBodyDist = Math.abs(targetCenter - leadBodyY);
  const captureHold = smoothstep(Math.max(remainingBodyDist / 6, bodySep / 16));

  return TENTACLE_CONFIGS.map((cfg, idx) => {
    const tipY = tips[idx].y;
    const reachDist = (tipY - rootY) * direction;
    const reachEnv = smoothstep(reachDist / 10);
    const env = clamp(reachEnv * captureHold, 0, 1);

    if (env <= 0.02 || reachDist <= 4) {
      return '';
    }

    const tipDist = Math.abs(targetCenter - tipY);
    const arrivalT = smoothstep(1 - tipDist / Math.max(36, baseHeight * 1.15));
    const embrace = arrivalT * captureHold;

    // Pull tautness increases slightly during Phase 3 contraction as the body reels in
    const tautness = clamp(reachDist / Math.max(24, baseHeight * 1.2), 0.35, 1);

    const pts = [];
    const widths = [];
    const steps = 8;

    const endY = rootY + direction * reachDist * mix(1.0, cfg.reachScale, 1 - arrivalT * 0.7);
    const rootX = clamp(maxSpan * cfg.rootRatio, 10, maxSpan - 8);
    const maxSafeX = whiteWidth - 6;

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const wrapArc = Math.sin(t * Math.PI) * cfg.wrapY * embrace * direction;
      const hookBack =
        t > 0.65
          ? -direction * cfg.hookY * embrace * Math.pow((t - 0.65) / 0.35, 1.5)
          : 0;
      const y = rootY + (endY - rootY) * t + wrapArc + hookBack;

      const sWave =
        Math.sin(t * Math.PI * cfg.waveFreq + cfg.wavePhase) *
        cfg.waveAmp *
        env *
        tautness *
        t *
        (1 - 0.35 * t);
      const targetX = clamp(cx + cfg.destOffsetX, 10, maxSafeX);
      const baseX = rootX + (targetX - rootX) * smoothstep(t);
      const curlIn =
        t > 0.55
          ? cfg.curlInX * embrace * Math.pow((t - 0.55) / 0.45, 1.4)
          : 0;

      const x = clamp(baseX + sWave + curlIn, 4, maxSafeX);
      const w = (cfg.rootWidth * Math.pow(1 - t, 1.35) + cfg.tipWidth * t) * (0.45 + 0.55 * env);

      pts.push({ x, y });
      widths.push(Math.max(0.75, w));
    }

    return buildSmoothRibbonPath(pts, widths);
  });
}

function createInitialTips(y) {
  return TENTACLE_CONFIGS.map(() => ({ y, vel: 0 }));
}

/**
 * Advances the 4-phase reach-capture-pull-merge simulation by `dt` seconds:
 * - Phase 1 (0-350ms): Body stays anchored near origin (straining forward slightly)
 *   while staggered tentacles extend toward targetCenter.
 * - Phase 2 (300-450ms): Tentacle tips reach and curl onto targetCenter.
 * - Phase 3 (450-850ms): Anchored tentacles contract and pull the main body across.
 * - Phase 4 (850-1100ms): Main body captures destination icon and tentacles merge back.
 */
export function stepLiquidPhysics(state, target, dt) {
  const {
    topY,
    topVel,
    botY,
    botVel,
    tips = createInitialTips(direction < 0 ? topY : botY),
    radialBloom = 0,
    radialBloomVel = 0,
    whiteWidth,
    whiteWidthVel,
    elapsedMs = 0,
    anchorCenter = (topY + botY) * 0.5,
    isRedirect = false,
    direction,
  } = state;
  const { targetCenter, baseHeight, targetWhiteWidth, maxChannelSpan } = target;

  const topIsLead = direction <= 0;
  const nextElapsedMs = elapsedMs + dt * 1000;

  let nextTopY = topY;
  let nextTopVel = topVel;
  let nextBotY = botY;
  let nextBotVel = botVel;
  const nextTips = tips.map((t) => ({ y: t.y, vel: t.vel }));
  let nextBloom = radialBloom;
  let nextBloomVel = radialBloomVel;

  const steps = Math.max(1, Math.ceil(dt / FIXED_DT));
  const subDt = dt / steps;
  const captureZone = Math.max(36, baseHeight * 0.85);
  const pullStartMs = isRedirect ? 200 : 340;
  const pullRampMs = isRedirect ? 130 : 150;
  const jumpDist = Math.abs(targetCenter - anchorCenter);
  const strainShift = direction * Math.min(12, jumpDist * 0.08);

  let latestPreStrain = 0;

  for (let i = 0; i < steps; i += 1) {
    const stepMs = elapsedMs + ((i + 1) / steps) * dt * 1000;

    // 1. Advance staggered tentacle tips FIRST towards targetCenter
    const leadPos = direction < 0 ? nextTopY : nextBotY;
    const anchorRootY = leadPos - direction * baseHeight * 0.125;
    for (let j = 0; j < TENTACLE_CONFIGS.length; j += 1) {
      const cfg = TENTACLE_CONFIGS[j];
      const activeAtMs = isRedirect ? cfg.delayMs * 0.35 : cfg.delayMs;
      if (stepMs >= activeAtMs) {
        const fTip = cfg.tipStiffness * (targetCenter - nextTips[j].y) - cfg.tipDamping * nextTips[j].vel;
        nextTips[j].vel += fTip * subDt;
        nextTips[j].y += nextTips[j].vel * subDt;
      } else {
        nextTips[j].y = anchorRootY;
        nextTips[j].vel = direction < 0 ? nextTopVel : nextBotVel;
      }
    }

    // 2. Measure how anchored the tentacles are at targetCenter + time gate for Phase 3 pull
    const leadTipPos = nextTips[0].y;
    const tipProgress =
      jumpDist > 1
        ? clamp(Math.abs(leadTipPos - anchorCenter) / jumpDist, 0, 1)
        : 1;
    const timePull = smoothstep((stepMs - pullStartMs) / pullRampMs);
    const tipAnchorReady = smoothstep((tipProgress - 0.65) / 0.3);
    const pullFactor = timePull * tipAnchorReady;

    // Phase 1-2 pre-pull strain: body stays at origin, straining subtly toward the pulling tendrils
    const strainCurve = smoothstep(stepMs / 260) * (1 - pullFactor);
    latestPreStrain = strainCurve;

    const leadPullTarget = mix(anchorCenter + strainShift * strainCurve, targetCenter, pullFactor);
    const trailPullTarget = mix(anchorCenter, targetCenter, smoothstep((pullFactor - 0.08) / 0.92));

    const topTarget = topIsLead ? leadPullTarget : trailPullTarget;
    const botTarget = topIsLead ? trailPullTarget : leadPullTarget;

    const kTop = topIsLead ? LIQUID_PROFILE.headStiffness : LIQUID_PROFILE.tailStiffness;
    const dTop = topIsLead ? LIQUID_PROFILE.headDamping : LIQUID_PROFILE.tailDamping;
    const kBot = topIsLead ? LIQUID_PROFILE.tailStiffness : LIQUID_PROFILE.headStiffness;
    const dBot = topIsLead ? LIQUID_PROFILE.tailDamping : LIQUID_PROFILE.headDamping;

    const fTop = kTop * (topTarget - nextTopY) - dTop * nextTopVel;
    const fBot = kBot * (botTarget - nextBotY) - dBot * nextBotVel;

    const sep = nextBotY - nextTopY;
    const softSpan = Math.max(baseHeight * 0.82, maxChannelSpan * 0.64);
    let fCohesionTop = 0;
    let fCohesionBot = 0;

    if (sep > softSpan) {
      const excess = sep - softSpan;
      const kCohesion = LIQUID_PROFILE.cohesion;
      if (direction > 0) {
        fCohesionTop = kCohesion * excess;
      } else if (direction < 0) {
        fCohesionBot = -kCohesion * excess;
      } else {
        fCohesionTop = kCohesion * 0.5 * excess;
        fCohesionBot = -kCohesion * 0.5 * excess;
      }
    }

    nextTopVel += (fTop + fCohesionTop) * subDt;
    nextBotVel += (fBot + fCohesionBot) * subDt;

    nextTopY += nextTopVel * subDt;
    nextBotY += nextBotVel * subDt;

    if (nextTopY > nextBotY) {
      const mergedY = (nextTopY + nextBotY) * 0.5;
      const mergedVel = (nextTopVel + nextBotVel) * 0.5;
      nextTopY = mergedY;
      nextBotY = mergedY;
      nextTopVel = mergedVel;
      nextBotVel = mergedVel;
    }

    const nextSep = nextBotY - nextTopY;
    if (nextSep > maxChannelSpan) {
      const overflow = nextSep - maxChannelSpan;
      if (direction > 0) {
        nextTopY += overflow;
        nextTopVel = nextTopVel * 0.45 + nextBotVel * 0.55;
      } else if (direction < 0) {
        nextBotY -= overflow;
        nextBotVel = nextBotVel * 0.45 + nextTopVel * 0.55;
      }
    }

    // Phase 4 capture bloom when main body arrives at destination
    const updatedLeadPos = direction < 0 ? nextTopY : nextBotY;
    const trailPos = direction < 0 ? nextBotY : nextTopY;
    const leadDist = Math.abs(targetCenter - updatedLeadPos);
    const trailDist = Math.abs(targetCenter - trailPos);
    const inCaptureWindow =
      direction !== 0 &&
      pullFactor > 0.7 &&
      leadDist < captureZone &&
      trailDist < captureZone * 1.45 &&
      trailDist > 5;
    const desiredBloom = inCaptureWindow ? 0.048 * (1 - leadDist / captureZone) : 0;

    nextBloomVel += (220 * (desiredBloom - nextBloom) - 22 * nextBloomVel) * subDt;
    nextBloom += nextBloomVel * subDt;
  }

  const kWidth = 320;
  const dWidth = 36;
  const nextWhiteWidthVel =
    whiteWidthVel + (kWidth * (targetWhiteWidth - whiteWidth) - dWidth * whiteWidthVel) * dt;
  const nextWhiteWidth = whiteWidth + nextWhiteWidthVel * dt;

  const tipsSettled = nextTips.every(
    (t) => Math.abs(targetCenter - t.y) < SETTLE_POS_EPS && Math.abs(t.vel) < SETTLE_VEL_EPS
  );

  const settled =
    nextElapsedMs >= (isRedirect ? 340 : 480) &&
    Math.abs(targetCenter - nextTopY) < SETTLE_POS_EPS &&
    Math.abs(targetCenter - nextBotY) < SETTLE_POS_EPS &&
    Math.abs(nextTopVel) < SETTLE_VEL_EPS &&
    Math.abs(nextBotVel) < SETTLE_VEL_EPS &&
    tipsSettled &&
    Math.abs(nextBloom) < 0.002 &&
    Math.abs(nextBloomVel) < 0.02 &&
    Math.abs(targetWhiteWidth - nextWhiteWidth) < SETTLE_POS_EPS;

  return {
    topY: settled ? targetCenter : nextTopY,
    topVel: settled ? 0 : nextTopVel,
    botY: settled ? targetCenter : nextBotY,
    botVel: settled ? 0 : nextBotVel,
    tips: settled ? createInitialTips(targetCenter) : nextTips,
    preStrain: settled ? 0 : latestPreStrain,
    radialBloom: settled ? 0 : nextBloom,
    radialBloomVel: settled ? 0 : nextBloomVel,
    whiteWidth: settled ? targetWhiteWidth : nextWhiteWidth,
    whiteWidthVel: settled ? 0 : nextWhiteWidthVel,
    elapsedMs: settled ? 0 : nextElapsedMs,
    anchorCenter: settled ? targetCenter : anchorCenter,
    isRedirect: settled ? false : isRedirect,
    direction: settled ? 0 : direction,
    settled,
  };
}

function measurePillRect(containerEl, pillEl) {
  const containerRect = containerEl.getBoundingClientRect();
  const pillRect = pillEl.getBoundingClientRect();
  return {
    top: pillRect.top - containerRect.top,
    width: pillRect.width,
    height: pillRect.height,
  };
}

export default function LiquidNavIndicator({
  activeId,
  activeIndex,
  pillRefs,
  whiteWidth,
  buttonHeight,
  rightMargin = 22,
  color = '#5968FF',
}) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const tendrilRefs = useRef([]);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);

  const activeIdRef = useRef(activeId);
  const prevActiveIdRef = useRef(activeId);
  const prevIndexRef = useRef(activeIndex);
  const whiteWidthRef = useRef(whiteWidth);
  const rightMarginRef = useRef(rightMargin);
  const reducedMotionRef = useRef(false);

  const physicsRef = useRef(null);
  const targetRef = useRef(null);

  activeIdRef.current = activeId;
  whiteWidthRef.current = whiteWidth;
  rightMarginRef.current = rightMargin;

  const getContainerEl = () => svgRef.current?.parentElement ?? null;

  const syncArrivalAttributes = (currentState, currentTarget) => {
    const pills = pillRefs.current;
    if (!pills) return;

    const currentActiveId = activeIdRef.current;

    Object.entries(pills).forEach(([id, el]) => {
      if (!el) return;
      if (id !== currentActiveId) {
        if (el.getAttribute('data-liquid-arrived') !== 'false') {
          el.setAttribute('data-liquid-arrived', 'false');
        }
        return;
      }

      if (!currentState || !currentTarget || currentState.settled || reducedMotionRef.current) {
        if (el.getAttribute('data-liquid-arrived') !== 'true') {
          el.setAttribute('data-liquid-arrived', 'true');
        }
        return;
      }

      const halfH = currentTarget.baseHeight * 0.5;
      const liquidTop = currentState.topY - halfH;
      const liquidBot = currentState.botY + halfH;
      const targetTop = currentTarget.targetCenter - halfH;
      const targetBot = currentTarget.targetCenter + halfH;

      const overlap = Math.max(0, Math.min(liquidBot, targetBot) - Math.max(liquidTop, targetTop));
      const overlapRatio = overlap / Math.max(1, currentTarget.baseHeight);

      const arrived = overlapRatio >= 0.45 ? 'true' : 'false';

      if (el.getAttribute('data-liquid-arrived') !== arrived) {
        el.setAttribute('data-liquid-arrived', arrived);
      }
    });
  };

  const renderPathFromState = (state, target) => {
    const pathEl = pathRef.current;
    if (!pathEl || !state || !target) return;

    const d = buildVerticalLiquidPath({
      whiteWidth: state.whiteWidth,
      topY: state.topY,
      botY: state.botY,
      topVel: state.topVel,
      botVel: state.botVel,
      preStrain: state.preStrain ?? 0,
      radialBloom: state.radialBloom,
      baseHeight: target.baseHeight,
      rightMargin: rightMarginRef.current,
      direction: state.direction,
    });

    pathEl.setAttribute('d', d);

    const tendrilPaths =
      state.settled || reducedMotionRef.current
        ? TENTACLE_CONFIGS.map(() => '')
        : buildTendrilPaths({
          whiteWidth: state.whiteWidth,
          topY: state.topY,
          botY: state.botY,
          tips: state.tips,
          targetCenter: target.targetCenter,
          baseHeight: target.baseHeight,
          rightMargin: rightMarginRef.current,
          direction: state.direction,
        });

    for (let i = 0; i < TENTACLE_CONFIGS.length; i += 1) {
      const el = tendrilRefs.current[i];
      if (!el) continue;
      if (tendrilPaths[i]) el.setAttribute('d', tendrilPaths[i]);
      else el.removeAttribute('d');
    }
  };

  const stopAnimation = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const buildTargetFromRect = (rect, prevTarget) => {
    const baseHeight = rect.height;
    const targetCenter = rect.top + baseHeight * 0.5;
    const targetWhiteWidth = rect.width > 0 ? rect.width : whiteWidthRef.current;

    const prevCenter = prevTarget ? prevTarget.targetCenter : targetCenter;
    const jumpDist = Math.abs(targetCenter - prevCenter);
    const maxChannelSpan = clamp(jumpDist * 0.62, baseHeight * 0.88, baseHeight * 2.4);

    return {
      targetCenter,
      baseHeight,
      targetWhiteWidth,
      maxChannelSpan,
    };
  };

  const snapToActive = () => {
    const containerEl = getContainerEl();
    const activeEl = pillRefs.current?.[activeIdRef.current];
    if (!containerEl || !activeEl) return;

    const rect = measurePillRect(containerEl, activeEl);
    if (rect.width <= 0 || rect.height <= 0) return;

    const nextTarget = buildTargetFromRect(rect, null);
    const snappedState = {
      topY: nextTarget.targetCenter,
      topVel: 0,
      botY: nextTarget.targetCenter,
      botVel: 0,
      tips: createInitialTips(nextTarget.targetCenter),
      preStrain: 0,
      radialBloom: 0,
      radialBloomVel: 0,
      whiteWidth: nextTarget.targetWhiteWidth,
      whiteWidthVel: 0,
      elapsedMs: 0,
      anchorCenter: nextTarget.targetCenter,
      isRedirect: false,
      direction: 0,
      settled: true,
    };

    targetRef.current = nextTarget;
    physicsRef.current = snappedState;

    renderPathFromState(snappedState, nextTarget);
    syncArrivalAttributes(snappedState, nextTarget);
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now) => {
      const dt =
        clamp((now - (lastTimeRef.current ?? now)) / 1000, 0.001, 0.032) *
        ANIMATION_TIME_SCALE;
      lastTimeRef.current = now;

      const currentState = physicsRef.current;
      const currentTarget = targetRef.current;

      if (!currentState || !currentTarget) {
        stopAnimation();
        return;
      }

      const nextState = stepLiquidPhysics(currentState, currentTarget, dt);
      physicsRef.current = nextState;

      renderPathFromState(nextState, currentTarget);
      syncArrivalAttributes(nextState, currentTarget);

      if (nextState.settled) {
        stopAnimation();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const handleChange = (event) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        stopAnimation();
        snapToActive();
      }
    };

    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, []);

  useLayoutEffect(() => {
    const containerEl = getContainerEl();
    if (!containerEl) return undefined;

    let prevWidth = containerEl.clientWidth;
    let prevHeight = containerEl.clientHeight;

    const handleResize = () => {
      const activeEl = pillRefs.current?.[activeIdRef.current];
      if (!containerEl || !activeEl) return;

      const majorShift =
        Math.abs(containerEl.clientWidth - prevWidth) > 20 ||
        Math.abs(containerEl.clientHeight - prevHeight) > 30;

      prevWidth = containerEl.clientWidth;
      prevHeight = containerEl.clientHeight;

      if (majorShift || !physicsRef.current || physicsRef.current.settled) {
        stopAnimation();
        snapToActive();
        return;
      }

      const rect = measurePillRect(containerEl, activeEl);
      targetRef.current = buildTargetFromRect(rect, targetRef.current);
    };

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    observer?.observe(containerEl);
    window.addEventListener('resize', handleResize);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useLayoutEffect(() => {
    const containerEl = getContainerEl();
    const activeEl = pillRefs.current?.[activeId];
    if (!containerEl || !activeEl) return;

    const rect = measurePillRect(containerEl, activeEl);
    if (rect.width <= 0 || rect.height <= 0) return;

    if (reducedMotionRef.current || !physicsRef.current) {
      prevActiveIdRef.current = activeId;
      prevIndexRef.current = activeIndex;
      stopAnimation();
      snapToActive();
      return;
    }

    if (prevActiveIdRef.current === activeId && physicsRef.current.settled) {
      return;
    }

    const prevState = physicsRef.current;
    const nextTarget = buildTargetFromRect(rect, targetRef.current);
    const wasInFlight = !prevState.settled;

    let direction;
    if (prevState.settled) {
      if (activeIndex === prevIndexRef.current) {
        snapToActive();
        return;
      }
      direction = activeIndex > prevIndexRef.current ? 1 : -1;
    } else {
      const liveCenter = (prevState.topY + prevState.botY) * 0.5;
      const delta = nextTarget.targetCenter - liveCenter;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? 1 : -1;
      } else {
        direction = activeIndex >= prevIndexRef.current ? 1 : -1;
      }
    }

    prevActiveIdRef.current = activeId;
    prevIndexRef.current = activeIndex;

    const liveSpan = Math.max(
      Math.abs(nextTarget.targetCenter - prevState.topY),
      Math.abs(nextTarget.targetCenter - prevState.botY)
    );
    nextTarget.maxChannelSpan = clamp(
      liveSpan * 0.62,
      nextTarget.baseHeight * 0.88,
      nextTarget.baseHeight * 2.4
    );
    targetRef.current = nextTarget;

    const currentAnchorCenter = (prevState.topY + prevState.botY) * 0.5;

    physicsRef.current = {
      ...prevState,
      elapsedMs: 0,
      anchorCenter: currentAnchorCenter,
      isRedirect: wasInFlight,
      direction,
      settled: false,
    };

    syncArrivalAttributes(physicsRef.current, nextTarget);
    startLoop();
  }, [activeId, activeIndex]);

  useLayoutEffect(() => {
    if (!physicsRef.current || physicsRef.current.settled) {
      snapToActive();
    }
  }, [whiteWidth, buttonHeight, rightMargin]);

  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, []);

  const initialPath = buildVerticalLiquidPath({
    whiteWidth,
    topY: buttonHeight * 0.5,
    botY: buttonHeight * 0.5,
    baseHeight: buttonHeight,
    rightMargin,
    direction: 0,
  });

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {TENTACLE_CONFIGS.map((_, index) => (
        <path
          key={index}
          ref={(el) => {
            tendrilRefs.current[index] = el;
          }}
          fill={color}
          stroke="none"
        />
      ))}
      <path ref={pathRef} d={initialPath} fill={color} stroke="none" />
    </svg>
  );
}
