// Hand-rolled SVG charts for Hearth & Ledger — no chart library, no network.
//  - donut(parts): spending share by category
//  - groupedBars(months, income, spending): six months, income vs spending
//  - hbarList is done in HTML (views.js) with plain divs.

export function donut(parts, { size = 220, thickness = 34 } = {}) {
  // parts: [{label, value, color}] — values must sum to > 0.
  const total = parts.reduce((s, p) => s + p.value, 0);
  if (total <= 0) return '<p class="empty">No spending in this month yet.</p>';
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = parts.map((p) => {
    const frac = p.value / total;
    const len = frac * circ;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="${thickness}" stroke-dasharray="${Math.max(0, len - 1.5).toFixed(1)} ${(circ - len + 1.5).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"><title>${p.label}: ${p.value.toFixed(0)} (${(frac * 100).toFixed(1)}%)</title></circle>`;
    offset += len;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category" style="transform: rotate(-90deg)">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee7d3" stroke-width="${thickness}"/>
    ${rings}</svg>`;
}

export function groupedBars(months, income, spending, { width = 640, height = 260 } = {}) {
  const padL = 52, padR = 10, padT = 26, padB = 28;
  const max = Math.ceil((Math.max(...income, ...spending) * 1.1) / 1000) * 1000;
  const groupW = (width - padL - padR) / months.length;
  const barW = Math.min(24, (groupW - 18) / 2);
  const y = (v) => padT + (1 - v / max) * (height - padT - padB);
  const grid = [0, 0.5, 1].map((f) => {
    const v = max * f;
    const yy = y(v);
    return `<line x1="${padL}" y1="${yy}" x2="${width - padR}" y2="${yy}" stroke="#e5ddc6"/>` +
      `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#67798f">$${(v / 1000).toFixed(1)}k</text>`;
  }).join('');
  let bars = '';
  months.forEach((m, i) => {
    const x0 = padL + i * groupW + (groupW - barW * 2) / 2;
    bars += `<rect x="${x0.toFixed(1)}" y="${y(income[i]).toFixed(1)}" width="${barW - 2}" height="${(height - padB - y(income[i])).toFixed(1)}" rx="2" fill="#0e7c6b"><title>${m}: income $${income[i]}</title></rect>`;
    bars += `<rect x="${(x0 + barW).toFixed(1)}" y="${y(spending[i]).toFixed(1)}" width="${barW - 2}" height="${(height - padB - y(spending[i])).toFixed(1)}" rx="2" fill="#c65a2e"><title>${m}: spending $${spending[i]}</title></rect>`;
    bars += `<text x="${(padL + i * groupW + groupW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#67798f">${m}</text>`;
  });
  const legend = `<g transform="translate(${padL}, 8)"><rect width="12" height="12" rx="3" fill="#0e7c6b"/><text x="17" y="11" font-size="12" fill="#3d5069">Income</text></g>
    <g transform="translate(${padL + 110}, 8)"><rect width="12" height="12" rx="3" fill="#c65a2e"/><text x="17" y="11" font-size="12" fill="#3d5069">Spending</text></g>`;
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month">${grid}${bars}${legend}</svg>`;
}
