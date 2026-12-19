
/**
 * ExpertWave HD Motion Graphics & Audio Engine (60fps Broadcast-Grade Canvas 2D)
 * 10 Distinct Semantic Visual Scenes + Anti-Repeat Director + Smooth Transitions +
 * True Edge-TTS WordBoundary Sync + Multi-Layer Web Audio SFX + 8Mbps HD Export
 */

const EWEngine = (() => {
  const LAYOUT_LABELS = {
    hook_spotlight: 'Spotlight Hook',
    stat_gauge: 'Cockpit Stat Gauge',
    vs_duel: 'VS Arena Split',
    drain_alert: 'Focus Drain & ECG',
    growth_curve: 'Exponential Curve',
    timeline_flow: '3-Step Flow',
    mind_network: 'Habit Loop Cycle',
    money_stack: 'Finance Growth Bars',
    shield_rule: 'Golden Rule Shield',
    kinetic_quote: 'Kinetic Poster + Wave'
  };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutExpo = (t) => (clamp(t) === 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
  const easeOutBack = (t) => {
    const x = clamp(t), c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  // Deterministic ambient bokeh particles
  const PARTICLES = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 173 + 29) % 100) / 100,
    y: ((i * 293 + 17) % 100) / 100,
    r: 1.8 + (i % 5) * 1.1,
    spd: 0.012 + (i % 6) * 0.005,
    phase: i * 0.7
  }));

  // =========================================================================
  // 1. SMART SCRIPT-TO-SCENE DIRECTOR (10 Semantic Layouts + Anti-Repeat)
  // =========================================================================
  function extractHeroMetric(line) {
    const pct = line.match(/(\d+)\s*%/);
    if (pct) return { value: clamp(parseInt(pct[1], 10), 5, 100), display: `${pct[1]}%`, isPct: true, hasPhone: /फोन|phone|screen|स्क्रीन|mobile|मोबाइल/i.test(line) };
    const rs = line.match(/(₹\s?[\d,]+(?:\s*(?:k|lakh|crore|लाख|करोड़))?)/i);
    if (rs) return { value: 84, display: rs[1].replace(/\s+/g, ' ').toUpperCase(), isPct: false, hasPhone: false };
    const unit = line.match(/(\d+\s*(?:min|मिनट|दिन|days|साल|years|x|गुना|घंटे))/i);
    if (unit) return { value: 76, display: unit[1].toUpperCase(), isPct: false, hasPhone: /फोन|phone|screen|स्क्रीन/i.test(line) };
    const num = line.match(/\b(\d{1,3})\b/);
    if (num) return { value: clamp(parseInt(num[1], 10), 15, 96), display: num[1], isPct: false, hasPhone: false };
    return null;
  }

  function extractShortHeadline(line) {
    const words = line.replace(/[।.?!,]/g, '').split(/\s+/).filter(Boolean);
    return words.slice(0, 4).join(' ');
  }

  function analyzeScript(rawText) {
    const lines = rawText
      .split(/\n+|(?<=[।.?!])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2);

    const safeLines = lines.length ? lines : ['क्या आप जानते हैं?'];
    const usedHistory = [];
    const scenes = [];

    safeLines.forEach((line, idx) => {
      const lower = line.toLowerCase();
      const metric = extractHeroMetric(line);
      let type = 'kinetic_quote';

      if ((line.includes('?') || /क्या आप|did you|क्यों|कैसे|सच में/.test(lower)) && idx === 0) {
        type = 'hook_spotlight';
      } else if (/vs|versus|बनाम|अंतर|fark|लेकिन|जबकि|compared/.test(lower)) {
        type = 'vs_duel';
      } else if (/खत्म|गलती|नुकसान|बर्बाद|डर|महंगाई|धोखा|warning|loss|fail|avoid|destroy|khatam|galti|stress|तनाव/.test(lower)) {
        type = 'drain_alert';
      } else if (/₹|पैसा|करोड़|लाख|रुपए|saving|सेविंग|invest|निवेश|income|कमाई|budget/.test(lower) && !/कम्पाउंड|compound|बढ़ता|growth|3x|10x/.test(lower)) {
        type = 'money_stack';
      } else if (/कम्पाउंड|compound|बढ़ता|तेजी|बिजनेस|profit|growth|double|3x|10x|सफलता|success/.test(lower)) {
        type = 'growth_curve';
      } else if (/आदत|दिमाग|brain|habit|mind|focus|फोकस|psychology|साइकोलॉजी|loop/.test(lower) && !metric) {
        type = 'mind_network';
      } else if (/स्टेप|तरीके|tips|3 |तीन|1\.|2\.|3\.|follow|फॉलो/.test(lower)) {
        type = 'timeline_flow';
      } else if (/रूल|नियम|rule|नो स्क्रीन|no screen|आज से|शुरू करो|apply|secret|मंत्र/.test(lower)) {
        type = 'shield_rule';
      } else if (metric) {
        type = 'stat_gauge';
      } else if (line.includes('?')) {
        type = 'hook_spotlight';
      }

      // Strict anti-repeat across last 2 scenes so every cut feels fresh
      const last1 = usedHistory[usedHistory.length - 1];
      const last2 = usedHistory[usedHistory.length - 2];
      if (type === last1 || (safeLines.length > 3 && type === last2)) {
        const pool = ['stat_gauge', 'mind_network', 'timeline_flow', 'growth_curve', 'shield_rule', 'kinetic_quote', 'vs_duel', 'money_stack'];
        type = pool.find((p) => p !== last1 && p !== last2) || 'kinetic_quote';
      }
      usedHistory.push(type);

      const words = line.split(/\s+/).filter(Boolean);
      const estDur = Math.max(2.1, words.length * 0.40);

      scenes.push({
        index: idx,
        text: line,
        words,
        type,
        metric: metric || { value: 82, display: 'PRO', isPct: false, hasPhone: false },
        shortTitle: extractShortHeadline(line),
        duration: estDur,
        start: 0,
        end: 0,
        wordTimings: null // populated when Edge-TTS WordBoundary data is present
      });
    });

    let cur = 0;
    for (const sc of scenes) {
      sc.start = cur;
      sc.end = cur + sc.duration;
      cur = sc.end;
    }
    return { scenes, totalDuration: Math.max(2.2, cur) };
  }

  // Align scenes & word highlights to EXACT Edge-TTS WordBoundary timestamps
  function alignPlanWithBoundaries(plan, boundaries, audioDuration) {
    if (!boundaries || boundaries.length < 2) {
      const scale = audioDuration / plan.totalDuration;
      let cur = 0;
      for (const sc of plan.scenes) {
        sc.duration *= scale;
        sc.start = cur;
        sc.end = cur + sc.duration;
        cur = sc.end;
      }
      plan.totalDuration = audioDuration + 0.35;
      return plan;
    }

    const totalWords = plan.scenes.reduce((s, sc) => s + sc.words.length, 0);
    let bIdx = 0;
    for (let si = 0; si < plan.scenes.length; si++) {
      const sc = plan.scenes[si];
      const share = Math.max(1, Math.round((sc.words.length / totalWords) * boundaries.length));
      const slice = si === plan.scenes.length - 1
        ? boundaries.slice(bIdx)
        : boundaries.slice(bIdx, Math.min(boundaries.length, bIdx + share));
      bIdx += slice.length;

      if (slice.length > 0) {
        sc.start = si === 0 ? 0 : plan.scenes[si - 1].end;
        const lastB = slice[slice.length - 1];
        sc.end = si === plan.scenes.length - 1
          ? audioDuration + 0.35
          : Math.max(sc.start + 0.7, lastB.start + lastB.duration + 0.08);
        sc.duration = sc.end - sc.start;
        sc.wordTimings = slice;
      }
    }
    plan.totalDuration = audioDuration + 0.35;
    return plan;
  }

  // =========================================================================
  // 2. THEME PALETTE (True Dark Studio & High-Contrast White Editorial)
  // =========================================================================
  function getPalette(theme, sceneType) {
    const dark = theme === 'dark';
    const accents = {
      hook_spotlight: dark ? '#38bdf8' : '#0284c7',
      stat_gauge: dark ? '#c4f135' : '#16a34a',
      vs_duel: dark ? '#a855f7' : '#7c3aed',
      drain_alert: '#f43f5e',
      growth_curve: dark ? '#10b981' : '#059669',
      timeline_flow: dark ? '#38bdf8' : '#2563eb',
      mind_network: dark ? '#f59e0b' : '#d97706',
      money_stack: dark ? '#c4f135' : '#15803d',
      shield_rule: dark ? '#c4f135' : '#059669',
      kinetic_quote: dark ? '#f59e0b' : '#ea580c'
    };
    const accent = accents[sceneType] || (dark ? '#c4f135' : '#16a34a');
    return {
      dark,
      bg: dark ? '#07090e' : '#f4f6fa',
      bg2: dark ? '#0d121d' : '#e9eef6',
      card: dark ? 'rgba(18, 23, 36, 0.90)' : 'rgba(255, 255, 255, 0.94)',
      cardSolid: dark ? '#121724' : '#ffffff',
      cardSoft: dark ? '#1c2438' : '#e8edf5',
      border: dark ? 'rgba(255,255,255,0.13)' : 'rgba(15,23,42,0.12)',
      grid: dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.055)',
      text: dark ? '#f8fafc' : '#0f172a',
      muted: dark ? '#94a3b8' : '#475569',
      accent,
      pillBg: dark ? '#c4f135' : '#0f172a',
      pillText: dark ? '#090b10' : '#ffffff',
      particle: dark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.12)'
    };
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  // =========================================================================
  // 3. BROADCAST-GRADE 60FPS CANVAS RENDERER
  // =========================================================================
  function drawFrame(ctx, W, H, plan, t, opts) {
    const { theme = 'dark', badgeText = 'SMART INSIGHTS' } = opts;
    const isL = W > H;
    const scene = plan.scenes.find((s) => t >= s.start && t < s.end) || plan.scenes[plan.scenes.length - 1];
    const st = Math.max(0, t - scene.start);
    const sd = Math.max(0.5, scene.duration);
    const pal = getPalette(theme, scene.type);

    // 1. Deep Atmospheric Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, pal.bg);
    bgGrad.addColorStop(1, pal.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Dual Breathing Aurora Light Orbs (living motion)
    const orb1X = W * (0.5 + 0.14 * Math.sin(t * 0.9));
    const orb1Y = H * (isL ? 0.40 : 0.36) + 28 * Math.cos(t * 0.7);
    const g1 = ctx.createRadialGradient(orb1X, orb1Y, 20, orb1X, orb1Y, Math.min(W, H) * 0.62);
    g1.addColorStop(0, pal.accent + (pal.dark ? '34' : '24'));
    g1.addColorStop(0.55, pal.accent + (pal.dark ? '0e' : '08'));
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // 3. Subtle Animated Architectural Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1.5;
    const step = isL ? 84 : 92;
    const driftY = (t * 14) % step;
    ctx.beginPath();
    for (let x = 0; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = -step; y < H + step; y += step) { ctx.moveTo(0, y + driftY); ctx.lineTo(W, y + driftY); }
    ctx.stroke();

    // 4. Floating Bokeh Particles
    for (const p of PARTICLES) {
      const px = p.x * W + Math.sin(t * 1.2 + p.phase) * 14;
      const py = (((p.y - t * p.spd) % 1) + 1) % 1 * H;
      ctx.fillStyle = pal.particle;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Top Progress Bar + Broadcast Topic Pill
    const pad = isL ? 72 : 58;
    const barY = isL ? 40 : 66;
    ctx.fillStyle = pal.border;
    rr(ctx, pad, barY, W - pad * 2, 10, 5);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    rr(ctx, pad, barY, Math.max(16, (W - pad * 2) * clamp(t / plan.totalDuration)), 10, 5);
    ctx.fill();

    const cleanBadge = (badgeText || 'SMART INSIGHTS').toUpperCase();
    ctx.font = '800 25px "Plus Jakarta Sans", sans-serif';
    const bw = Math.min(480, ctx.measureText(cleanBadge).width + 82);
    ctx.fillStyle = pal.cardSolid;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    rr(ctx, pad, barY + 28, bw, 52, 26);
    ctx.fill(); ctx.stroke();
    // Live pulsing dot
    const pulseR = 7 + Math.sin(t * 7) * 2;
    ctx.fillStyle = pal.accent;
    ctx.beginPath(); ctx.arc(pad + 28, barY + 54, pulseR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(cleanBadge, pad + 50, barY + 55);

    // Scene Counter Pill (top right)
    const scLabel = `0${scene.index + 1} / 0${plan.scenes.length}`;
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    const sw = 128;
    ctx.fillStyle = pal.cardSolid;
    rr(ctx, W - pad - sw, barY + 28, sw, 52, 26);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.muted;
    ctx.textAlign = 'center';
    ctx.fillText(scLabel, W - pad - sw / 2, barY + 55);

    // 6. Camera Living Zoom + Smooth Scene Enter/Exit Transition
    const enter = easeOutExpo(st / 0.42);
    const exit = clamp((sd - st) / 0.22);
    const camScale = lerp(0.95, 1.0, enter) * lerp(1.0, 1.028, clamp(st / sd));
    const cardW = isL ? 1200 : 920;
    const cardH = isL ? 550 : 910;
    const cardX = (W - cardW) / 2;
    const cardY = isL ? 156 : 325;
    const cx = W / 2;
    const cy = cardY + cardH / 2;

    ctx.save();
    ctx.globalAlpha = clamp(enter * 1.4) * clamp(exit * 1.6);
    ctx.translate(cx, cy);
    ctx.scale(camScale, camScale);
    ctx.translate(-cx, -cy);

    // Frosted Glass Hero Stage Card with Rim Highlight
    ctx.save();
    ctx.shadowColor = pal.dark ? 'rgba(0,0,0,0.58)' : 'rgba(15,23,42,0.12)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = pal.card;
    rr(ctx, cardX, cardY, cardW, cardH, 46);
    ctx.fill();
    ctx.restore();

    const rimGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    rimGrad.addColorStop(0, pal.accent + 'aa');
    rimGrad.addColorStop(0.5, pal.border);
    rimGrad.addColorStop(1, pal.accent + '44');
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 3.5;
    rr(ctx, cardX, cardY, cardW, cardH, 46);
    ctx.stroke();

    // =========================================================================
    // 7. 10 DISTINCT BROADCAST-GRADE SEMANTIC VISUAL SCENES
    // =========================================================================
    if (scene.type === 'hook_spotlight') {
      const s = easeOutBack(st / 0.5);
      // Concentric radar ripples
      for (let i = 0; i < 3; i++) {
        const rp = ((st * 0.7 + i * 0.33) % 1);
        const rrRad = (isL ? 110 : 165) + rp * (isL ? 115 : 170);
        ctx.strokeStyle = pal.accent + Math.round((1 - rp) * 90).toString(16).padStart(2, '0');
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy - 55, rrRad, 0, Math.PI * 2); ctx.stroke();
      }
      const r = (isL ? 112 : 168) * clamp(s, 0.2, 1.06);
      ctx.fillStyle = pal.cardSoft;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy - 55, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.accent;
      ctx.font = `900 ${Math.round(r * 1.1)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, cy - 50);

      ctx.fillStyle = pal.text;
      ctx.font = `900 ${isL ? 56 : 72}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('DID YOU KNOW?', cx, cy + r + 62);
      ctx.fillStyle = pal.muted;
      ctx.font = '700 32px "Noto Sans Devanagari", sans-serif';
      ctx.fillText(scene.shortTitle, cx, cy + r + 122);
    }

    else if (scene.type === 'stat_gauge') {
      const prog = easeOutExpo(st / Math.min(1.45, sd * 0.58));
      const r = isL ? 148 : 215;
      const gCy = cy - (isL ? 12 : 85);

      // Cockpit precision ticks
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2 - Math.PI / 2;
        const inner = r + 24, outer = r + (i % 3 === 0 ? 40 : 32);
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = i % 3 === 0 ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, gCy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * outer, gCy + Math.sin(ang) * outer);
        ctx.stroke();
      }

      // Base ring + Glowing active sweep
      ctx.strokeStyle = pal.cardSoft;
      ctx.lineWidth = 30;
      ctx.beginPath(); ctx.arc(cx, gCy, r, 0, Math.PI * 2); ctx.stroke();

      const endAng = -Math.PI / 2 + Math.PI * 2 * (scene.metric.value / 100) * prog;
      ctx.save();
      ctx.shadowColor = pal.accent;
      ctx.shadowBlur = 24;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 30;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, gCy, r, -Math.PI / 2, endAng); ctx.stroke();
      ctx.restore();

      // Glowing tip orb
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(endAng) * r, gCy + Math.sin(endAng) * r, 11, 0, Math.PI * 2);
      ctx.fill();

      const disp = scene.metric.isPct ? `${Math.round(scene.metric.value * prog)}%` : scene.metric.display;
      ctx.fillStyle = pal.text;
      ctx.font = `900 ${isL ? 112 : 148}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(disp, cx, gCy - 12);
      ctx.fillStyle = pal.accent;
      ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('VERIFIED STAT', cx, gCy + 82);

      // Sub-card (Smartphone + Notification Ping if phone mentioned, else key phrase)
      if (!isL) {
        const subY = cardY + cardH - 210;
        const subS = easeOutBack((st - 0.35) / 0.45);
        ctx.save();
        ctx.globalAlpha = clamp(subS);
        ctx.fillStyle = pal.cardSoft;
        ctx.strokeStyle = pal.accent + '66';
        ctx.lineWidth = 2.5;
        rr(ctx, cx - 350, subY, 700, 148, 30);
        ctx.fill(); ctx.stroke();

        // Vector Phone Icon + Pulsing Red Notification Dot
        const px = cx - 305, py = subY + 22;
        ctx.fillStyle = pal.bg;
        ctx.strokeStyle = pal.text;
        ctx.lineWidth = 4;
        rr(ctx, px, py, 72, 104, 14);
        ctx.fill(); ctx.stroke();
        const dotR = 13 + Math.sin(st * 9) * 3;
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(px + 68, py + 12, dotR, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = pal.text;
        ctx.font = '800 36px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(scene.words.slice(0, 4).join(' '), px + 104, subY + 56);
        ctx.fillStyle = pal.muted;
        ctx.font = '600 26px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
        ctx.fillText(scene.words.slice(4, 9).join(' ') || 'DATA BREAKDOWN', px + 104, subY + 104);
        ctx.restore();
      }
    }

    else if (scene.type === 'vs_duel') {
      const s = easeOutExpo(st / 0.55);
      const boxW = cardW * 0.415;
      const boxH = cardH * 0.66;
      const by = cy - boxH / 2 + 18;

      // Left Card (Old / Risk)
      const lx = cardX + 42 - (1 - s) * 60;
      ctx.fillStyle = pal.dark ? '#23131b' : '#fff1f2';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 4;
      rr(ctx, lx, by, boxW, boxH, 32);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.font = '900 72px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✕', lx + boxW / 2, by + boxH * 0.34);
      ctx.fillStyle = pal.text;
      ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('OLD TRAP', lx + boxW / 2, by + boxH * 0.64);
      ctx.fillStyle = pal.muted;
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('LOW LEVERAGE', lx + boxW / 2, by + boxH * 0.78);

      // Right Card (Smart / System)
      const rx = cardX + cardW - 42 - boxW + (1 - s) * 60;
      ctx.fillStyle = pal.dark ? '#0f261d' : '#ecfdf5';
      ctx.strokeStyle = '#10b981';
      rr(ctx, rx, by, boxW, boxH, 32);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.font = '900 72px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('✓', rx + boxW / 2, by + boxH * 0.34);
      ctx.fillStyle = pal.text;
      ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('NEW SYSTEM', rx + boxW / 2, by + boxH * 0.64);
      ctx.fillStyle = pal.muted;
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('HIGH GROWTH', rx + boxW / 2, by + boxH * 0.78);

      // Center Glowing VS Crest
      const vsR = 58 * easeOutBack(st / 0.6);
      ctx.save();
      ctx.shadowColor = pal.accent;
      ctx.shadowBlur = 28;
      ctx.fillStyle = pal.accent;
      ctx.beginPath(); ctx.arc(cx, cy + 18, Math.max(10, vsR), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 42px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('VS', cx, cy + 20);
    }

    else if (scene.type === 'drain_alert') {
      const drain = easeOutCubic(clamp((st - 0.12) / Math.min(2.1, sd * 0.7)));
      const pct = Math.round(100 - 82 * drain);
      const col = pct > 60 ? '#c4f135' : pct > 35 ? '#f59e0b' : '#f43f5e';

      ctx.fillStyle = '#f43f5e';
      ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('⚠ CRITICAL DROP DETECTED', cx, cardY + 84);

      ctx.fillStyle = col;
      ctx.font = `900 ${isL ? 132 : 178}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(`${pct}%`, cx, cardY + (isL ? 215 : 265));

      // Multi-cell segmented battery/energy meter
      const cells = 10;
      const bx = cardX + 76, bw2 = cardW - 152, by2 = cardY + (isL ? 320 : 415);
      const gap = 12;
      const cellW = (bw2 - gap * (cells - 1)) / cells;
      const activeCells = Math.ceil((pct / 100) * cells);
      for (let i = 0; i < cells; i++) {
        ctx.fillStyle = i < activeCells ? col : pal.cardSoft;
        rr(ctx, bx + i * (cellW + gap), by2, cellW, 68, 12);
        ctx.fill();
      }

      // Glowing Area-Fill Downward ECG Curve
      if (!isL) {
        const pts = [
          [bx, by2 + 150], [bx + bw2 * 0.25, by2 + 175],
          [bx + bw2 * 0.50, by2 + 240], [bx + bw2 * 0.75, by2 + 315], [bx + bw2, by2 + 365]
        ];
        const progressIdx = 1 + (pts.length - 1) * drain;
        const fullIdx = Math.floor(progressIdx);
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < Math.min(pts.length, fullIdx + 1); i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 10;
        ctx.lineJoin = 'round';
        ctx.stroke();
        // Area fill under curve
        const lastP = pts[Math.min(pts.length - 1, fullIdx)];
        ctx.lineTo(lastP[0], by2 + 410);
        ctx.lineTo(pts[0][0], by2 + 410);
        ctx.closePath();
        const ag = ctx.createLinearGradient(0, by2 + 150, 0, by2 + 410);
        ag.addColorStop(0, 'rgba(244,63,94,0.34)');
        ag.addColorStop(1, 'rgba(244,63,94,0.0)');
        ctx.fillStyle = ag;
        ctx.fill();
      }
    }

    else if (scene.type === 'growth_curve') {
      const g = easeOutExpo(st / Math.min(1.7, sd * 0.68));
      ctx.fillStyle = pal.accent;
      ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('↗ COMPOUNDING MOMENTUM', cx, cardY + 82);

      const x0 = cardX + 90, x1 = cardX + cardW - 90;
      const yBottom = cardY + cardH - 110;
      const yTop = cardY + 175;
      const steps = 40;
      const maxStep = Math.max(2, Math.floor(steps * g));

      ctx.beginPath();
      for (let i = 0; i <= maxStep; i++) {
        const u = i / steps;
        const px = lerp(x0, x1, u);
        const py = lerp(yBottom, yTop, Math.pow(u, 2.2));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.save();
      ctx.shadowColor = pal.accent;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Gradient fill under exponential curve
      const endU = maxStep / steps;
      ctx.lineTo(lerp(x0, x1, endU), yBottom);
      ctx.lineTo(x0, yBottom);
      ctx.closePath();
      const fg = ctx.createLinearGradient(0, yTop, 0, yBottom);
      fg.addColorStop(0, pal.accent + '48');
      fg.addColorStop(1, pal.accent + '00');
      ctx.fillStyle = fg;
      ctx.fill();

      // Glowing tip dot + multiplier badge
      const tipX = lerp(x0, x1, endU);
      const tipY = lerp(yBottom, yTop, Math.pow(endU, 2.2));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(tipX, tipY, 14, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = pal.text;
      ctx.font = `900 ${isL ? 78 : 108}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(`${(1 + 9 * g).toFixed(1)}X`, x0 + 18, yTop + 62);
    }

    else if (scene.type === 'timeline_flow') {
      ctx.fillStyle = pal.accent;
      ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('ACTION BLUEPRINT', cx, cardY + 82);

      const items = [
        { num: '01', title: 'START NOW', sub: 'Zero delay execution' },
        { num: '02', title: 'STAY CONSISTENT', sub: 'Daily compounding habit' },
        { num: '03', title: 'SCALE RESULTS', sub: 'Long-term clarity & focus' }
      ];
      const startY = cardY + (isL ? 148 : 195);
      const rowH = isL ? 115 : 195;
      items.forEach((it, idx) => {
        const rowP = easeOutBack(clamp((st - idx * 0.25) / 0.45));
        const ry = startY + idx * (rowH + 22);
        ctx.save();
        ctx.globalAlpha = clamp(rowP);
        ctx.fillStyle = pal.cardSoft;
        ctx.strokeStyle = idx === 2 ? pal.accent : pal.border;
        ctx.lineWidth = 3;
        rr(ctx, cardX + 64 + (1 - clamp(rowP)) * 60, ry, cardW - 128, rowH, 28);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = pal.accent;
        rr(ctx, cardX + 94, ry + rowH / 2 - 34, 84, 68, 18);
        ctx.fill();
        ctx.fillStyle = '#090b10';
        ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(it.num, cardX + 136, ry + rowH / 2 + 2);

        ctx.fillStyle = pal.text;
        ctx.font = `800 ${isL ? 32 : 40}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(it.title, cardX + 206, ry + rowH / 2 - (isL ? 14 : 20));
        ctx.fillStyle = pal.muted;
        ctx.font = `600 ${isL ? 22 : 28}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(it.sub, cardX + 206, ry + rowH / 2 + (isL ? 20 : 28));
        ctx.restore();
      });
    }

    else if (scene.type === 'mind_network') {
      ctx.fillStyle = pal.accent;
      ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('PSYCHOLOGY LOOP', cx, cardY + 82);

      const rad = isL ? 145 : 225;
      const oCy = cy + 25;
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 14]);
      ctx.beginPath(); ctx.arc(cx, oCy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting energy pulse
      const orbAng = st * 2.2 - Math.PI / 2;
      ctx.save();
      ctx.shadowColor = pal.accent;
      ctx.shadowBlur = 26;
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(orbAng) * rad, oCy + Math.sin(orbAng) * rad, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const nodes = ['TRIGGER', 'ACTION', 'RESULT'];
      nodes.forEach((lbl, i) => {
        const a = (i * (Math.PI * 2)) / 3 - Math.PI / 2;
        const nx = cx + Math.cos(a) * rad;
        const ny = oCy + Math.sin(a) * rad;
        ctx.fillStyle = pal.cardSolid;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 4;
        rr(ctx, nx - 105, ny - 38, 210, 76, 24);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = pal.text;
        ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(lbl, nx, ny + 2);
      });
    }

    else if (scene.type === 'money_stack') {
      const g = easeOutExpo(st / Math.min(1.4, sd * 0.6));
      ctx.fillStyle = pal.accent;
      ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('₹ WEALTH ENGINE', cx, cardY + 84);

      const bars = [0.26, 0.42, 0.58, 0.78, 1.0];
      const baseBottom = cardY + cardH - 110;
      const maxH = cardH * 0.54;
      const barW = (cardW - 220) / bars.length - 26;
      bars.forEach((v, i) => {
        const bh = Math.max(18, maxH * v * clamp(g * 1.45 - i * 0.1));
        const bx = cardX + 110 + i * (barW + 26);
        const bg = ctx.createLinearGradient(0, baseBottom - bh, 0, baseBottom);
        if (i === bars.length - 1) {
          bg.addColorStop(0, pal.accent);
          bg.addColorStop(1, pal.accent + '44');
        } else {
          bg.addColorStop(0, pal.cardSoft);
          bg.addColorStop(1, pal.border);
        }
        ctx.fillStyle = bg;
        rr(ctx, bx, baseBottom - bh, barW, bh, 18);
        ctx.fill();
      });

      if (scene.metric && scene.metric.display !== 'PRO') {
        ctx.fillStyle = pal.text;
        ctx.font = `900 ${isL ? 68 : 96}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(scene.metric.display, cx, cardY + 185);
      }
    }

    else if (scene.type === 'shield_rule') {
      const s = easeOutBack(st / 0.48);
      const r = (isL ? 96 : 142) * clamp(s, 0.25, 1.06);
      const scy = cardY + (isL ? 195 : 295);

      // Subtle light rays behind shield
      ctx.save();
      ctx.translate(cx, scy);
      ctx.rotate(st * 0.25);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = pal.accent + '18';
        ctx.fillRect(-10, -r * 1.65, 20, r * 3.3);
      }
      ctx.restore();

      ctx.fillStyle = pal.accent + '22';
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, scy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Animated checkmark
      const ck = easeOutCubic((st - 0.18) / 0.35);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.36, scy + 4);
      if (ck < 0.5) {
        const k = ck * 2;
        ctx.lineTo(lerp(cx - r * 0.36, cx - r * 0.08, k), lerp(scy + 4, scy + r * 0.34, k));
      } else {
        const k = (ck - 0.5) * 2;
        ctx.lineTo(cx - r * 0.08, scy + r * 0.34);
        ctx.lineTo(lerp(cx - r * 0.08, cx + r * 0.42, k), lerp(scy + r * 0.34, scy - r * 0.28, k));
      }
      ctx.stroke();

      ctx.fillStyle = pal.text;
      ctx.font = `900 ${isL ? 72 : 108}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(scene.metric.display !== 'PRO' ? scene.metric.display : '1 GOLDEN RULE', cx, cardY + (isL ? 375 : 565));
      ctx.fillStyle = pal.accent;
      ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('START TODAY', cx, cardY + (isL ? 458 : 675));
    }

    else {
      // kinetic_quote + Live Audio Waveform Visualizer
      const sw = easeOutExpo(st / 0.5);
      ctx.fillStyle = pal.accent;
      rr(ctx, cx - 150 * sw, cardY + 95, 300 * sw, 12, 6);
      ctx.fill();

      ctx.fillStyle = pal.text;
      ctx.font = `800 ${isL ? 54 : 66}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const wds = scene.words;
      const mid = Math.ceil(wds.length / 2);
      ctx.fillText(wds.slice(0, mid).join(' '), cx, cy - 55);
      ctx.fillText(wds.slice(mid).join(' '), cx, cy + 45);

      // Animated audio waveform bars at card bottom
      const bars = 22;
      const waveW = cardW * 0.56;
      const bx0 = cx - waveW / 2;
      const by0 = cardY + cardH - 110;
      for (let i = 0; i < bars; i++) {
        const h = 16 + Math.abs(Math.sin(t * 9 + i * 0.65)) * 54;
        ctx.fillStyle = i % 3 === 0 ? pal.accent : pal.muted;
        rr(ctx, bx0 + i * (waveW / bars), by0 - h / 2, 10, h, 5);
        ctx.fill();
      }
    }

    ctx.restore(); // end camera zoom transform

    // =========================================================================
    // 8. WORD-BY-WORD MILLISECOND-SYNCED KINETIC CAPTIONS
    // =========================================================================
    let activeIdx = 0;
    if (scene.wordTimings && scene.wordTimings.length > 0) {
      let matched = 0;
      for (let i = 0; i < scene.wordTimings.length; i++) {
        if (t >= scene.wordTimings[i].start) matched = i;
      }
      activeIdx = Math.min(scene.words.length - 1, Math.floor((matched / scene.wordTimings.length) * scene.words.length));
    } else {
      activeIdx = Math.min(scene.words.length - 1, Math.floor(clamp(st / sd) * scene.words.length));
    }

    const chunkSize = isL ? 7 : 4;
    const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
    const visibleWords = scene.words.slice(chunkStart, chunkStart + chunkSize);

    const capFont = isL ? 52 : 62;
    ctx.font = `800 ${capFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    const spaceW = 22;
    const widths = visibleWords.map((w) => ctx.measureText(w).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, visibleWords.length - 1);
    let wx = (W - totalW) / 2;
    const wy = isL ? H - 140 : H - 345;

    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    visibleWords.forEach((w, wi) => {
      const gIdx = chunkStart + wi;
      if (gIdx === activeIdx) {
        ctx.save();
        ctx.shadowColor = pal.pillBg + '88';
        ctx.shadowBlur = 22;
        ctx.fillStyle = pal.pillBg;
        rr(ctx, wx - 18, wy - capFont * 0.64, widths[wi] + 36, capFont * 1.28, 18);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = pal.pillText;
        ctx.fillText(w, wx, wy + 2);
      } else {
        ctx.fillStyle = gIdx < activeIdx ? pal.text : pal.muted;
        ctx.fillText(w, wx, wy + 2);
      }
      wx += widths[wi] + spaceW;
    });
  }

  // =========================================================================
  // 4. MULTI-LAYER PROCEDURAL WEB AUDIO SFX ENGINE (Filtered Chords + Whoosh)
  // =========================================================================
  function scheduleCinematicAudio(audioCtx, dest, plan, theme) {
    const now = audioCtx.currentTime;
    const dur = plan.totalDuration;

    // Warm low-pass filtered ambient chord pad (C2 + G2 + D3 for Dark, C3 + G3 + E4 for White)
    const freqs = theme === 'dark' ? [65.41, 98.0, 146.83] : [130.81, 196.0, 246.94];
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(theme === 'dark' ? 320 : 520, now);

    const padGain = audioCtx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.032, now + 0.5);
    padGain.gain.setValueAtTime(0.032, now + Math.max(0.6, dur - 0.6));
    padGain.gain.linearRampToValueAtTime(0.0001, now + dur);

    filter.connect(padGain);
    padGain.connect(dest);

    freqs.forEach((f) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.15);
    });

    // Filtered air Whoosh + Sub-Drop Pop on every scene transition
    const noiseLen = Math.floor(audioCtx.sampleRate * 0.24);
    const noiseBuf = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / noiseLen);

    for (const sc of plan.scenes) {
      const ts = now + sc.start;
      // Sub pop
      const pop = audioCtx.createOscillator();
      const popG = audioCtx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(420, ts);
      pop.frequency.exponentialRampToValueAtTime(75, ts + 0.14);
      popG.gain.setValueAtTime(0.14, ts);
      popG.gain.exponentialRampToValueAtTime(0.001, ts + 0.16);
      pop.connect(popG);
      popG.connect(dest);
      pop.start(ts);
      pop.stop(ts + 0.17);

      // Filtered air whoosh
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(450, ts);
      bp.frequency.exponentialRampToValueAtTime(1900, ts + 0.22);
      bp.Q.value = 1.6;
      const wg = audioCtx.createGain();
      wg.gain.setValueAtTime(0.065, ts);
      wg.gain.exponentialRampToValueAtTime(0.001, ts + 0.23);
      src.connect(bp);
      bp.connect(wg);
      wg.connect(dest);
      src.start(ts);
    }
  }

  return {
    LAYOUT_LABELS,
    analyzeScript,
    alignPlanWithBoundaries,
    drawFrame,
    scheduleCinematicAudio
  };
})();

if (typeof module !== 'undefined') module.exports = EWEngine;
