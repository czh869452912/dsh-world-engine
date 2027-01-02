"use strict";
(() => {
  // go-atlas/vertical.js
  function vertical(el3, step) {
    const make = (direction) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = direction < 0 ? "\u2191" : "\u2193";
      b.onclick = () => step(direction);
      el3.append(b);
      return b;
    };
    const up = make(-1);
    const down = make(1);
    return (above, below, title2 = "\u56FE\u8C31", sky = false) => {
      const hidden = !above && !below;
      if (el3.hidden !== hidden) el3.hidden = hidden;
      if (el3.hidden) return;
      const label2 = (button3, title3, enabled) => {
        if (button3.title !== title3) {
          button3.title = title3;
          button3.setAttribute("aria-label", title3);
        }
        if (button3.disabled === enabled) button3.disabled = !enabled;
      };
      label2(up, sky ? "\u62AC\u9AD8\u661F\u56FE\u4EF0\u89D2" : title2 + "\u5411\u4E0A\u7FFB", above);
      label2(down, sky ? "\u964D\u4F4E\u661F\u56FE\u4EF0\u89D2" : title2 + "\u5411\u4E0B\u7FFB", below);
    };
  }
  function scrollSteps(port, sync, title2, active2 = () => true) {
    const refresh = () => {
      if (!active2()) return;
      const h = port.clientHeight;
      sync(h > 0 && port.scrollTop > 1, h > 0 && port.scrollTop + h + 1 < port.scrollHeight, title2);
    };
    const resize = new ResizeObserver(refresh);
    resize.observe(port);
    const content = new MutationObserver(refresh);
    content.observe(port, { childList: true, subtree: true, characterData: true });
    port.addEventListener("scroll", refresh, { passive: true });
    return (direction) => {
      const head = port.querySelector("thead,.line")?.getBoundingClientRect().height ?? 0;
      port.scrollTop += direction * Math.max(40, port.clientHeight - head - 30);
      refresh();
    };
  }
  function verticalList(port, el3, title2) {
    const sync = vertical(el3, (direction) => scroll(direction));
    const scroll = scrollSteps(port, sync, title2);
  }
  function preserveTop() {
    if (!window.dshCanvas || !/Android/.test(navigator.userAgent)) return;
    const sizes = /* @__PURE__ */ new Map();
    function adjust() {
      const key2 = [screen.width, screen.height, innerWidth].join("/");
      if (!sizes.has(key2)) sizes.set(key2, innerHeight);
      const extra = innerHeight - sizes.get(key2);
      const overlap = extra > 0 && extra <= 128 && innerHeight <= screen.height + 1 ? extra : 0;
      document.documentElement.style.setProperty("--app-overlap", overlap + "px");
    }
    adjust();
    window.addEventListener("resize", adjust);
  }

  // src/client/networkMarks.js
  var symbols = { character: "\u25CF", faction: "\u25C6", object: "\u25A0", location: "\u25B2", lore: "\u2726", thread: "\u224B" };
  var tones = {
    character: "mark",
    faction: "org",
    object: "gold",
    location: "blue",
    lore: "rose",
    thread: "accent"
  };
  var short = (text, n = 6) => Array.from(text).length > n ? Array.from(text).slice(0, n - 1).join("") + "\u2026" : text;

  // src/client/navigation.js
  var sections = [
    ["activity", "\u6982\u89C8"],
    ["production", "\u521B\u4F5C"],
    ["atlas", "\u63A2\u7D22"],
    ["review", "\u5BA1\u9605"]
  ];
  var tabs = {
    activity: [],
    production: [
      ["production", "\u5267\u672C\u4E0E\u4F5C\u54C1"],
      ["manuscript", "\u624B\u7A3F"],
      ["promises", "\u4F0F\u7B14"]
    ],
    atlas: [
      ["atlas", "\u4E09\u7EF4\u661F\u56FE"],
      ["network", "\u5173\u7CFB"],
      ["threads", "\u6545\u4E8B\u7EBF"],
      ["timeline", "\u65F6\u95F4\u7EBF"],
      ["catalog", "\u8D44\u6599\u5E93"]
    ],
    review: [
      ["review", "\u63D0\u6848"],
      ["tasks", "\u4EFB\u52A1"],
      ["history", "\u8BB0\u5F55"]
    ]
  };
  var parents = new Map(sections.flatMap(([group]) => tabs[group].map(([id]) => [id, group])));
  var networkViews = [
    ["factions", "\u52BF\u529B\u6846\u56FE"],
    ["types", "\u7C7B\u578B\u6846\u56FE"],
    ["graph", "\u8FDE\u7EBF\u56FE"],
    ["overview", "\u5206\u5C42\u603B\u89C8"],
    ["matrix", "\u52BF\u529B\u4EA4\u53C9\u8868"]
  ];
  var labels = new Map([
    ...sections,
    ...Object.values(tabs).flat(),
    ["atlas", "\u4E09\u7EF4\u661F\u56FE"],
    ["network", "\u5173\u7CFB\u56FE\u8C31"],
    ["threads", "\u6545\u4E8B\u7EBF\u8FDB\u5EA6"],
    ["people", "\u4EBA\u7269\u89C6\u89D2"]
  ]);
  var aliases = {
    manuscript: ["\u6B63\u6587", "\u5199\u4F5C", "\u7EED\u5199\u8303\u56F4"],
    production: ["\u5267\u672C", "\u6539\u7F16", "\u6587\u98CE", "\u4F5C\u54C1", "\u6F2B\u753B", "\u5206\u955C"],
    network: ["\u5173\u7CFB\u6C99\u76D8", ...networkViews.map(([, label2]) => label2)],
    threads: ["\u6697\u7EBF", "\u660E\u7EBF", "\u591A\u7EBF", "\u6545\u4E8B\u7EBF"],
    timeline: ["\u6545\u4E8B\u8F68\u8FF9"],
    catalog: ["\u5B9E\u4F53\u6863\u6848", "\u5168\u90E8\u8D44\u6599", "\u6863\u6848"],
    desk: ["\u4E16\u754C\u7EBF", "\u89C2\u6D4B\u53F0", "\u4E16\u754C\u7EBF\u89C2\u6D4B"],
    review: ["\u5BA1\u9605", "\u5F85\u5BA1", "\u5BA1\u6838"],
    history: ["\u7248\u672C\u8BB0\u5F55", "\u8C03\u7528\u8F68\u8FF9"]
  };

  // src/client/wireLegend.js
  var kinds = {
    member: ["\u660E\u786E\u96B6\u5C5E", "gold"],
    contact: ["\u4EBA\u7269\u4E0E\u52BF\u529B\u5F80\u6765", "blue"],
    people: ["\u4EBA\u7269\u95F4", "mark"],
    groups: ["\u52BF\u529B\u95F4", "org"],
    state: ["\u5B9E\u9645\u6301\u6709\u4E0E\u4F4D\u7F6E", "state-ink"],
    thread: ["\u6545\u4E8B\u7EBF\u8054\u7CFB", "accent"],
    lore: ["\u4E16\u754C\u89C2\u8054\u7CFB", "rose"],
    object: ["\u7269\u54C1\u8054\u7CFB", "item-ink"],
    location: ["\u5730\u70B9\u8054\u7CFB", "site-ink"],
    other: ["\u5176\u4ED6\u8054\u7CFB", "mute"],
    hint: ["\u5F85\u6838\u5B9E", "mute"]
  };
  var ink = (tone2) => "var(--" + tone2 + ")";
  var toneOf = (kind) => ink(kinds[kind][1]);
  var titleOf = (w) => w.edge.current.map((r) => {
    const [a, b] = r.from === w.a.ref ? [w.a, w.b] : [w.b, w.a];
    return a.name + (w.edge.hint ? " \xB7 " : " \u2192 ") + b.name + " \xB7 " + r.label;
  }).join(" \uFF0F ");
  var areaLabels = {
    member: "\u660E\u786E\u6210\u5458",
    held: "\u5B9E\u9645\u6301\u6709",
    related: "\u5176\u4ED6\u8054\u7CFB",
    character: "\u5173\u8054\u4EBA\u7269",
    location: "\u5173\u8054\u5730\u70B9",
    object: "\u5173\u8054\u7269\u54C1",
    lore: "\u5173\u8054\u4E16\u754C\u89C2",
    thread: "\u5173\u8054\u6545\u4E8B\u7EBF"
  };

  // src/client/freeLayout.js
  var clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  var gapX = 116;
  var gapY = 55;
  var distance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  function distances(points, links) {
    const count = points.length;
    const d = points.map((_, i) => {
      const row = new Float64Array(count).fill(Infinity);
      row[i] = 0;
      return row;
    });
    for (const { a, b, weight } of links) d[a.i][b.i] = d[b.i][a.i] = weight < 1 ? 1.45 : 1;
    for (let k = 0; k < count; k++) {
      const row = d[k];
      for (const from of d) {
        const via = from[k];
        if (via === Infinity) continue;
        for (let j = 0; j < count; j++) if (from[j] > via + row[j]) from[j] = via + row[j];
      }
    }
    let apart = 3;
    for (const row of d) for (const value of row) if (value < Infinity) apart = Math.max(apart, value + 1.5);
    for (const row of d) for (let j = 0; j < count; j++) if (row[j] === Infinity) row[j] = apart;
    return d;
  }
  function embed(points, lengths, seed) {
    const angle = [2.4, 1.72, 3.87, 0.53, 5.37][seed];
    for (const p of points) {
      const r = Math.sqrt(p.i + 1) * 0.55;
      p.x = Math.cos((p.i + 1) * angle) * r;
      p.y = Math.sin((p.i + 1) * angle) * r;
    }
    for (let pass = 0; pass < 38; pass++) {
      for (const a of points) {
        let x = 0, y = 0, sum = 0;
        const row = lengths[a.i];
        for (const b of points) {
          if (a === b) continue;
          const d = row[b.i];
          const weight = 1 / (d * d);
          const dx = a.x - b.x, dy = a.y - b.y;
          const k = d / Math.max(1e-4, Math.sqrt(dx * dx + dy * dy));
          x += weight * (b.x + dx * k);
          y += weight * (b.y + dy * k);
          sum += weight;
        }
        a.x = x / sum;
        a.y = y / sum;
      }
    }
  }
  function fit(points, w, h, compact, seed) {
    const mean = (key2) => points.reduce((s, p) => s + p[key2], 0) / points.length;
    const x = mean("x"), y = mean("y");
    let xx = 0, yy = 0, xy = 0;
    for (const p of points) {
      p.x -= x;
      p.y -= y;
      xx += p.x * p.x;
      yy += p.y * p.y;
      xy += p.x * p.y;
    }
    const rotation = -Math.atan2(2 * xy, xx - yy) / 2 + (compact ? Math.PI / 2 : 0) + [0, 0.24, -0.5, 0, 0.68][seed];
    const cos = Math.cos(rotation), sin = Math.sin(rotation);
    for (const p of points) {
      const x2 = p.x * cos - p.y * sin;
      p.y = p.x * sin + p.y * cos;
      p.x = x2;
    }
    for (const [key2, size, pad] of [
      ["x", w, 65],
      ["y", h, 32]
    ]) {
      const values = points.map((p) => p[key2]);
      const min = Math.min(...values), span2 = Math.max(...values) - min;
      for (const p of points) p[key2] = pad + (size - 2 * pad) * (span2 < 1e-6 ? 0.5 : (p[key2] - min) / span2);
    }
  }
  function separate(order2, w, h) {
    const done = [];
    const clear = (x, y) => done.every((q) => Math.abs(q.x - x) >= gapX - 0.01 || Math.abs(q.y - y) >= gapY - 0.01);
    for (const p of order2) {
      if (!clear(p.x, p.y)) {
        let best = Infinity, next;
        const offer = (x, y) => {
          if (x < 63 || x > w - 63 || y < 30 || y > h - 30) return;
          const cost = (x - p.x) ** 2 + ((y - p.y) * 1.3) ** 2;
          if (cost < best && clear(x, y)) {
            best = cost;
            next = { x, y };
          }
        };
        for (const q of done) {
          offer(q.x + gapX, p.y);
          offer(q.x - gapX, p.y);
          offer(p.x, q.y + gapY);
          offer(p.x, q.y - gapY);
        }
        if (!next) for (let y = 30; y <= h - 30; y += gapY) for (let x = 63; x <= w - 63; x += gapX) offer(x, y);
        if (!next) return false;
        p.x = next.x;
        p.y = next.y;
      }
      done.push(p);
    }
    return true;
  }
  function score(links, points, cutoff = Infinity) {
    let value = 0;
    for (const link of links) {
      const { a, b, weight } = link;
      const dx = b.x - a.x, dy = b.y - a.y;
      const length2 = dx * dx + dy * dy;
      value += weight * length2 / 145e3;
      const left = Math.min(a.x, b.x), right = Math.max(a.x, b.x);
      const top = Math.min(a.y, b.y), bottom = Math.max(a.y, b.y);
      const pad = Math.abs(dx) * 23 + Math.abs(dy) * 55;
      for (const p of points) {
        if (p === a || p === b || p.x < left - 55 || p.x > right + 55 || p.y < top - 23 || p.y > bottom + 23)
          continue;
        const det = Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x));
        if (det < pad) value += weight * (0.9 + 1.2 * (1 - det / pad));
      }
      for (const other of link.others) {
        if (other.moving && other.i < link.i) continue;
        const c = other.a, d = other.b;
        if (c.x < left && d.x < left || c.x > right && d.x > right || c.y < top && d.y < top || c.y > bottom && d.y > bottom)
          continue;
        if ((dx * (c.y - a.y) - dy * (c.x - a.x)) * (dx * (d.y - a.y) - dy * (d.x - a.x)) >= 0) continue;
        const vx = d.x - c.x, vy = d.y - c.y;
        if ((vx * (a.y - c.y) - vy * (a.x - c.x)) * (vx * (b.y - c.y) - vy * (b.x - c.x)) < 0)
          value += weight * other.weight * 3.65;
      }
      for (const other of link.adjacent) {
        if (other.moving && other.i < link.i) continue;
        const shared = other.a === a || other.b === a ? a : b;
        const tip = other.a === shared ? other.b : other.a;
        const sx = tip.x - shared.x, sy = tip.y - shared.y;
        const dot = (dx * sx + dy * sy) * (shared === a ? 1 : -1);
        if (dot > 0) {
          const cosine2 = dot * dot / (length2 * (sx * sx + sy * sy));
          if (cosine2 > 0.92) value += weight * other.weight * (cosine2 - 0.92) * 16;
        }
      }
      if (value > cutoff) return value;
    }
    return value;
  }
  function obstacle(p, links) {
    let value = 0;
    for (const { a, b, weight } of links) {
      if (p === a || p === b || p.x < Math.min(a.x, b.x) - 55 || p.x > Math.max(a.x, b.x) + 55 || p.y < Math.min(a.y, b.y) - 23 || p.y > Math.max(a.y, b.y) + 23)
        continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const pad = Math.abs(dx) * 23 + Math.abs(dy) * 55;
      const det = Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x));
      if (det < pad) value += weight * (0.9 + 1.2 * (1 - det / pad));
    }
    return value;
  }
  function refine(order2, links, w, h) {
    const swap = (a, b) => {
      const x = a.x, y = a.y;
      a.x = b.x;
      a.y = b.y;
      b.x = x;
      b.y = y;
    };
    const mark = (rows2, on) => {
      for (const l of rows2) l.moving = on;
    };
    const rounds = links.length < 125 ? [1.4, 1.25, 1, 0.85, 0.65, 0.5, 0.4, 0.28, 0.15, 0.1, 0.05] : [1, 0.6, 0.3, 0.12];
    for (let pass = 0; pass < rounds.length; pass++) {
      const step = rounds[pass];
      for (const p of order2) {
        if (pass < 4 && links.length <= 185) {
          const nearby = order2.filter((q) => p.i < q.i && (pass === 0 || distance(p, q) < 73e3));
          for (const q of nearby) {
            const changed = p.links.concat(q.links.filter((l) => l.a !== p && l.b !== p));
            mark(changed, true);
            const before = score(changed, order2);
            swap(p, q);
            if (score(changed, order2, before) >= before - 1e-6) swap(p, q);
            mark(changed, false);
          }
        }
        mark(p.links, true);
        const px = p.x, py = p.y;
        let best = score(p.links, order2) + obstacle(p, links);
        let x = px, y = py;
        const offer = (u, v) => {
          p.x = clamp(u, 63, w - 63);
          p.y = clamp(v, 30, h - 30);
          if (order2.some((q) => p !== q && Math.abs(p.x - q.x) < gapX - 0.01 && Math.abs(p.y - q.y) < gapY - 0.01))
            return;
          const cost = score(p.links, order2, best) + obstacle(p, links);
          if (cost < best - 1e-6) {
            best = cost;
            x = p.x;
            y = p.y;
          }
        };
        let cx = 0, cy = 0;
        for (const l of p.links) {
          const q = l.a === p ? l.b : l.a;
          cx += q.x;
          cy += q.y;
        }
        if (p.links.length) offer(cx / p.links.length, cy / p.links.length);
        for (let j = 0; j < 14; j++) {
          const t = (j + 0.4 * (pass % 2)) * Math.PI / 7;
          offer(px + step * 135 * Math.cos(t), py + step * 92 * Math.sin(t));
        }
        p.x = x;
        p.y = y;
        mark(p.links, false);
      }
    }
  }
  function layoutSize(n, compact) {
    const aspect = compact ? 0.8 : 1.76;
    return {
      w: Math.max(350, Math.round(Math.sqrt(n * 17600 * aspect))),
      h: Math.max(240, Math.round(Math.sqrt(n * 17600 / aspect)))
    };
  }
  function solveLayout(items, edges, compact = false) {
    const n = items.length;
    const { w, h } = layoutSize(n, compact);
    const points = items.map(({ ref: ref2 }, i) => ({ ref: ref2, i, x: 0, y: 0, links: [] }));
    const byRef = new Map(points.map((p) => [p.ref, p]));
    const links = edges.map(({ from, to, hint }, i) => {
      const a = byRef.get(from), b = byRef.get(to);
      const link = { a, b, i, weight: hint ? 0.52 : 1, others: [], adjacent: [], moving: true };
      a.links.push(link);
      b.links.push(link);
      return link;
    });
    for (const l of links)
      for (const o of links)
        if (o !== l) {
          if (o.a === l.a || o.b === l.a || o.a === l.b || o.b === l.b) l.adjacent.push(o);
          else l.others.push(o);
        }
    const order2 = [...points].sort((a, b) => b.links.length - a.links.length);
    const lengths = distances(points, links);
    const candidates = [];
    for (let seed = 0; seed < (n < 64 ? 5 : 3); seed++) {
      embed(points, lengths, seed);
      fit(points, w, h, compact, seed);
      if (!separate(order2, w, h)) continue;
      candidates.push({ cost: score(links, points), positions: points.map(({ x, y }) => ({ x, y })) });
    }
    const runs = n <= 48 && links.length <= 110 ? 2 : 1;
    let best = Infinity, coords;
    for (const candidate of candidates.sort((a, b) => a.cost - b.cost).slice(0, runs)) {
      for (const p of points) Object.assign(p, candidate.positions[p.i]);
      for (const l of links) l.moving = false;
      refine(order2, links, w, h);
      for (const l of links) l.moving = true;
      const cost = score(links, points);
      if (cost < best) {
        best = cost;
        coords = points.map(({ x, y }) => ({ x, y }));
      }
    }
    if (!coords) return null;
    for (const p of points) Object.assign(p, coords[p.i]);
    return {
      w,
      h,
      nodes: new Map(items.map((item, i) => [item.ref, { ...item, x: points[i].x, y: points[i].y }]))
    };
  }

  // src/knowledge/frame.ts
  var kindOf = (ref2) => ref2.slice(0, ref2.indexOf(":"));
  var isMembership = (row) => row?.layer === "\u4EFB\u804C" || row?.layer === "\u5173\u7CFB" && row.membership === true;
  function relationKind(edge) {
    if (edge.hint) return "hint";
    if (edge.current.some(isMembership)) return "member";
    if (edge.current.some((r) => r.layer === "\u4F4D\u7F6E" || r.layer === "\u6301\u6709")) return "state";
    const a = kindOf(edge.from), b = kindOf(edge.to);
    if (a === b && a === "character") return "people";
    if (a === b && a === "faction") return "groups";
    if (a === "faction" && b === "character" || a === "character" && b === "faction") return "contact";
    for (const kind of ["thread", "lore", "object", "location"]) if (a === kind || b === kind) return kind;
    return "other";
  }
  var rank = (a, b) => b.confirmed - a.confirmed || b.links.length - a.links.length || a.order - b.order;
  function overviewIndex(nodes, edges) {
    const index = new Map(
      nodes.map((node, order2) => [
        node.ref,
        { ...node, order: order2, kind: kindOf(node.ref), links: [], confirmed: 0, groups: /* @__PURE__ */ new Map() }
      ])
    );
    for (const edge of edges) {
      const a = index.get(edge.from), b = index.get(edge.to);
      if (!a || !b) continue;
      const affiliation = edge.current.find(isMembership);
      for (const [entry2, other] of [
        [a, b],
        [b, a]
      ]) {
        const link = { other, edge, affiliation, row: affiliation ?? edge.current[0] };
        entry2.links.push(link);
        if (!edge.hint) {
          entry2.confirmed++;
          if (other.kind === "faction") entry2.groups.set(other.ref, link);
        }
      }
    }
    const list = [...index.values()].sort(rank);
    for (const n of list)
      n.links.sort(
        (a, b) => Number(a.edge.hint) - Number(b.edge.hint) || Number(!!b.affiliation) - Number(!!a.affiliation) || b.other.groups.size - a.other.groups.size || rank(a.other, b.other)
      );
    const factions = list.filter((n) => n.kind === "faction");
    const people = list.filter((n) => n.kind === "character").sort((a, b) => b.groups.size - a.groups.size || rank(a, b));
    const shared = people.filter((n) => n.groups.size > 1);
    const multiple = shared.filter(
      (n) => n.links.filter((l) => l.affiliation && l.other.kind === "faction").length > 1
    );
    return { list, factions, people, shared, multiple };
  }

  // src/client/network.js
  function star(items, center, compact) {
    const w = compact ? 356 : 640;
    const sides = items.filter((n) => n.ref !== center).sort((a, b) => a.ref.split(":")[0].localeCompare(b.ref.split(":")[0], "en"));
    const rows2 = Math.ceil(sides.length / 2);
    const h = rows2 * (compact ? 48 : 60) + 22;
    const nodes = /* @__PURE__ */ new Map([[center, { ...items.find((n) => n.ref === center), x: w / 2, y: h / 2 }]]);
    sides.forEach((n, i) => {
      const left = i < rows2;
      const y = 11 + (i % rows2 + 0.5) * (h - 22) / (left ? rows2 : sides.length - rows2);
      nodes.set(n.ref, { ...n, x: left ? 58 : w - 58, y });
    });
    return { nodes, w, h, center, compact };
  }
  function separate2(points, center, w, h) {
    const placed = [];
    const priority = (p) => p.ref === center ? 2 : Number(!!p.anchor);
    for (const p of [...points].sort((a, b) => priority(b) - priority(a))) {
      const clear = (x, y) => placed.every((q) => Math.abs(q.x - x) >= 104 || Math.abs(q.y - y) >= 40);
      if (!clear(p.x, p.y)) {
        let distance3 = Infinity, best;
        const consider = (x, y) => {
          const d = (x - p.x) ** 2 + (y - p.y) ** 2;
          if (d < distance3 && x >= 54 && x <= w - 54 && y >= 22 && y <= h - 22 && clear(x, y)) {
            best = { x, y };
            distance3 = d;
          }
        };
        for (const q of placed) {
          consider(q.x + 105, p.y);
          consider(q.x - 105, p.y);
          consider(p.x, q.y + 41);
          consider(p.x, q.y - 41);
        }
        if (!best) {
          for (let y = 22; y <= h - 22; y += 41) for (let x = 54; x <= w - 54; x += 105) consider(x, y);
        }
        if (!best) return false;
        Object.assign(p, best);
      }
      placed.push(p);
    }
    return true;
  }
  function untangle(points, links) {
    if (links.length < 2 || links.length > 360 || points.length > 160) return;
    const incident = new Map(points.map((p) => [p, []]));
    links.forEach(([a, b], i) => {
      incident.get(a).push(i);
      incident.get(b).push(i);
    });
    const active2 = points.filter((p) => incident.get(p).length && !p.anchor);
    const n = active2.length, m = links.length;
    if (n < 2) return;
    const stride = Math.max(1, Math.ceil(n * m * (m + points.length) * 8 / 24e5));
    const moved = /* @__PURE__ */ new Set();
    const cost = (limit2 = Infinity) => {
      let score2 = 0;
      for (const i of moved) {
        const [a, b, weight] = links[i];
        const dx = b.x - a.x, dy = b.y - a.y;
        score2 += weight * (dx * dx + dy * dy) / 15e4;
        const left = Math.min(a.x, b.x) - 50, right = Math.max(a.x, b.x) + 50;
        const top = Math.min(a.y, b.y) - 18, bottom = Math.max(a.y, b.y) + 18;
        const pad = Math.abs(dx) * 18 + Math.abs(dy) * 50;
        for (const p of points) {
          if (p === a || p === b || p.x < left || p.x > right || p.y < top || p.y > bottom) continue;
          if (Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x)) < pad) score2 += weight * 1.8;
        }
        for (let j = 0; j < m; j++) {
          const [c, d, w] = links[j];
          if (c === a || c === b || d === a || d === b || j < i && moved.has(j)) continue;
          if ((dx * (c.y - a.y) - dy * (c.x - a.x)) * (dx * (d.y - a.y) - dy * (d.x - a.x)) >= 0) continue;
          const vx = d.x - c.x, vy = d.y - c.y;
          if ((vx * (a.y - c.y) - vy * (a.x - c.x)) * (vx * (b.y - c.y) - vy * (b.x - c.x)) < 0)
            score2 += weight * w;
        }
        if (score2 >= limit2) break;
      }
      return score2;
    };
    const swap = (a, b) => {
      const x = a.x, y = a.y;
      a.x = b.x;
      a.y = b.y;
      b.x = x;
      b.y = y;
    };
    for (let pass = 0; pass < 5; pass++) {
      let improved = false;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1 + (pass * 7 + i * 3) % stride; j < n; j += stride) {
          const a = active2[i], b = active2[j];
          moved.clear();
          for (const k of incident.get(a)) moved.add(k);
          for (const k of incident.get(b)) moved.add(k);
          const old = cost();
          swap(a, b);
          if (cost(old) < old - 1e-6) improved = true;
          else swap(a, b);
        }
      }
      if (stride === 1 && !improved) break;
    }
  }
  function arrange(items, edges, center, previous, compact = false) {
    const count = items.length;
    if (center && count > 7) return star(items, center, compact);
    if (!center && count >= 8 && count <= 112 && edges.length && edges.length <= 360) {
      const { w: w2, h: h2 } = layoutSize(count, compact);
      if (previous?.size === count && items.every((n) => previous.has(n.ref))) {
        const points2 = items.map((n) => ({ ...n, x: previous.get(n.ref).x * w2, y: previous.get(n.ref).y * h2 }));
        if (points2.every(
          (p, i) => p.x >= 54 && p.x <= w2 - 54 && p.y >= 22 && p.y <= h2 - 22 && points2.slice(i + 1).every((q) => Math.abs(q.x - p.x) >= 105 || Math.abs(q.y - p.y) >= 44)
        ))
          return { w: w2, h: h2, nodes: new Map(points2.map((p) => [p.ref, p])) };
      }
      const result = solveLayout(items, edges, compact);
      if (result) return result;
    }
    const cols = Math.ceil(Math.sqrt(count * (compact ? 0.72 : 1.6)));
    const w = Math.max(compact ? 312 : 580, cols * 120);
    const h = Math.max(count <= 5 ? 248 : 352, Math.ceil(count / (w / 120)) * 99);
    const cx = w / 2, cy = h / 2;
    const points = items.map((n, i) => {
      const anchor = previous?.get(n.ref);
      const rad = Math.sqrt((i + 0.5) / count) * 0.88;
      return {
        ...n,
        x: anchor ? anchor.x * w : cx + Math.cos(i * 2.4) * rad * cx,
        y: anchor ? anchor.y * h : cy + Math.sin(i * 2.4) * rad * cy,
        anchor
      };
    });
    const nodes = new Map(points.map((n) => [n.ref, n]));
    if (!center && previous?.size === count && points.every((p) => p.anchor && p.x >= 48 && p.x <= w - 48 && p.y >= 16 && p.y <= h - 16) && points.every(
      (p, i) => points.slice(i + 1).every((q) => Math.abs(q.x - p.x) >= 96 || Math.abs(q.y - p.y) >= 32)
    ))
      return { nodes, w, h };
    const links = edges.map((e) => [nodes.get(e.from), nodes.get(e.to), e.hint ? 0.3 : 1]);
    if (center) {
      const ring = points.filter((n) => n.ref !== center);
      for (const [i, n] of ring.entries()) {
        const angle = i * 2 * Math.PI / ring.length;
        n.x = cx + (cx - 64) * Math.cos(angle);
        n.y = cy + (cy - 37) * Math.sin(angle);
      }
    }
    const iterations = count > 250 ? 0 : 90;
    for (let pass = 0; pass < iterations; pass++) {
      const heat = 1 - pass / iterations;
      for (const p of points) {
        p.x += (cx - p.x) * 9e-3 * heat;
        p.y += (cy - p.y) * 9e-3 * heat;
        if (p.anchor) {
          p.x += (p.anchor.x * w - p.x) * 0.18 * heat;
          p.y += (p.anchor.y * h - p.y) * 0.18 * heat;
        }
      }
      for (const [a, b, weight] of links) {
        const dx = b.x - a.x, dy = b.y - a.y;
        const force = 0.065 * weight * heat * (1 - 146 / Math.max(1, Math.hypot(dx, dy)));
        a.x += dx * force;
        a.y += dy * force;
        b.x -= dx * force;
        b.y -= dy * force;
      }
      for (let i = 0; i < count; i++) {
        const a = points[i];
        for (let j = i + 1; j < count; j++) {
          const b = points[j];
          const dx = a.x - b.x || 0.01, dy = a.y - b.y || 0.01;
          const d = Math.sqrt(dx * dx + dy * dy * 2.7);
          const shift = Math.max((110 - d) / 2, Math.min(6, 39e3 / (d * d) * heat)) / d;
          a.x += dx * shift;
          b.x -= dx * shift;
          a.y += dy * shift;
          b.y -= dy * shift;
        }
      }
      for (const p of points) {
        p.x = p.ref === center ? cx : Math.max(60, Math.min(w - 60, p.x));
        p.y = p.ref === center ? cy : Math.max(28, Math.min(h - 28, p.y));
      }
    }
    if (!iterations || !separate2(points, center, w, h)) {
      const columns = Math.floor(w / 120);
      points.forEach((p, i) => {
        p.x = 60 + i % columns * 120;
        p.y = 36 + Math.floor(i / columns) * 99;
      });
    }
    if (!center) untangle(points, links);
    return { nodes, w, h };
  }

  // src/client/clusters.js
  function neighborhoods(nodes, edges) {
    const factions = new Map(
      nodes.filter((n) => n.ref.startsWith("faction:")).map((n) => [n.ref, { hub: n, near: [] }])
    );
    if (factions.size < 2 || nodes.length < 10) return null;
    const links = /* @__PURE__ */ new Map();
    for (const { from, to } of edges) {
      if (factions.has(from) === factions.has(to)) continue;
      const [hub, person] = factions.has(from) ? [from, to] : [to, from];
      if (!person.startsWith("character:")) continue;
      if (links.has(person)) links.set(person, null);
      else links.set(person, hub);
    }
    for (const n of nodes) factions.get(links.get(n.ref))?.near.push(n);
    const regions = [...factions.values()].filter((g) => g.near.length >= 1);
    if (regions.length < 2) return null;
    const grouped = new Set(regions.flatMap((g) => [g.hub, ...g.near]));
    if (grouped.size < nodes.length * 0.35) return null;
    return { regions, other: nodes.filter((n) => !grouped.has(n)) };
  }
  function groupLayout({ regions, other }, compact = false) {
    const width = compact ? 378 : 454;
    const large = regions.filter((g) => g.near.length > 1);
    const pairs = regions.filter((g) => g.near.length === 1);
    const columns = compact ? 1 : Math.max(2, Math.ceil(Math.sqrt(Math.max(large.length, pairs.length / 4))));
    const nodes = /* @__PURE__ */ new Map(), frames2 = [];
    const put = (n, x, y, cluster) => nodes.set(n.ref, { ...n, x, y, cluster });
    const w = columns * width;
    let h = 0;
    for (let i = 0; i < large.length; i += columns) {
      const row = large.slice(i, i + columns);
      const height = Math.max(150, ...row.map((g) => Math.ceil(g.near.length / 2) * 44 + 24));
      const size = w / row.length;
      row.forEach(({ hub, near }, j) => {
        const left = j * size;
        frames2.push({ left, top: h, width: size, height, hub: hub.ref });
        put(hub, left + size / 2, h + height / 2, hub.ref);
        near.forEach((n, k) => {
          const col = k % 2;
          const length = Math.ceil((near.length - col) / 2);
          const y = h + 12 + (Math.floor(k / 2) + 0.5) * (height - 24) / length;
          put(n, left + (col ? size - 68 : 68), y, hub.ref);
        });
      });
      h += height;
    }
    const slots = Math.floor(w / 248);
    for (let i = 0; i < pairs.length; i += slots) {
      const row = pairs.slice(i, i + slots);
      const width2 = w / row.length;
      row.forEach(({ hub, near }, j) => {
        const left = j * width2;
        frames2.push({ left, top: h, width: width2, height: 64, hub: hub.ref, small: true });
        put(hub, left + width2 / 2 - Math.min(89, width2 / 2 - 61), h + 32, hub.ref);
        put(near[0], left + width2 / 2 + Math.min(89, width2 / 2 - 61), h + 32, hub.ref);
      });
      h += 64;
    }
    const count = Math.max(1, Math.floor((w - 20) / 112));
    for (let i = 0; i < other.length; i += count) {
      const row = other.slice(i, i + count);
      row.forEach((n, j) => put(n, (j + 0.5) * w / row.length, h + 45));
      h += 90;
    }
    return { nodes, w, h, frames: frames2 };
  }
  function detour(field, a, b) {
    const vx = b.x - a.x, vy = b.y - a.y;
    const length = Math.hypot(vx, vy);
    if (length < 90 || field.nodes.size > 100) return [0, 0];
    const steps = Math.ceil(length / 14);
    const obstacles = [...field.nodes.values()].filter((n) => n !== a && n !== b);
    let best = Infinity, result = [0, 0];
    for (const bend of [0, 36, -36, 65, -65, 92, -92]) {
      const dx = -vy * bend / length, dy = vx * bend / length;
      let score2 = 0;
      for (let i = 1; i < steps; i++) {
        const t = i / steps, control = 4 * t * (1 - t);
        const x = a.x + t * vx + control * dx, y = a.y + t * vy + control * dy;
        if (x < 6 || y < 6 || x > field.w - 6 || y > field.h - 6) {
          score2 = Infinity;
          break;
        }
        if (obstacles.some((n) => Math.abs(n.x - x) < 54 && Math.abs(n.y - y) < 22)) score2++;
        if (score2 >= best) break;
      }
      if (score2 < best) {
        best = score2;
        result = [dx, dy];
      }
      if (!score2) break;
    }
    return result;
  }
  function connection(field, a, b) {
    if (field.center) {
      const hub2 = field.nodes.get(field.center);
      const leaf = a === hub2 ? b : a;
      const dir = Math.sign(leaf.x - hub2.x);
      const start2 = hub2.x + dir * 48, end2 = leaf.x - dir * 48;
      const turn = start2 + (end2 - start2) * (field.compact ? 0.5 : 0.32);
      return {
        path: "M" + start2 + " " + hub2.y + "C" + turn + " " + hub2.y + " " + turn + " " + leaf.y + " " + end2 + " " + leaf.y,
        x: end2 - dir * 43,
        y: leaf.y
      };
    }
    const start = "M" + a.x + " " + a.y;
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    const end = b.x + " " + b.y;
    const hub = field.nodes.get(a.cluster);
    let dx = 0, dy = 0;
    if (!field.frames) {
      ;
      [dx, dy] = detour(field, a, b);
    } else if (a.y === b.y && a.x !== b.x) {
      const crosses2 = [...field.nodes.values()].some((n) => n.y === a.y && (n.x - a.x) * (n.x - b.x) < 0);
      if (crosses2) dy = hub ? -38 : a.x < b.x ? 34 : -34;
    } else if (a.x === b.x && hub && a.cluster === b.cluster && Math.abs(b.y - a.y) > 66) {
      dx = hub.x > a.x ? 65 : -65;
    }
    if (!dx && !dy) return { path: start + "L" + end, x, y };
    return { path: start + "Q" + (x + 2 * dx) + " " + (y + 2 * dy) + " " + end, x: x + dx, y: y + dy };
  }

  // src/client/compound.js
  var HEADER = 36;
  var STEP = 32;
  var SECTION = 24;
  var INSET = 6;
  var sections2 = ["member", "held", "character", "location", "object", "lore", "thread", "related"];
  var minFrameScale = 0.78;
  var regular = { width: 192, gap: 68 };
  var tight = { width: 188, gap: 40 };
  var narrow = { width: 144, gap: 42 };
  function frameViewport(px) {
    const slim = px < 470;
    const fit2 = ({ width, gap }) => Math.max(1, Math.floor((px / minFrameScale - gap) / (width + gap)));
    const preferred = fit2(slim ? narrow : regular);
    const maxColumns = slim ? preferred : fit2(tight);
    return { maxColumns, preferred, slim, compact: maxColumns <= 2, wide: px >= 1190 };
  }
  var maxDepth = 2;
  var order = (a, b) => a.order - b.order;
  var frameOf = (entry2) => ({
    key: entry2.ref,
    kind: entry2.kind,
    hub: entry2,
    order: entry2.order,
    members: [],
    subgroups: [],
    affiliated: 0,
    contacts: 0
  });
  function partition(nodes, edges, byType, strict) {
    const entries = new Map(
      nodes.map((node, order2) => [
        node.ref,
        {
          ...node,
          order: order2,
          kind: kindOf(node.ref),
          groups: [],
          memberships: 0
        }
      ])
    );
    const roles = /* @__PURE__ */ new Map();
    const root3 = [];
    const factions = /* @__PURE__ */ new Map();
    const loose = /* @__PURE__ */ new Map();
    for (const n of entries.values()) {
      if (n.kind === "faction" && !byType) factions.set(n.ref, frameOf(n));
    }
    for (const edge of edges) {
      if (edge.hint) continue;
      for (const [ref2, other] of [
        [edge.from, edge.to],
        [edge.to, edge.from]
      ]) {
        const node = entries.get(ref2), org = factions.get(other);
        if (!node || entries.get(other)?.kind !== "faction") continue;
        const membership = edge.current.find((r) => r.from === ref2 && r.to === other && isMembership(r));
        if (membership) node.memberships++;
        if (!org) continue;
        if (membership) org.affiliated++;
        else if (node.kind !== "faction") org.contacts++;
        if (!membership && (strict || node.kind === "faction")) continue;
        const held = edge.current.find((r) => r.layer === "\u6301\u6709" && r.from === other && r.to === ref2);
        node.groups.push({ org, edge, membership, held, label: (membership ?? held ?? edge.current[0]).label });
      }
    }
    const addLoose = (n) => {
      if (!loose.has(n.kind)) loose.set(n.kind, []);
      loose.get(n.kind).push(n);
    };
    for (const org of factions.values()) {
      const n = org.hub;
      let current = n, depth2 = 0;
      while (current.groups.length === 1 && depth2 <= maxDepth) {
        current = current.groups[0].org.hub;
        depth2++;
      }
      if (!depth2 || depth2 > maxDepth) root3.push(org);
      else {
        const role = n.groups[0];
        role.org.subgroups.push(org);
        roles.set(n.ref, role);
      }
    }
    const pending2 = [...entries.values()].filter((n) => !factions.has(n.ref));
    pending2.sort(
      (a, b) => Number(!a.memberships) - Number(!b.memberships) || a.groups.length - b.groups.length || order(a, b)
    );
    for (const n of pending2) {
      if (!n.groups.length || !n.memberships && n.groups.length > 1) {
        addLoose(n);
        continue;
      }
      n.groups.sort(
        (a, b) => Number(!!b.membership) - Number(!!a.membership) || a.org.members.length - b.org.members.length || order(a.org, b.org)
      );
      const role = n.groups[0];
      role.org.members.push(n);
      roles.set(n.ref, role);
    }
    for (const [kind, members] of loose) {
      members.sort(order);
      root3.push({ key: kind, kind, members, order: members[0].order, subgroups: [] });
    }
    for (const g of factions.values()) {
      const parts = /* @__PURE__ */ new Map();
      const ordinary = g.members.filter((n) => !roles.get(n.ref).membership && !roles.get(n.ref).held);
      const mixed = ordinary.length <= 6 && new Set(ordinary.map((n) => n.kind)).size > 1;
      for (const n of g.members.sort(order)) {
        const role = roles.get(n.ref);
        const kind = role.membership ? "member" : role.held ? "held" : mixed ? "related" : n.kind;
        if (!parts.has(kind)) parts.set(kind, []);
        parts.get(kind).push(n);
      }
      g.children = sections2.flatMap((kind) => {
        const list = parts.get(kind);
        const values = list ? [{ key: JSON.stringify([g.key, kind]), section: true, kind, members: list }] : [];
        return kind === "member" ? [...values, ...g.subgroups] : values;
      });
    }
    return { root: root3, roles };
  }
  function pack(choices, columns, gap) {
    const best = [{ height: 0 }];
    for (let i = 0; i < choices.length; i++) {
      let row = [{ span: 0, height: 0, items: [] }];
      for (let j = i; j < Math.min(choices.length, i + columns); j++) {
        const next = [];
        for (const left of row) {
          if (!left) continue;
          for (const item of choices[j]) {
            const span2 = left.span + item.span;
            if (span2 > columns) break;
            const height = Math.max(left.height, item.height);
            if (next[span2]?.height <= height) continue;
            next[span2] = { span: span2, height, items: [...left.items, item] };
          }
        }
        if (!next.length) break;
        row = next;
        for (const option of row) {
          if (!option) continue;
          const height = best[i].height + (i ? gap : 0) + option.height;
          const last = best[j + 1];
          if (!last || height < last.height || height === last.height && option.span > last.row.span)
            best[j + 1] = { height, row: option, prev: best[i] };
        }
      }
    }
    const rows2 = [];
    for (let step = best.at(-1); step.row; step = step.prev) rows2.push(step.row);
    return { rows: rows2.reverse(), height: best.at(-1).height };
  }
  function variants(group, limit2) {
    const choices = group.children?.map((child) => variants(child, limit2));
    const result = [];
    const max = choices ? Math.max(
      1,
      choices.reduce((n, c) => n + c.at(-1).span, 0)
    ) : group.members.length;
    for (let span2 = 1; span2 <= Math.min(max, limit2); span2++) {
      const body2 = choices ? pack(choices, span2, INSET) : { height: Math.ceil(group.members.length / span2) * STEP };
      const height = (group.section ? SECTION : HEADER + INSET) + body2.height;
      if (result.at(-1)?.height === height) continue;
      result.push({ group, span: span2, height, rows: body2.rows });
    }
    return result;
  }
  function orderByLinks(plan, edges) {
    const owners = /* @__PURE__ */ new Map(), slots = [];
    function index(group, item) {
      if (group.hub) owners.set(group.key, item);
      for (const n of group.members) owners.set(n.ref, item);
      for (const child of group.subgroups) index(child, item);
    }
    const weights = /* @__PURE__ */ new Map();
    for (const row of plan.rows) {
      row.items.forEach((item, i) => {
        slots.push({ row, i });
        weights.set(item, /* @__PURE__ */ new Map());
        index(item.group, item);
      });
    }
    for (const e of edges) {
      const a = owners.get(e.from), b = owners.get(e.to);
      if (!a || !b || a === b) continue;
      const [from, to] = a.group.order < b.group.order ? [a, b] : [b, a];
      const across = weights.get(from);
      across.set(to, (across.get(to) ?? 0) + (e.hint ? 0.18 : 1));
    }
    const links = [...weights].flatMap(([a, row]) => [...row].map(([b, w]) => [a, b, Math.sqrt(w)]));
    if (!links.length) return;
    function cost() {
      let height = plan.gap;
      for (const row of plan.rows) {
        row.height = Math.max(...row.items.map((o) => o.height));
        let x = 0;
        for (const item of row.items) {
          item.cx = x + item.span * plan.pitch / 2;
          item.cy = height + item.height / 2;
          x += item.span * plan.pitch;
        }
        height += row.height + plan.gap;
      }
      let score2 = height * plan.columns * 2;
      for (const [a, b, w] of links) score2 += w * (Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy));
      return score2;
    }
    const anchor = slots.filter(({ row, i }) => row.items[i].group.hub).length === 1 && plan.rows[0].items[0].group.hub;
    let best = cost();
    for (let pass = 0; pass < 3; pass++) {
      let changed = false;
      for (let i = anchor ? 1 : 0; i < slots.length; i++)
        for (let j = i + 1; j < slots.length; j++) {
          const a = slots[i], b = slots[j];
          const left = a.row.items[a.i], right = b.row.items[b.i];
          if (left.span !== right.span) continue;
          a.row.items[a.i] = right;
          b.row.items[b.i] = left;
          const score2 = cost();
          if (score2 < best - 0.01) {
            changed = true;
            best = score2;
          } else {
            a.row.items[a.i] = left;
            b.row.items[b.i] = right;
          }
        }
      if (!changed) break;
    }
    return new Map(slots.map(({ row, i }, k) => [row.items[i].group, k]));
  }
  function grid(root3, edges, { compact, wide, slim, preferred, maxColumns }, previous) {
    const old = previous && new Map(previous.map((key2, i) => [key2, i]));
    const stable = old?.size === root3.length && root3.every((g) => old.has(g.key));
    const limit2 = Math.max(1, Math.min(compact || slim ? 2 : 12, maxColumns));
    const plans = root3.map((g) => variants(g, limit2));
    plans.sort((a, b) => {
      if (stable) return old.get(a[0].group.key) - old.get(b[0].group.key);
      const large = (list) => Number(!!list[0].group.hub && list[0].height > HEADER + 8 * STEP);
      return large(b) - large(a) || b[0].height - a[0].height || order(a[0].group, b[0].group);
    });
    const size = () => {
      const compactFrame = plans.some((p) => p[0].height > HEADER + 16 * STEP);
      const aspect = compact || slim ? 0.82 : wide ? 2.45 : 1.8;
      let best;
      for (let columns = 1; columns <= limit2; columns++) {
        const { width, gap } = slim ? narrow : columns > preferred || compactFrame ? tight : regular;
        const pitch = width + gap;
        const shapes = plans.map((options) => {
          const fit2 = options.filter((o) => o.span <= columns);
          const ceiling = Math.max(HEADER + INSET + 12 * STEP, fit2.at(-1).height);
          return fit2.filter((o) => o.height <= ceiling);
        });
        const { rows: rows2, height } = pack(shapes, columns, gap);
        const w = columns * pitch + gap, h = height + 2 * gap;
        const score2 = Math.max(w, h * aspect) + Math.min(w, h * aspect) * 0.24;
        if (!best || score2 < best.score) best = { score: score2, w, h, width, gap, pitch, columns, rows: rows2 };
      }
      return best;
    };
    const plan = size();
    if (!stable && plans.length > 3 && plans.length <= 40) {
      const positions = orderByLinks(plan, edges);
      if (positions) {
        plans.sort((a, b) => positions.get(a[0].group) - positions.get(b[0].group));
        return size();
      }
    }
    return plan;
  }
  function compoundLayout(nodes, edges, {
    byType = false,
    strict = false,
    compact = false,
    wide = false,
    slim = false,
    maxColumns = Infinity,
    preferred = maxColumns,
    previous
  } = {}) {
    const { root: root3, roles } = partition(nodes, edges, byType, strict);
    const {
      width,
      gap,
      pitch,
      columns,
      w,
      h,
      rows: bands2
    } = grid(root3, edges, { compact, wide, slim, preferred, maxColumns }, previous);
    const positions = /* @__PURE__ */ new Map(), boxes = [], rows2 = [], areas = [];
    const add = (n, box, col, row, y, header = false) => {
      const role = roles.get(n.ref);
      const start = header ? 9 : 18;
      positions.set(n.ref, {
        ref: n.ref,
        name: n.name,
        kind: n.kind,
        order: n.order,
        x: gap + col * pitch + 9 * box.depth + start,
        y,
        w: width - 18 * box.depth - start - 9,
        h: 26,
        header,
        col,
        row,
        box,
        affiliations: n.memberships,
        role: role && {
          parent: role.org.key,
          key: role.edge.key,
          member: !!role.membership,
          label: role.label,
          kind: relationKind(role.edge)
        }
      });
    };
    const place = (item, col, y, depth2, row, parent) => {
      const { group, span: span2, height } = item;
      const bounds = {
        key: group.key,
        kind: group.kind,
        x: gap + col * pitch + 9 * depth2,
        y,
        w: span2 * pitch - gap - 18 * depth2,
        h: height,
        span: span2,
        col,
        count: group.members.length
      };
      let box = parent;
      if (group.section) areas.push({ ...bounds, box });
      else {
        box = {
          ...bounds,
          depth: depth2,
          row,
          root: parent?.root ?? group.key,
          cell: width - 18 * depth2,
          ref: group.hub?.ref,
          affiliated: group.affiliated,
          contacts: group.contacts
        };
        boxes.push(box);
        if (group.hub) add(group.hub, box, col, row, y + 5, true);
      }
      let top2 = y + (group.section ? SECTION : HEADER);
      if (item.rows) {
        for (const band of item.rows) {
          let cursor = col;
          for (const child of band.items) {
            place(child, cursor, top2, depth2 + Number(!child.group.section), row, box);
            cursor += child.span;
          }
          top2 += band.height + INSET;
        }
      } else {
        let offset = 0;
        for (let i = 0; i < span2; i++) {
          const n = Math.ceil((group.members.length - offset) / (span2 - i));
          for (let j = 0; j < n; j++) add(group.members[offset++], box, col + i, row, top2 + j * STEP + 3);
        }
      }
    };
    let top = gap;
    for (const band of bands2) {
      let col = 0;
      for (const item of band.items) {
        place(item, col, top, 0, rows2.length);
        col += item.span;
      }
      rows2.push({ top, bottom: top + band.height });
      top += band.height + gap;
    }
    return {
      nodes: positions,
      boxes,
      areas,
      rows: rows2,
      columns,
      order: boxes.filter((b) => !b.depth).map((b) => b.key),
      w,
      h,
      gap,
      pitch
    };
  }

  // src/client/compoundRoutes.js
  var mid = (n) => n.y + n.h / 2;
  var span = (a, b) => [Math.min(a, b), Math.max(a, b)];
  var limit = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function tracks(field) {
    const used = /* @__PURE__ */ new Map();
    const capacity = Math.floor((field.gap / 2 - 7) / 3);
    return (axis, index, a, b) => {
      const key2 = axis + index;
      if (!used.has(key2))
        used.set(
          key2,
          Array.from({ length: capacity * 2 + 1 }, () => [])
        );
      const lanes = used.get(key2);
      const center = axis === "v" ? field.gap / 2 + index * field.pitch : (field.rows[index]?.top ?? field.h) - field.gap / 2;
      const [start, end] = span(a, b);
      let best;
      for (let i = 0; i < lanes.length; i++) {
        const offset = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 3;
        let score2 = Math.abs(offset) * 0.5;
        for (const [lo, hi] of lanes[i]) {
          const overlap = Math.min(hi, end) - Math.max(lo, start);
          if (overlap >= -12) score2 += 18 + Math.max(0, overlap);
        }
        if (!best || score2 < best.score)
          best = { pos: center + offset, score: score2, save: () => lanes[i].push([start, end]) };
        if (!score2) break;
      }
      return best;
    };
  }
  function corners(points) {
    const result = [];
    for (const p of points) {
      const last = result.at(-1), prev = result.at(-2);
      if (last && last[0] === p[0] && last[1] === p[1]) continue;
      if (prev && [0, 1].some((i) => prev[i] === last[i] && last[i] === p[i])) result.pop();
      result.push(p);
    }
    return result;
  }
  function curve(points) {
    const pair = (p) => p.join(" ");
    let d = "M" + pair(points[0]);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], prev = points[i - 1], next = points[i + 1];
      const length = (q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
      const radius = Math.min(6, length(prev) / 2, length(next) / 2);
      const toward = (q) => pair(p.map((v, j) => v + Math.sign(q[j] - v) * radius));
      d += "L" + toward(prev) + "Q" + pair(p) + " " + toward(next);
    }
    return d + "L" + pair(points.at(-1));
  }
  function laneFor(a, b, track) {
    if (a.col === b.col) {
      const left = track("v", a.col, mid(a), mid(b));
      const right = track("v", a.col + 1, mid(a), mid(b));
      return [right.score <= left.score ? right : left];
    }
    const first = a.col + Number(a.col < b.col), last = b.col + Number(b.col < a.col);
    if (first === last) return [track("v", first, mid(a), mid(b))];
    const [lo, hi] = span(a.row, b.row);
    let best;
    for (const index of new Set(lo === hi ? [lo, lo + 1] : [lo + 1, hi, Math.ceil((lo + hi) / 2)])) {
      const across = track("h", index, a.x + a.w / 2, b.x + b.w / 2);
      const start = track("v", first, mid(a), across.pos), end = track("v", last, mid(b), across.pos);
      const score2 = Math.abs(across.pos - mid(a)) + Math.abs(across.pos - mid(b)) + (start.score + across.score + end.score) * 3;
      if (!best || score2 < best.score) best = { score: score2, runs: [start, across, end] };
    }
    return best.runs;
  }
  function compoundRoutes(field, edges) {
    const track = tracks(field), sockets2 = /* @__PURE__ */ new Map();
    const port = (n, x, y, local) => {
      const left = x < n.x;
      const p = { x: left ? n.x : n.x + n.w, y: mid(n), target: y };
      if (!local) {
        if (!sockets2.has(n)) sockets2.set(n, [[], []]);
        sockets2.get(n)[Number(left)].push(p);
      }
      return p;
    };
    const wires = [];
    for (const edge of edges) {
      const a = field.nodes.get(edge.from), b = field.nodes.get(edge.to);
      if (!a || !b) continue;
      const parent = a.role?.key === edge.key ? b : b.role?.key === edge.key ? a : null;
      const kind = relationKind(edge);
      const distance3 = Math.abs(a.x - b.x) + Math.abs(mid(a) - mid(b));
      wires.push({ edge, a, b, kind, parent, distance: distance3 });
    }
    wires.sort((a, b) => Number(a.edge.hint) - Number(b.edge.hint) || a.distance - b.distance);
    for (const wire of wires) {
      const { a, b, parent } = wire;
      const child = parent === a ? b : a;
      const runs = parent ? [{ pos: parent.box.x + 4 + (child.col - parent.col) * field.pitch }] : laneFor(a, b, track);
      for (const run of runs) run.save?.();
      wire.runs = runs.map((r) => r.pos);
      const y = wire.runs[1];
      wire.start = port(a, runs[0].pos, y ?? mid(b), parent);
      wire.end = port(b, runs.at(-1).pos, y ?? mid(a), parent);
    }
    for (const sides of sockets2.values())
      for (const ports of sides) {
        ports.sort((a, b) => a.target - b.target);
        const step = Math.min(6, 16 / Math.max(1, ports.length - 1));
        ports.forEach((p, i) => {
          p.y += Math.round((i - (ports.length - 1) / 2) * step * 10) / 10;
        });
      }
    return wires.map(({ edge, a, b, parent, kind, start, end, runs }) => {
      const [x, y, u] = runs;
      const points = corners([
        [start.x, start.y],
        [x, start.y],
        ...u == null ? [] : [
          [x, y],
          [u, y]
        ],
        [u ?? x, end.y],
        [end.x, end.y]
      ]);
      return {
        edge,
        a,
        b,
        kind,
        internal: !!parent,
        points,
        d: curve(points),
        back: !edge.hint && edge.current.some((r) => r.to === a.ref),
        forward: !edge.hint && edge.current.some((r) => r.to === b.ref)
      };
    });
  }
  function routeLabels(field, wires, emphasis = false, reserved = []) {
    const labels2 = /* @__PURE__ */ new Map();
    const maxPenalty = emphasis ? Infinity : 5;
    const runs = wires.filter((w) => !w.internal).map((w) => {
      const pieces = [];
      w.points.slice(1).forEach(([x, y], i) => {
        const [px, py] = w.points[i], horizontal = py === y;
        const [x0, x1] = span(x, px), [y0, y1] = span(y, py);
        pieces.push({ horizontal, x0, x1, y0, y1 });
      });
      return { w, pieces };
    });
    const touches = (a, b, pad = 0) => a.x0 <= b.x1 + pad && a.x1 >= b.x0 - pad && a.y0 <= b.y1 + pad && a.y1 >= b.y0 - pad;
    const blocks = field.boxes.filter((b) => !b.depth).map((b) => ({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h }));
    blocks.push(...reserved);
    for (const { w, pieces } of runs) {
      if (w.edge.hint && !emphasis) continue;
      const label2 = w.edge.current[0].label;
      const count = Array.from(label2).length;
      const width = 12 + Math.min(count, emphasis ? 7 : 5) * 11;
      let best;
      for (const s of pieces) {
        const horizontal = s.horizontal;
        const len = horizontal ? s.x1 - s.x0 : s.y1 - s.y0;
        for (const t of [0.5, 0.26, 0.74]) {
          if (len < (horizontal ? width + 10 : 23)) break;
          let x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * t;
          const size = horizontal ? Math.min(width, len - 10) : Math.min(width, field.gap - 8);
          if (horizontal) x = limit(x, s.x0 + size / 2 + 5, s.x1 - size / 2 - 5);
          else {
            const center = field.gap / 2 + Math.round((x - field.gap / 2) / field.pitch) * field.pitch;
            x = limit(x, center - field.gap / 2 + size / 2 + 3, center + field.gap / 2 - size / 2 - 3);
            y = limit(y, s.y0 + 11, s.y1 - 11);
          }
          const rect = { x0: x - size / 2, y0: y - 9, x1: x + size / 2, y1: y + 9 };
          if (blocks.some((b) => touches(rect, b, 2))) continue;
          let penalty = (horizontal ? 0 : 1) + Math.abs(t - 0.5) * 2 + (width - size) * 0.05;
          for (const line of runs) {
            if (line.w !== w && line.pieces.some((p) => touches(rect, p))) penalty += 2;
            if (penalty > maxPenalty || penalty >= (best?.penalty ?? Infinity)) break;
          }
          if (!best || penalty < best.penalty) best = { x, y, width: size, penalty, rect };
          if (penalty === 0) break;
        }
        if (best?.penalty === 0) break;
      }
      if (!best || best.penalty > maxPenalty) continue;
      labels2.set(w.edge.key, best);
      blocks.push(best.rect);
    }
    return labels2;
  }

  // src/client/freeRoutes.js
  var dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  var side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  var clamp2 = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  function blocked(a, b, boxes, w, h, from = a, to = b) {
    const left = Math.min(a.x, b.x) - w, right = Math.max(a.x, b.x) + w, top = Math.min(a.y, b.y) - h, bottom = Math.max(a.y, b.y) + h;
    const pad = Math.abs(b.x - a.x) * h + Math.abs(b.y - a.y) * w;
    for (const n of boxes) {
      if (n === from || n === to || n.x <= left || n.x >= right || n.y <= top || n.y >= bottom) continue;
      if (Math.abs(side(a, b, n)) < pad) return true;
    }
    return false;
  }
  function visibility(field, boxes) {
    const corners2 = [];
    const adjacent = /* @__PURE__ */ new Map();
    const near = boxes.length > 80;
    const join = (a, b) => {
      if (blocked(a, b, boxes, 51, 19)) return;
      const cost = { length: dist(a, b), traffic: 0 };
      adjacent.get(a).push({ point: b, cost });
      adjacent.get(b).push({ point: a, cost });
    };
    for (const node of boxes) {
      adjacent.set(node, []);
      for (const dx of [-55, 55])
        for (const dy of [-23, 23]) {
          const p = { x: node.x + dx, y: node.y + dy, traffic: 0 };
          if (p.x < 2 || p.y < 2 || p.x > field.w - 2 || p.y > field.h - 2 || boxes.some((n) => Math.abs(n.x - p.x) < 51 && Math.abs(n.y - p.y) < 19))
            continue;
          adjacent.set(p, []);
          for (const q of corners2) if (!near || Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 460) join(p, q);
          corners2.push(p);
        }
    }
    for (const a of boxes) for (const b of corners2) join(a, b);
    return { corners: corners2, adjacent, join };
  }
  function crosses(a, b, previous) {
    let count = 0;
    for (const line of previous) {
      const c = line.a, d = line.b;
      if (a === c || a === d || b === c || b === d || a.x < line.left && b.x < line.left || a.x > line.right && b.x > line.right || a.y < line.top && b.y < line.top || a.y > line.bottom && b.y > line.bottom)
        continue;
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) count++;
    }
    return count;
  }
  function findPath(graph, a, b, previous, avoid) {
    const { corners: corners2, adjacent } = graph;
    const queue = [];
    for (const p of corners2) {
      p.g = Infinity;
      p.closed = false;
    }
    let best = Infinity, finish;
    const visit2 = (p, g) => {
      for (const { point: q, cost } of adjacent.get(p)) {
        if (q.ref ? q !== b : q.closed) continue;
        let next = g + cost.length + (q === b ? 0 : 14 + q.traffic * 19) + cost.traffic * 45;
        if (next >= best || q !== b && next >= q.g) continue;
        const bound = q === b ? 0 : dist(q, b);
        if (next + bound >= best) continue;
        if (avoid) next += crosses(p, q, previous) * 34;
        if (next + bound >= best || q !== b && next >= q.g) continue;
        if (q === b) {
          best = next;
          finish = { via: p, cost };
          continue;
        }
        if (q.g === Infinity) queue.push(q);
        q.g = next;
        q.bound = next + bound;
        q.via = p;
        q.cost = cost;
      }
    };
    visit2(a, 0);
    while (queue.length) {
      let index = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i].bound < queue[index].bound) index = i;
      const p = queue[index];
      if (p.bound >= best) break;
      queue[index] = queue.at(-1);
      queue.pop();
      p.closed = true;
      visit2(p, p.g);
    }
    if (!finish) return;
    const points = [b];
    for (let q = finish; q !== a; q = q.via) {
      q.cost.traffic++;
      if (q !== finish) q.traffic++;
      points.push(q.via);
    }
    return points.reverse();
  }
  function sockets(wires, boxes) {
    const sides = /* @__PURE__ */ new Map();
    for (const { points } of wires) {
      const reserve = (i, j) => {
        const a = points[i], b = points[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const vertical2 = Math.abs(dx) > 3 * Math.abs(dy);
        const along = vertical2 ? "y" : "x", across = vertical2 ? "x" : "y";
        const sigma = Math.sign(vertical2 ? dx : dy);
        const start = { x: a.x, y: a.y };
        start[across] += sigma * (vertical2 ? 48 : 16);
        const order2 = vertical2 ? dy / Math.abs(dx) : dx / Math.abs(dy);
        const position = order2 * (vertical2 ? 48 : 16);
        start[along] += position;
        const side2 = JSON.stringify([a.ref, across, sigma]);
        if (!sides.has(side2)) sides.set(side2, []);
        sides.get(side2).push({ start, vertical: vertical2, along, order: order2, position, a, b, points, i });
      };
      reserve(0, 1);
      reserve(points.length - 1, points.length - 2);
    }
    for (const side2 of sides.values()) {
      side2.sort((a, b) => a.order - b.order);
      const space = side2[0].vertical ? 11 : 41;
      const gap = Math.min(8, space * 2 / Math.max(1, side2.length - 1));
      let previous = -space - gap;
      for (const [k, entry2] of side2.entries()) {
        const { start, along, position, a, b, points, i } = entry2;
        const next = clamp2(position, previous + gap, space - gap * (side2.length - k - 1));
        const candidate = { ...start, [along]: a[along] + next };
        const other = points[i === 0 ? 1 : i - 1];
        points[i] = blocked(candidate, other, boxes, 49, 17, a, b) ? start : candidate;
        previous = next;
      }
    }
  }
  function smooth(points) {
    const pair = (p) => +p.x.toFixed(2) + " " + +p.y.toFixed(2);
    let path = "M" + pair(points[0]);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], prev = points[i - 1], next = points[i + 1];
      const turn = (q) => {
        const fraction = Math.min(0.45, 6 / Math.max(1, dist(p, q)));
        return pair({ x: p.x + (q.x - p.x) * fraction, y: p.y + (q.y - p.y) * fraction });
      };
      path += "L" + turn(prev) + "Q" + pair(p) + " " + turn(next);
    }
    return path + "L" + pair(points.at(-1));
  }
  function centerLabel(points) {
    let longest = 0, x = 0, y = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], length = dist(a, b);
      if (length > longest) {
        x = (a.x + b.x) / 2;
        y = (a.y + b.y) / 2;
        longest = length;
      }
    }
    return { x, y };
  }
  function wireRoutes(field, edges) {
    const boxes = [...field.nodes.values()];
    const routes = /* @__PURE__ */ new Map();
    const route = !field.center && boxes.length >= 8 && boxes.length <= 128 && edges.length <= 420;
    const pending2 = [];
    for (const edge of edges) {
      const a = field.nodes.get(edge.from), b = field.nodes.get(edge.to);
      if (!route) routes.set(edge.key, connection(field, a, b));
      else pending2.push({ edge, a, b, length: dist(a, b) });
    }
    if (!pending2.length) return routes;
    const graph = visibility(field, boxes);
    const wires = [], previous = [];
    for (const { edge, a, b } of pending2.sort(
      (a2, b2) => Number(a2.edge.hint) - Number(b2.edge.hint) || a2.length - b2.length
    )) {
      graph.join(a, b);
      const points = findPath(graph, a, b, previous, edges.length <= 160);
      if (!points) {
        routes.set(edge.key, connection(field, a, b));
        continue;
      }
      wires.push({ edge, points });
      for (let i = 1; i < points.length; i++) {
        const a2 = points[i - 1], b2 = points[i];
        previous.push({
          a: a2,
          b: b2,
          left: Math.min(a2.x, b2.x),
          right: Math.max(a2.x, b2.x),
          top: Math.min(a2.y, b2.y),
          bottom: Math.max(a2.y, b2.y)
        });
      }
    }
    sockets(wires, boxes);
    for (const { edge, points } of wires)
      routes.set(edge.key, {
        path: smooth(points),
        points: points.map(({ x, y }) => ({ x, y })),
        ...centerLabel(points)
      });
    return routes;
  }
  function wireLabels(field, wires, emphasis = false) {
    const boxes = [...field.nodes.values()];
    const result = /* @__PURE__ */ new Map();
    const list = wires.filter((w) => !w.edge.hint || emphasis).map((w) => {
      const points = w.route.points ?? [];
      const candidates = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        candidates.push({ a, b, length: dist(a, b) });
      }
      candidates.sort((a, b) => b.length - a.length);
      return { w, candidates, length: candidates[0]?.length ?? 0 };
    }).sort((a, b) => b.length - a.length);
    const max = emphasis || field.center ? 20 : 8;
    for (const { w, candidates } of list) {
      const name = Array.from(w.edge.current[0].label).slice(0, 7);
      let half = name.length * 6 + 5;
      const offer = (x, y) => {
        if (x < half || x > field.w - half || y < 12 || y > field.h - 12) return false;
        if (boxes.some((n) => Math.abs(x - n.x) < half + 50 && Math.abs(y - n.y) < 28)) return false;
        for (const r of result.values())
          if (Math.abs(x - r.x) < half + r.half + 3 && Math.abs(y - r.y) < 23) return false;
        result.set(w.edge.key, { x, y, half });
        return true;
      };
      if (!candidates.length && !offer(w.route.x, w.route.y) && !field.center && !field.frames && boxes.length < 8) {
        const a = field.nodes.get(w.edge.from);
        const b = field.nodes.get(w.edge.to);
        const dx = w.route.x - (a.x + b.x) / 2;
        const dy = w.route.y - (a.y + b.y) / 2;
        half = name.reduce((size, c, i) => size + (i === 6 ? 6 : /[0-9]/.test(c) ? 3.8 : c === " " ? 2 : 6), 5);
        for (const t of [0.5, 0.4, 0.6, 0.32, 0.68, 0.25, 0.75]) {
          const bow = 4 * t * (1 - t);
          if (offer(a.x * (1 - t) + b.x * t + bow * dx, a.y * (1 - t) + b.y * t + bow * dy)) break;
        }
      }
      for (const { a, b } of candidates) {
        if (!emphasis && dist(a, b) < half * 2 + 10) continue;
        if ([0.5, 0.34, 0.66, 0.2, 0.8].some((t) => offer(a.x * (1 - t) + b.x * t, a.y * (1 - t) + b.y * t)))
          break;
      }
      if (result.size >= max) break;
    }
    return result;
  }

  // go-atlas/diagram.js
  var clamp3 = (n, min, max) => Math.max(min, Math.min(n, max));
  var svg = (name, attrs = {}, text) => {
    const out = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key2, value] of Object.entries(attrs)) if (value != null) out.setAttribute(key2, value);
    if (text != null) out.textContent = text;
    return out;
  };
  var move = (x, y) => "translate(" + x + " " + y + ")";
  var glyphs = { ...symbols, event: "\u25C6", record: "\u25A0" };
  var colors = { ...tones, event: "accent", record: "blue" };
  var glyph = (n) => glyphs[n.kind] || "\u25A0";
  var color = (n) => ink(colors[n.kind] || "mute");
  var nodeName = (n) => [n.name, n.type, n.mark].filter(Boolean).join("\uFF0C");
  function condensed(text, limit2) {
    const title2 = text.replace(/\s*([·→])\s*/gu, "$1");
    const letters = Array.from(title2);
    if (letters.length <= limit2 || limit2 < 4) return short(title2, limit2);
    const tail = Math.min(4, Math.floor((limit2 - 1) / 2));
    return letters.slice(0, limit2 - tail - 1).join("") + "\u2026" + letters.slice(-tail).join("");
  }
  function badgeLines(n, capacity) {
    const title2 = n.name.replace(/\s*([·→])\s*/gu, "$1");
    if (n.kind !== "event" && n.kind !== "record" || Array.from(title2).length <= capacity)
      return [condensed(title2, capacity)];
    const letters = Array.from(condensed(title2, capacity * 2));
    const middle2 = Math.ceil(letters.length / 2);
    return [letters.slice(0, middle2).join(""), letters.slice(middle2).join("")];
  }
  var press = (label2, selected2) => ({
    role: "button",
    tabindex: 0,
    "aria-label": label2,
    "aria-pressed": selected2
  });
  function repeatsTap(recent, hit, event) {
    if (!recent || event.timeStamp - recent.time >= 350) return false;
    if (recent.hit && recent.hit.node === hit.node && recent.hit.wire === hit.wire) return true;
    return (event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents === true) && Math.abs(event.clientX - recent.x) <= 1 && Math.abs(event.clientY - recent.y) <= 1;
  }
  var wireName = (edge) => titleOf({ edge, a: edge.a, b: edge.b });
  function networkModel(data3) {
    const entities = data3.layer === "relations" || data3.layer === "groups";
    const nodes = data3.nodes.map((node, i) => ({
      ...node,
      i,
      ref: node.kind + ":" + (data3.keys?.[i] ?? i)
    }));
    if (data3.layer === "lines") {
      const hub = nodes.find((n) => n.active && !n.context) ?? nodes.find((n) => !n.context);
      return { nodes, edges: [], lines: true, hub: data3.ruler?.index ?? hub?.i ?? 0, auto: "lines" };
    }
    const pairs = /* @__PURE__ */ new Map();
    data3.edges.forEach((record, i) => {
      const { a, b, layer, mark } = record;
      const key2 = Math.min(a, b) + "/" + Math.max(a, b);
      const from = nodes[a].ref, to = nodes[b].ref;
      if (!pairs.has(key2))
        pairs.set(key2, {
          key: key2,
          from,
          to,
          a: nodes[a],
          b: nodes[b],
          i,
          mark,
          current: [],
          hint: entities && layer === "\u63D0\u53CA"
        });
      pairs.get(key2).current.push({ ...record, from, to });
    });
    const edges = [...pairs.values()];
    for (const edge of edges) edge.kind = relationKind(edge);
    const dense = nodes.length > 15 || edges.length > 20;
    const factions = nodes.some((n) => n.kind === "faction");
    const events = data3.layer === "events";
    const auto = events ? "dial" : entities && (dense || data3.layer === "groups") ? factions ? "factions" : "types" : "graph";
    return {
      nodes,
      edges,
      entities,
      events,
      hub: 0,
      dense,
      factions,
      auto,
      query: data3.query,
      center: data3.focus && nodes[0]?.ref
    };
  }
  function layoutMap(model2, width, display2, previous) {
    const { nodes, edges, center, entities } = model2;
    const narrow2 = width < 480;
    const view = !center && entities ? display2 === "auto" ? model2.auto : display2 : "graph";
    if (view !== "graph") {
      const field2 = compoundLayout(nodes, edges, { ...frameViewport(width), byType: view === "types" });
      return { field: field2, view, wires: compoundRoutes(field2, edges), framed: true };
    }
    const sectors = entities && !center && neighborhoods(nodes, edges);
    const field = sectors ? groupLayout(sectors, narrow2) : arrange(nodes, edges, center || "", previous, narrow2);
    const routes = wireRoutes(field, edges);
    const wires = edges.map((edge) => ({
      edge,
      kind: edge.kind,
      a: field.nodes.get(edge.from),
      b: field.nodes.get(edge.to),
      route: routes.get(edge.key)
    }));
    return { field, view, wires, framed: false };
  }
  function frames(scene, field, nodes) {
    for (const box of field.boxes || []) {
      const { x, y, w, h, ref: ref2, count, kind, span: span2 } = box;
      const tone2 = ink(tones[kind]);
      const group = svg("g", { transform: move(x, y), "data-box": kind });
      group.append(
        svg("rect", {
          width: w,
          height: h,
          rx: 9,
          fill: ink("card"),
          stroke: tone2,
          "stroke-width": ref2 ? 1.65 : 1,
          "stroke-opacity": ref2 ? 0.77 : 0.53,
          "stroke-dasharray": ref2 ? null : "4 3"
        }),
        svg("rect", { width: w, height: h, rx: 9, fill: tone2, "fill-opacity": ref2 ? 0.042 : 0.023 })
      );
      if (ref2) {
        group.append(svg("rect", { x: 1, y: 1, width: w - 2, height: 34, rx: 7, fill: tone2, opacity: 0.065 }));
        if (span2 > 1)
          group.append(
            svg(
              "text",
              {
                x: w - 12,
                y: 23,
                "text-anchor": "end",
                fill: tone2,
                "font-size": 12
              },
              "\u96B6\u5C5E " + box.affiliated + (box.contacts ? "\u3000\u5173\u8054 " + box.contacts : "")
            )
          );
      } else {
        group.append(
          svg(
            "text",
            { x: 13, y: 23, fill: tone2, "font-size": 14, "font-weight": 650 },
            nodes.find((n) => n.kind === kind)?.type || ""
          ),
          svg("text", { x: w - 12, y: 23, fill: ink("mute"), "text-anchor": "end", "font-size": 12 }, count)
        );
      }
      scene.append(group);
    }
    for (const { x, y, w, h, kind, count } of field.areas || []) {
      const tone2 = toneOf(
        { member: "member", held: "state", related: "other", character: "contact" }[kind] || kind
      );
      const group = svg("g", { transform: move(x, y), "data-area": kind, fill: tone2, "font-size": 12 });
      group.append(
        svg("rect", {
          x: 9,
          y: 1,
          width: w - 15,
          height: h - 1,
          rx: 6,
          stroke: tone2,
          "stroke-opacity": kind === "member" ? 0.63 : 0.32,
          "fill-opacity": kind === "member" ? 0.075 : 0.025,
          "stroke-dasharray": kind === "member" ? null : "3 3"
        }),
        svg("text", { x: 17, y: 17, "font-weight": 650 }, areaLabels[kind]),
        svg("text", { x: w - 14, y: 17, "text-anchor": "end" }, count)
      );
      scene.append(group);
    }
    for (const [i, f] of (field.frames || []).entries()) {
      const w = f.width - 10, h = f.height - 10;
      const group = svg("g", { transform: move(f.left + 5, f.top + 5) });
      group.append(
        svg("rect", { width: w, height: h, stroke: ink("edge"), fill: ink("wash") }),
        svg("path", {
          d: "M0 12V0H12M" + (w - 12) + " " + h + "h12v-12",
          stroke: ink("org"),
          fill: "none",
          "stroke-width": 2
        })
      );
      if (!f.small)
        group.append(
          svg(
            "text",
            {
              x: w / 2,
              y: 20,
              "font-size": 11,
              "font-family": "var(--mono)",
              "text-anchor": "middle",
              fill: ink("org")
            },
            "SECTOR / " + String(i + 1).padStart(2, "0")
          )
        );
      scene.append(group);
    }
  }
  function badge(n, box, active2, lit, dim) {
    const tone2 = color(n);
    const { w = 96, h = 32, header, role, affiliations } = box;
    const x = box.x + (box.w ? w / 2 : 0), y = box.y + (box.h ? h / 2 : 0);
    const group = svg("g", {
      "data-node": n.i,
      "data-kind": n.kind,
      ...press(nodeName(n), active2),
      transform: move(x, y),
      opacity: dim ? 0.36 : 1
    });
    const hot = !!n.mark;
    const width = w < 106 ? 0 : role ? Math.min(47, Math.max(26, 10 + Array.from(role.label).length * 11)) : 0;
    const compact = (n.kind === "event" || n.kind === "record") && Array.from(n.name).length > 5;
    const size = header ? 14 : compact ? 12 : 13;
    const capacity = Math.max(2, Math.floor((w - 23 - width) / size));
    const rows2 = badgeLines(n, capacity);
    group.append(
      svg("title", {}, [nodeName(n), role?.label].filter(Boolean).join(" \xB7 ")),
      svg("rect", { x: -w / 2, y: -21, width: w, height: 42, fill: "transparent" }),
      svg("rect", {
        x: -w / 2,
        y: -h / 2,
        width: w,
        height: h,
        class: "badge",
        rx: n.kind === "faction" ? 2 : box.w ? 6 : 9,
        stroke: active2 ? ink("ink") : hot ? ink("accent") : tone2,
        "stroke-opacity": box.w && !hot && !active2 && !header ? 0.6 : 1,
        "stroke-width": active2 || hot ? 2 : 1.1,
        fill: active2 || lit ? ink("focus-fill") : ink("card")
      }),
      svg("text", { x: -w / 2 + 12, y: 4, fill: tone2, "text-anchor": "middle", "font-size": 12 }, glyph(n)),
      ...rows2.map(
        (name, i) => svg(
          "text",
          {
            x: 7 - width / 2,
            y: size * 0.34 + (rows2.length > 1 ? (i - 0.5) * 13 : 0),
            fill: ink("ink"),
            "text-anchor": "middle",
            "font-weight": 630,
            "font-size": size,
            class: "nodeLabel"
          },
          name
        )
      )
    );
    if (width) {
      const left = w / 2 - width;
      const hue = toneOf(role.kind);
      const tag = affiliations > 1 ? "\u25C6" + affiliations : role.label;
      group.append(
        svg("rect", { x: left, y: -10, width: width - 4, height: 20, rx: 3, fill: hue, opacity: 0.11 }),
        svg(
          "text",
          { x: left + width / 2 - 2, y: 4, "font-size": 11, "text-anchor": "middle", fill: hue },
          short(tag, Math.max(1, Math.floor((width - 6) / 11)))
        )
      );
    }
    if (hot) {
      const x2 = w / 2 - 4, y2 = -h / 2 + 2;
      const mark = svg("g", { transform: move(x2, y2), "data-change": n.mark });
      mark.append(
        svg("circle", { r: 6, fill: ink(n.mark === "\u65B0\u589E" ? "mark" : "accent"), stroke: ink("card") }),
        svg("path", {
          d: n.mark === "\u65B0\u589E" ? "M-3 0H3M0 -3V3" : "M-2.2 2.2L2.2 -2.2",
          stroke: ink("card"),
          "stroke-width": 1.5
        })
      );
      group.append(mark);
    }
    return group;
  }
  function arrow([x, y], [other], fill) {
    const len = Math.sign(other - x) * Math.min(6, Math.abs(x - other));
    return svg("path", { d: "M" + x + " " + y + "l" + len + " -3.2v6.4Z", fill });
  }
  function renderMap(scene, model2, layout, selected2, picked2, accent2) {
    const { field, wires, framed } = layout;
    const matches = wires.filter(
      ({ edge }) => picked2 ? edge === picked2 : selected2 >= 0 ? edge.a.i === selected2 || edge.b.i === selected2 : accent2 && edge.kind === accent2
    );
    const bright = new Set(matches);
    const lit = new Set(matches.flatMap(({ edge }) => [edge.a.i, edge.b.i]));
    if (selected2 >= 0) lit.add(selected2);
    const labels2 = framed ? routeLabels(field, bright.size ? matches : wires, !!bright.size) : wireLabels(field, bright.size ? matches : wires, !!bright.size);
    const back2 = svg("g", { "pointer-events": "none" });
    frames(back2, field, model2.nodes);
    const lines = svg("g"), tags = svg("g"), cards = svg("g");
    for (const wire of [...wires].sort((a, b) => Number(bright.has(a)) - Number(bright.has(b)))) {
      const { edge, route, points, back: back3, forward } = wire;
      const active2 = bright.has(wire);
      const dim = lit.size && !active2;
      const tone2 = edge.mark ? ink("accent") : edge.hint ? ink("rule") : framed || model2.dense ? toneOf(edge.kind) : ink("mark");
      const path = framed ? wire.d : route.path;
      const group = svg("g", {
        "data-wire": edge.i,
        "data-kind": edge.kind,
        ...press(wireName(edge), picked2 === edge),
        opacity: dim ? 0.17 : edge.hint && !active2 ? 0.64 : 1
      });
      group.append(
        svg("title", {}, wireName(edge)),
        svg("path", { d: path, stroke: "transparent", "stroke-width": 22, fill: "none" }),
        svg("path", {
          d: path,
          fill: "none",
          stroke: picked2 === edge ? ink("ink") : tone2,
          class: edge.mark ? "edge amended" : "edge",
          "stroke-dasharray": edge.hint ? "5 4" : null,
          "stroke-width": active2 ? 2.9 : edge.mark ? 2.35 : framed || model2.dense ? 1.6 : 2
        })
      );
      if (back3) group.append(arrow(points[0], points[1], tone2));
      if (forward) group.append(arrow(points.at(-1), points.at(-2), tone2));
      lines.append(group);
      const label2 = labels2.get(edge.key);
      if (!label2) continue;
      const len = label2.width ? Math.max(1, Math.floor((label2.width - 3) / 11)) : 7;
      const text = short(edge.current[0].label, len);
      const w = Math.max(30, Math.min(110, Array.from(text).length * 13 + 12));
      const caption = svg("g", { "data-wire": edge.i, transform: move(label2.x, label2.y), "aria-hidden": true });
      caption.append(
        svg("rect", { x: -w / 2, y: -13, width: w, height: 26, fill: "transparent" }),
        svg(
          "text",
          {
            "text-anchor": "middle",
            y: 4,
            "font-size": framed ? 11 : 12,
            class: "edgeLabel",
            fill: framed || model2.dense ? tone2 : ink("ink"),
            "font-weight": active2 ? 650 : 500
          },
          text
        )
      );
      tags.append(caption);
    }
    for (const n of model2.nodes)
      cards.append(
        badge(n, field.nodes.get(n.ref), n.i === selected2, !!picked2 && lit.has(n.i), lit.size && !lit.has(n.i))
      );
    scene.replaceChildren(back2, lines, tags, cards);
  }

  // src/studio/orbits.ts
  function orbit(angle, r, y) {
    return { x: r * Math.cos(angle), y, z: r * Math.sin(angle) };
  }
  function projector(yaw, pitch, radius) {
    const c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(pitch), v = Math.sin(pitch);
    return ({ x, y, z }) => {
      const along = z * c + x * s;
      const depth2 = along * u - y * v;
      const scale = 4 / (4 - depth2);
      return { x: (x * c - z * s) * radius * scale, y: (y * u + along * v) * radius * scale, depth: depth2, scale };
    };
  }
  var bands = [
    { r: 0.79, y: 0.02 },
    { r: 0.97, y: -0.09 },
    { r: 0.57, y: 0.14 },
    { r: 0.72, y: -0.22 },
    { r: 0.92, y: 0.18 },
    { r: 0.51, y: -0.04 },
    { r: 0.63, y: -0.36 },
    { r: 0.79, y: 0.37 },
    { r: 0.5, y: 0.29 }
  ];

  // src/studio/starfield.ts
  var tau = Math.PI * 2;
  var fallback = [
    "#86c7de",
    "#f5a370",
    "#8adac6",
    "#c3b7fc",
    "#dbc38c",
    "#89acee",
    "#67edd8",
    "#ffca76",
    "#c9a2e5"
  ];
  function paintSky(canvas, sky, lens, hover, motion, t = 1) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const { yaw = 0, pitch = 0.44, scale = 1 } = lens;
    const radius = Math.min(w * 0.395, h * 0.72) * scale;
    const project = projector(yaw, pitch, radius);
    const cx = w * 0.5 + (lens.x ?? 0), cy = h * 0.48 + (lens.y ?? 0);
    const style = getComputedStyle(canvas);
    const tone2 = (name, original) => style.getPropertyValue("--" + name).trim() || original;
    const colors2 = ["blue", "accent", "mark", "org", "gold", "rose", "mark", "gold", "org"].map(
      (key2, i) => tone2(key2, fallback[i])
    );
    const hot = tone2("light", "#ff955e");
    const lineColor = tone2("particle", "#98c2d5");
    const glowColor = tone2("mark", "#6eabb9");
    const field = tone2("plot", "#143648");
    const active2 = hover ?? sky.active;
    const positions = new Map(sky.stars.map((n) => [n, project(n.point)]));
    const occupied = [];
    const distance3 = Math.min(39, Math.max(21, Math.sqrt(w * h / Math.max(sky.stars.length, 1)) * 0.61));
    for (const p of positions.values()) {
      if (scale > 1.05 && (Math.abs(p.x + cx - w / 2) > w / 2 + 20 || Math.abs(p.y + cy - h / 2) > h / 2 + 20))
        continue;
      for (let i = 0; i < 220; i++) {
        const a = i * 2.39996, r = i ? distance3 * 0.47 * Math.sqrt(i) : 0;
        const x = Math.min(w - cx - 19, Math.max(19 - cx, p.x + r * Math.cos(a)));
        const y = Math.min(h - cy - 19, Math.max(22 - cy, p.y + r * Math.sin(a)));
        if (occupied.some((o) => Math.hypot(o.x - x, o.y - y) < distance3)) continue;
        p.x = x;
        p.y = y;
        occupied.push({ x, y });
        break;
      }
    }
    ctx.translate(cx, cy);
    function line(points, ink2, weight = 1) {
      ctx.strokeStyle = ink2;
      ctx.lineWidth = weight;
      ctx.beginPath();
      for (const point3 of points) {
        const p = project(point3);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    function arc(r, y, ink2, start = 0, len = tau, weight = 0.85) {
      const n = Math.ceil(len * 18);
      line(
        Array.from({ length: n + 1 }, (_, j) => orbit(start + j * len / n, r, y)),
        ink2,
        weight
      );
    }
    function dot(x, y, r, ink2) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fillStyle = ink2;
      ctx.fill();
    }
    for (let i = -14; i <= 14; i++) {
      const v = i / 9;
      const color2 = i === 0 ? lineColor + "36" : lineColor + "0e";
      line(
        [
          { x: v, y: 0.42, z: -1.6 },
          { x: v, y: 0.42, z: 1.6 }
        ],
        color2
      );
      line(
        [
          { x: -1.6, y: 0.42, z: v },
          { x: 1.6, y: 0.42, z: v }
        ],
        color2
      );
    }
    for (let i = 0; i < 144; i++) {
      const a = tau * i / 144;
      line([orbit(a, 1.05, 0), orbit(a, i % 12 === 0 ? 1.105 : 1.067, 0)], i % 12 ? lineColor + "60" : hot, 1);
    }
    for (let i = 0; i < 4; i++) arc(1.023, 0, lineColor + "66", i * tau / 4, 1.46, 1.5);
    for (const i of new Set(sky.stars.map((n) => n.band))) {
      const { r, y } = bands[i];
      arc(r, y, colors2[i] + (i === active2?.band ? "ab" : "52"));
    }
    const core = 0.25 * radius;
    const glow = ctx.createRadialGradient(-core * 0.28, -core * 0.34, 0, 0, 0, core * 1.65);
    glow.addColorStop(0, glowColor + "80");
    glow.addColorStop(0.52, field + "de");
    glow.addColorStop(0.61, glowColor + "55");
    glow.addColorStop(1, field + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(-2 * core, -2 * core, 4 * core, 4 * core);
    for (let i = -6; i <= 6; i++) {
      const a = i * Math.PI / 14;
      arc(0.25 * Math.cos(a), 0.25 * Math.sin(a), lineColor + "4d", 0, tau, 0.65);
      line(
        Array.from(
          { length: 57 },
          (_, j) => orbit(a, 0.25 * Math.cos(tau * j / 56), 0.25 * Math.sin(tau * j / 56))
        ),
        lineColor + "4f",
        0.65
      );
    }
    for (let i = 1; i <= 800; i++) {
      const v = 1 - i / 400;
      const p = project(orbit(i * 2.39996, 0.251 * Math.sqrt(1 - v * v), 0.251 * v));
      if (p.depth > 0) dot(p.x, p.y, 0.65, lineColor + "bb");
    }
    arc(0.3, 0, hot, 0, tau, 1.1);
    for (const edge of sky.arcs) {
      const a = positions.get(edge.from), b = positions.get(edge.to);
      const selected2 = edge.from === active2 || edge.to === active2;
      const causal = edge.kind === "cause" || edge.kind === "message";
      ctx.strokeStyle = selected2 ? causal ? hot : glowColor : edge.kind === "relation" ? glowColor + "80" : lineColor + "49";
      ctx.lineWidth = selected2 ? causal ? 2 : 1.55 : 0.85;
      ctx.setLineDash(edge.kind === "cause" ? [] : edge.kind === "message" ? [7, 4] : [2, 3]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) * 0.53, (a.y + b.y) * 0.5 - radius * 0.075, b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (motion) {
      const eventNodes = /* @__PURE__ */ new Map(), persons = /* @__PURE__ */ new Map(), places = /* @__PURE__ */ new Map();
      for (const n of sky.stars) {
        if (n.target.kind === "event") {
          eventNodes.set(n.target.entry, n);
          if (n.target.entry.at === motion.time) {
            const p = positions.get(n);
            ctx.strokeStyle = hot;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.9 - 0.55 * t;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 8 + t * 13, 0, tau);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        } else if (n.target.kind !== "entity")
          (n.target.kind === "person" ? persons : places).set(n.target.name, n);
      }
      for (const c of motion.changes) {
        const origin = eventNodes.get(c.entry);
        if (c.kind === "promise" && origin) {
          const p = positions.get(origin);
          ctx.strokeStyle = colors2[4];
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x - 10, p.y - 10, 20, 20);
          continue;
        }
        const actor = c.actor && persons.get(c.actor), site = c.site && places.get(c.site);
        const start = c.kind === "delivery" ? origin : c.kind === "departure" ? site : actor;
        const end = c.kind === "arrival" ? site : actor;
        if (!start || !end) continue;
        const a = positions.get(start), b = positions.get(end);
        const ink2 = c.kind === "delivery" ? colors2[6] : colors2[7];
        ctx.strokeStyle = ink2;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 42, b.x, b.y);
        ctx.stroke();
        const u = t * t * (3 - 2 * t);
        const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - 84 * u * (1 - u);
        dot(x, y, 8, ink2 + "48");
        dot(x, y, 4, ink2);
      }
    }
    const order2 = [...sky.stars].sort((a, b) => positions.get(a).depth - positions.get(b).depth);
    for (const n of order2) {
      const { x, y, scale: scale2 } = positions.get(n);
      const ink2 = n === active2 ? hot : colors2[n.band];
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowBlur = n === active2 ? 15 : 8;
      ctx.shadowColor = ink2;
      if (n === active2) {
        ctx.strokeStyle = hot;
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 13, i * 1.57 + 0.2, i * 1.57 + 1.25);
          ctx.stroke();
        }
      }
      const r = (n === active2 ? 6 : 4.2) * scale2;
      if (n.target.kind === "person") dot(0, 0, r + 1, ink2);
      else if (n.target.kind === "entity") {
        ctx.beginPath();
        ctx.moveTo(0, -r - 2);
        ctx.lineTo(r + 2, r);
        ctx.lineTo(-r - 2, r);
        ctx.closePath();
        ctx.fillStyle = ink2;
        ctx.fill();
      } else {
        if (n.target.kind === "event") ctx.rotate(Math.PI / 4);
        ctx.fillStyle = ink2;
        ctx.fillRect(-r, -r, 2 * r, 2 * r);
      }
      dot(0, 0, 1.6, field);
      ctx.restore();
    }
    return { positions, cx, cy, w, h, hot, active: active2, colors: colors2 };
  }

  // go-atlas/stars.js
  function skyFor(model2) {
    const story = /* @__PURE__ */ new Map();
    const stars = [];
    const positions = /* @__PURE__ */ new Map();
    const counts = /* @__PURE__ */ new Map();
    const step = 2.399963229728653;
    for (const e of model2.edges)
      for (const row of e.current) if (row.layer === "thread") story.set(row.a, row.b);
    for (const n of model2.nodes) {
      const kind = n.kind === "character" ? "person" : n.kind === "location" ? "place" : n.kind === "event" ? "event" : "entity";
      const track = n.track ?? story.get(n.i) ?? -1;
      if (kind === "event" && !positions.has(track)) positions.set(track, positions.size % 6);
      const band = kind === "event" ? positions.get(track) : kind === "person" ? 6 : kind === "place" ? 7 : 8;
      const i = counts.get(band) || 0;
      counts.set(band, i + 1);
      const { r, y } = bands[band];
      const angle = (kind === "event" ? 0.42 + band * 1.97 : band === 6 ? -0.32 : 0.85) + step * i;
      stars.push({ node: n, target: { kind }, point: orbit(angle, r, y), band });
    }
    const arcs = model2.edges.map(({ a, b, current, hint }) => {
      const causal = current.some((e) => e.layer === "cause" || e.layer === "causes");
      const message2 = current.some((e) => e.layer === "observation" || e.layer === "informs");
      return {
        from: stars[a.i],
        to: stars[b.i],
        kind: causal ? "cause" : message2 ? "message" : model2.entities && !hint ? "relation" : "entity"
      };
    });
    return { stars, arcs };
  }
  var overlaps = (a, b) => a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2;
  var cache = /* @__PURE__ */ new WeakMap();
  function paintConstellation(canvas, scene, model2, lens, selected2, picked2) {
    if (!cache.has(model2)) cache.set(model2, skyFor(model2));
    const sky = cache.get(model2);
    sky.active = sky.stars[selected2] ?? sky.stars[picked2?.a.i] ?? sky.stars[model2.hub];
    const { positions, cx, cy, w, h, colors: colors2, hot, active: active2 } = paintSky(canvas, sky, lens);
    const order2 = sky.stars.slice().sort((a, b) => positions.get(b).depth - positions.get(a).depth);
    const nearby = /* @__PURE__ */ new Set();
    for (const e of sky.arcs) {
      if (e.from === active2) nearby.add(e.to);
      if (e.to === active2) nearby.add(e.from);
    }
    order2.sort(
      (a, b) => Number(b === active2) - Number(a === active2) || Number(nearby.has(b)) - Number(nearby.has(a))
    );
    const boxes = [
      { x: w - 140, y: 0, w: 140, h: 24 },
      ...order2.map((s) => {
        const p = positions.get(s);
        return { x: cx + p.x - 8, y: cy + p.y - 8, w: 16, h: 16 };
      })
    ];
    const groups = [];
    let count = 0;
    for (const s of order2) {
      const p = positions.get(s), x = cx + p.x, y = cy + p.y, n = s.node;
      const tone2 = s === active2 ? hot : colors2[s.band];
      const group = svg("g", {
        ...press(nodeName(n), n.i === selected2),
        "data-node": n.i,
        transform: "translate(" + x + " " + y + ")",
        fill: tone2
      });
      group.append(svg("title", {}, nodeName(n)), svg("circle", { r: 19, fill: "transparent" }));
      if (n.mark)
        group.append(svg("circle", { cx: 7, cy: -7, r: 4.2, fill: "var(--accent)", stroke: "var(--card)" }));
      groups.push(group);
      if (count >= (w < 480 ? 8 : 14)) continue;
      const clock = n.kind === "event" ? "T" + n.at + " \xB7 " : "";
      const side2 = x < cx ? -1 : 1;
      const choices = /* @__PURE__ */ new Set([condensed(n.name, w < 480 ? 9 : 12), condensed(n.name, 6), condensed(n.name, 4)]);
      tryLabel: for (const name of choices) {
        const title2 = clock + name;
        const width = 12 + Array.from(title2).reduce(
          (a, c) => a + (c === " " ? 3.5 : c === "\xB7" ? 5 : c.charCodeAt(0) < 128 ? 7.4 : 12.5),
          0
        );
        for (const [dx, dy] of [
          [side2, -1],
          [side2, 1],
          [-side2, -1],
          [-side2, 1],
          [0, -1],
          [0, 1]
        ]) {
          const left = x + (dx === 0 ? -width / 2 : dx < 0 ? -width - 10 : 10);
          const top = y + (dy < 0 ? -26 : 5) + (dx === 0 ? dy * 10 : 0);
          const box = { x: left, y: top, w: width, h: 22 };
          if (left < 3 || top < 3 || left + width > w - 3 || top + 22 > h - 3 || boxes.some((b) => overlaps(box, b)))
            continue;
          const label2 = svg("g", {
            transform: "translate(" + (left - x) + " " + (top - y) + ")",
            class: "skyLabel"
          });
          label2.append(
            svg("rect", { width, height: 22, fill: "var(--card)", opacity: 0.95 }),
            svg("rect", { width: 2, height: 22 }),
            svg("text", { x: 6, y: 15, "font-size": 12 }, title2)
          );
          group.append(label2);
          boxes.push(box);
          count++;
          break tryLabel;
        }
      }
    }
    scene.replaceChildren(...groups.reverse());
  }

  // go-atlas/observatory.js
  function observation(model2, width) {
    const hub = model2.nodes[model2.hub];
    const sides = [[], []];
    const seen = /* @__PURE__ */ new Set([hub.i]);
    function add(i, caption, side2) {
      if (seen.has(i)) return;
      seen.add(i);
      sides[side2].push({ n: model2.nodes[i], caption });
    }
    for (const row of hub.nearby || []) add(...row);
    for (const edge of model2.edges) {
      if (edge.a !== hub && edge.b !== hub) continue;
      const outgoing = edge.a === hub;
      const other = outgoing ? edge.b : edge.a;
      const item = edge.current[0];
      const common = {
        cause: outgoing ? "\u76F4\u63A5\u5F71\u54CD" : "\u524D\u56E0",
        observation: outgoing ? "\u77E5\u60C5\u884C\u52A8" : "\u6D88\u606F\u6765\u6E90",
        acted: outgoing ? "\u53C2\u4E0E\u884C\u52A8" : "\u884C\u52A8\u8005",
        informs: outgoing ? "\u5DF2\u6536\u4FE1" : "\u6D88\u606F\u6765\u6E90",
        thread: outgoing ? "\u6240\u5C5E\u7EBF" : "\u76F8\u5173\u4E8B\u4EF6"
      };
      add(other.i, Object.hasOwn(common, item.layer) ? common[item.layer] : item.label, Number(outgoing));
    }
    const portrait = width < 610;
    const count = Math.min(4, Math.max(sides[0].length, sides[1].length));
    const w = portrait ? 354 : 706;
    const h = portrait ? count > 2 ? 404 : 328 : 324;
    const cards = [];
    const nodes = /* @__PURE__ */ new Map();
    function place(n, caption, x, y, w2, h2) {
      const item = { n, caption, x, y, w: w2, h: h2 };
      nodes.set(n.ref, { x: x - w2 / 2, y: y - h2 / 2, w: w2, h: h2 });
      cards.push(item);
    }
    place(
      hub,
      hub.kind === "event" ? "T" + hub.at + " / " + (hub.track || hub.type) : hub.type,
      w / 2,
      h / 2,
      portrait ? 180 : 202,
      70
    );
    for (const [side2, list] of sides.entries()) {
      const shown = list.slice(0, 4);
      for (let i = 0; i < shown.length; i++) {
        const { n, caption } = shown[i];
        const half = i < 2 && shown.length > 1 || i >= 2 && shown.length === 4;
        const x = portrait ? half ? i % 2 ? w - 88 : 88 : w / 2 : side2 ? w - 112 : 112;
        const offset = 40 + Math.floor(i / 2) * 64;
        const y = portrait ? side2 ? h - offset : offset : h / 2 + (i - (shown.length - 1) / 2) * 74;
        place(n, caption + " \xB7 " + (n.kind === "event" ? "T" + n.at : n.type), x, y, portrait ? 158 : 198, 54);
        if (portrait && i < 2 && shown.length > 2) cards.at(-1).bypass = shown.length;
      }
    }
    return { view: "dial", cards, portrait, field: { w, h, nodes }, total: seen.size - 1 };
  }
  var tone = (n) => n.kind === "character" ? "var(--mark)" : n.kind === "location" ? "var(--gold)" : "var(--accent)";
  var translate = (x, y) => "translate(" + x + " " + y + ")";
  function renderObservation(scene, layout, selected2) {
    const { cards, portrait } = layout;
    const center = cards[0];
    const paths = svg("g", { "pointer-events": "none" });
    const targets = svg("g");
    for (const card of cards) {
      const { n, x, y, w, h, caption } = card;
      const primary = card === center;
      const line = primary ? "var(--accent)" : tone(n);
      if (!primary) {
        const mid2 = portrait ? (y + center.y) / 2 : (x + center.x) / 2;
        let d = "M" + center.x + " " + center.y + "C" + (portrait ? center.x + " " + mid2 + " " + x + " " + mid2 : mid2 + " " + center.y + " " + mid2 + " " + y) + " " + x + " " + y;
        if (card.bypass) {
          const dir = Math.sign(center.y - y);
          const rail = card.bypass === 3 ? x + Math.sign(x - center.x) * 14 : center.x + Math.sign(x - center.x) * 4;
          const turn = y + dir * 32;
          d = "M" + center.x + " " + center.y + " Q" + rail + " " + center.y + " " + rail + " " + (y + dir * 95) + " V" + turn + " H" + x + " V" + y;
        }
        paths.append(
          svg("path", {
            d,
            fill: "none",
            stroke: line,
            "stroke-width": 1.5,
            "stroke-dasharray": n.kind === "character" ? "6 4" : n.kind === "location" ? "2 4" : null
          })
        );
      }
      const group = svg("g", {
        ...press(nodeName(n), selected2 === n.i),
        "data-node": n.i,
        "data-part": primary ? "hub" : "satellite",
        transform: translate(x, y)
      });
      group.append(
        svg("title", {}, caption + " \xB7 " + n.name),
        svg("rect", {
          class: "badge",
          x: -w / 2,
          y: -h / 2,
          width: w,
          height: h,
          fill: "var(--card)",
          stroke: primary || n.mark ? "var(--accent)" : "var(--edge)",
          "stroke-width": n.mark ? 2 : 1
        })
      );
      if (!primary) group.append(svg("rect", { x: -w / 2, y: -h / 2, width: 3, height: h, fill: line }));
      const left = primary ? 0 : 11 - w / 2;
      const anchor = primary ? "middle" : "start";
      group.append(
        svg(
          "text",
          {
            x: left,
            y: primary ? -9 : -5,
            fill: line,
            "font-size": 12,
            "text-anchor": anchor,
            "font-family": "var(--mono)"
          },
          short(caption, primary ? 13 : 11)
        ),
        svg(
          "text",
          {
            x: left,
            y: 16,
            fill: "var(--ink)",
            "font-size": primary ? 16 : 14,
            "font-weight": primary ? 700 : 620,
            "text-anchor": anchor
          },
          short(n.name, Math.floor((w - 20) / (primary ? 16 : 14)))
        )
      );
      if (n.mark) {
        group.append(
          svg("rect", { x: w / 2 - 40, y: -h / 2 - 9, width: 44, height: 18, fill: "var(--accent)" }),
          svg(
            "text",
            {
              x: w / 2 - 18,
              y: -h / 2 + 4,
              "text-anchor": "middle",
              fill: "var(--active-ink)",
              "font-size": 11
            },
            short(n.mark, 3)
          )
        );
      }
      targets.append(group);
    }
    scene.replaceChildren(paths, targets);
  }

  // src/client/lineGeometry.js
  function geometry(lines, width, active2, columnStep = 172) {
    const nodes = [], index = /* @__PURE__ */ new Map(), tracks2 = [], pairs = /* @__PURE__ */ new Map(), joints = [];
    let low = 0, high = 0, depth2 = 0;
    lines.forEach((line, i) => {
      let parents2 = (line.origin?.parents ?? []).map((k) => index.get(k)).filter(Boolean);
      const lane = !i ? 0 : parents2.length > 1 ? ++high : parents2[0]?.lane < 0 ? --low : parents2[0]?.lane > 0 ? ++high : high >= -low ? --low : ++high;
      const start = line.versions.findIndex((v) => v.events || v.cut);
      const setup = line.versions.slice(0, start < 0 ? line.versions.length : start);
      const representative = setup.find((v) => v.request === active2) ?? setup.at(-1);
      const visible = representative ? [representative, ...line.versions.slice(setup.length)] : line.versions;
      visible.forEach((v, j) => {
        const col = parents2.length ? Math.max(...parents2.map((n) => n.col)) + 1 : 0;
        const node = {
          ...v,
          line,
          lane,
          col,
          i,
          last: j === visible.length - 1,
          setup: v === representative ? setup.length : 0
        };
        depth2 = Math.max(depth2, col);
        nodes.push(node);
        index.set(v.request, node);
        if (node.setup) for (const entry2 of setup) index.set(entry2.request, node);
        for (const parent of parents2) tracks2.push({ parent, node });
        if (!j && line.origin?.kind === "parallel") {
          const key2 = line.origin.event;
          if (pairs.has(key2)) joints.push([pairs.get(key2), node]);
          else pairs.set(key2, node);
        }
        parents2 = [node];
      });
    });
    const w = Math.max(540, width, 230 + depth2 * columnStep);
    const h = Math.max(lines.length === 1 ? 124 : 292, lines.length * 80 + 48);
    for (const n of nodes) {
      n.x = depth2 ? 116 + (w - 255) * n.col / depth2 : w * 0.59;
      n.y = (n.lane - low + 0.5) * (h - 40) / lines.length + 20;
    }
    return { w, h, nodes, tracks: tracks2, joints };
  }
  function streamPath(from, to, i) {
    const dx = to.x - from.x;
    return "M" + from.x + " " + from.y + " C" + (from.x + dx * 0.53) + " " + (from.y + i * 5) + " " + (to.x - dx * 0.53) + " " + (to.y - i * 5) + " " + to.x + " " + to.y;
  }
  function traceTo(tracks2, request) {
    const trace = /* @__PURE__ */ new Set([request]);
    for (let i = tracks2.length - 1; i >= 0; i--)
      if (trace.has(tracks2[i].node.request)) trace.add(tracks2[i].parent.request);
    return trace;
  }

  // go-atlas/lineage.js
  var amber = "var(--accent)";
  var ice = "var(--mark)";
  var joint = "var(--org)";
  var versionName = (n) => n.name + " v" + n.revision + " \xB7 T" + n.at;
  var signals = [
    ["events", "\u4E8B\u4EF6", "\u25CF", "var(--mark)"],
    ["receipts", "\u6536\u4FE1", "\u25A3", "var(--org)"],
    ["anchors", "\u951A\u70B9", "\u25C6", "var(--accent)"]
  ];
  var rendered = /* @__PURE__ */ new WeakMap();
  function renderRuler(el3, ruler, node, send2) {
    if (!node || !ruler) {
      el3.hidden = true;
      el3.replaceChildren();
      return;
    }
    const index = node.i;
    const { ticks, offset, total } = ruler;
    const same = index === ruler.index;
    el3.hidden = same && !total;
    const view = JSON.stringify([index, node.ref, same, offset, total, ticks]);
    if (rendered.get(el3) === view && el3.firstChild) return;
    rendered.set(el3, view);
    el3.replaceChildren();
    el3.scrollLeft = 0;
    el3.setAttribute("aria-label", versionName(node) + " \u7684\u6545\u4E8B\u65F6\u5E8F");
    const add = (title2, op, extra = {}) => {
      const button3 = document.createElement("button");
      button3.setAttribute("aria-label", title2);
      button3.title = title2;
      button3.onclick = () => send2(op, { index, ...extra });
      el3.append(button3);
      return button3;
    };
    if (!same) {
      add("\u67E5\u770B\u672C\u7248\u65F6\u5E8F", "trace").textContent = "\u67E5\u770B" + short(node.name, 8) + " v" + node.revision + " \u7684\u65F6\u5E8F";
      return;
    }
    if (offset > 0) add("\u66F4\u65E9\u7684\u65F6\u523B", "earlierTicks").textContent = "\u2039";
    ticks.forEach((tick, moment) => {
      const labels2 = signals.filter(([key2]) => tick[key2]);
      const title2 = "T" + tick.at + " \xB7 " + labels2.map(([key2, name]) => name + " " + tick[key2]).join(" \xB7 ") + " \xB7 \u67E5\u770B\u5173\u7CFB\u5FEB\u7167";
      const point3 = add(title2, "snapshot", { moment });
      point3.className = "dwMoment";
      const time = document.createElement("span");
      time.textContent = "T" + tick.at;
      point3.append(time);
      const row = document.createElement("div");
      for (const [key2, , symbol, tone2] of labels2) {
        const mark = document.createElement("span");
        mark.style.color = tone2;
        mark.textContent = symbol + (tick[key2] > 1 ? tick[key2] : "");
        row.append(mark);
      }
      point3.append(row);
    });
    if (offset + ticks.length < total) add("\u66F4\u665A\u7684\u65F6\u523B", "laterTicks").textContent = "\u203A";
  }
  function lineage(model2, width, selected2) {
    const lines = [];
    let previous;
    for (const n of model2.nodes) {
      if (!previous || previous.line !== n.line || previous.revision + 1 !== n.revision) {
        lines.push({
          name: n.name,
          origin: {
            parents: n.parents,
            kind: n.revision === 1 ? n.origin : void 0,
            event: n.joint ?? n.ref
          },
          versions: []
        });
      }
      lines.at(-1).versions.push({ ...n, request: n.i, time: n.at });
      previous = n;
    }
    const active2 = selected2 >= 0 ? selected2 : model2.hub;
    const compact = width < 600 && model2.nodes.every(
      (n) => (n.events || n.cut) && Array.from(n.name).length <= 5 && String(n.revision).length + String(n.at).length <= 6
    );
    const map2 = geometry(lines, width, active2, compact ? 124 : void 0);
    const hitWidth = compact ? 112 : 145;
    const trace = traceTo(map2.tracks, active2);
    const nodes = /* @__PURE__ */ new Map();
    for (const n of map2.nodes) {
      nodes.set(n.ref, { x: n.x - (n.setup ? 70 : 21), y: n.y - 30, w: hitWidth, h: 60 });
    }
    const left = Math.min(...map2.nodes.map((n) => n.x - (n.setup ? 72 : 30)));
    const right = Math.max(
      ...map2.nodes.map((n) => n.x + (n.setup ? 72 : Array.from(n.name).length > 6 ? 130 : 99))
    );
    const top = Math.min(...map2.nodes.map((n) => n.y - 34));
    const bottom = Math.max(...map2.nodes.map((n) => n.y + 34));
    const bounds = {
      w: right - left,
      h: bottom - top,
      x: (map2.w - right - left) / 2,
      y: (map2.h - bottom - top) / 2
    };
    return { ...map2, view: "lines", active: active2, trace, bounds, hitWidth, field: { w: map2.w, h: map2.h, nodes } };
  }
  function stream(from, to, tone2, lit = false) {
    const g = svg("g", { stroke: tone2, fill: "none", "stroke-linecap": "round" });
    const path = (i, thickness, attrs = {}) => g.append(svg("path", { d: streamPath(from, to, i), "stroke-width": thickness, ...attrs }));
    if (lit) path(0, 6, { class: "dwLightTrail", "stroke-dasharray": "1 80", stroke: "var(--flare)" });
    path(0, 11, { opacity: 0.065 });
    for (const i of [-4, -2, 2, 4]) path(i, 0.7, { opacity: 0.36 });
    path(0, 2.4, { "data-rail": lit ? tone2 : void 0 });
    path(0, 1.3, { class: "dwMoving", stroke: "var(--ink)", "stroke-dasharray": "11 145" });
    return g;
  }
  function point(n, tone2, selected2, hitWidth) {
    const g = svg("g", {
      class: "dwPoint",
      transform: "translate(" + n.x + " " + n.y + ")",
      "data-node": n.request,
      ...press(versionName(n) + (n.setup ? " \xB7 \u521D\u59CB\u8BBE\u5B9A" : ""), selected2)
    });
    const text = (x, y, size, fill, label2, attrs = {}) => g.append(svg("text", { x, y, "font-size": size, fill, ...attrs }, label2));
    if (n.setup) {
      g.append(
        svg("rect", {
          x: -69,
          y: -30,
          width: 138,
          height: 60,
          rx: 6,
          fill: "var(--card)",
          stroke: selected2 ? amber : "var(--rule)"
        })
      );
      text(0, -6, 14, tone2, short(n.name, 5) + " \xB7 \u8BBE\u5B9A", { "text-anchor": "middle" });
      text(0, 15, 12, "var(--mute)", n.setup + " \u7248 \xB7 " + n.entities + " \u9879", { "text-anchor": "middle" });
      return g;
    }
    g.append(svg("rect", { x: -21, y: -32, width: hitWidth, height: 64, fill: "transparent" }));
    if (selected2)
      g.append(
        svg("circle", { r: 27, fill: tone2, opacity: 0.11 }),
        svg("circle", { class: "dwOrbit", r: 22, fill: "none", stroke: tone2, "stroke-dasharray": "20 5 3 7" })
      );
    g.append(
      svg("circle", {
        class: "dwPointRing",
        r: selected2 ? 12 : 8,
        stroke: tone2,
        "stroke-width": 1.5,
        fill: "var(--card)"
      }),
      n.origin === "meeting" && n.revision === 1 ? svg("path", { d: "M0 -6 L6 0 0 6 -6 0 Z", fill: tone2 }) : svg("circle", { r: selected2 ? 6 : 3, fill: tone2 })
    );
    text(18, -13, 14, selected2 ? tone2 : "var(--ink)", short(n.name, 8), { "font-weight": 650 });
    text(18, 21, 12, "var(--mute)", "v" + n.revision + " \xB7 T" + n.at);
    return g;
  }
  function renderLineage(scene, layout) {
    const { nodes, tracks: tracks2, joints, w, active: active2, trace } = layout;
    const tint = (n) => trace.has(n.request) ? amber : n.origin === "meeting" ? joint : ice;
    const rails = svg("g", { "pointer-events": "none" });
    scene.replaceChildren(rails);
    let ticks = "";
    for (let x = 0; x < w; x += 12) ticks += "M" + x + " 0v" + (x % 60 ? 3 : 8);
    rails.append(svg("path", { d: ticks, stroke: "var(--rule)", opacity: 0.4 }));
    for (const n of nodes) {
      if (n.last)
        rails.append(
          svg("path", {
            d: "M0 " + n.y + "H" + w,
            stroke: "var(--rule)",
            opacity: 0.16,
            "stroke-dasharray": "2 5"
          })
        );
      if (!n.col) {
        if (n.omitted)
          rails.append(svg("path", { d: "M0 " + n.y + "H" + n.x, stroke: tint(n), "stroke-dasharray": "4 5" }));
        else rails.append(stream({ x: -8, y: n.y }, n, tint(n)));
      }
    }
    for (const { parent, node } of tracks2)
      rails.append(stream(parent, node, tint(node), trace.has(node.request)));
    for (const [a, b] of joints)
      rails.append(
        svg("path", {
          d: "M" + a.x + " " + a.y + "l-36 0V" + b.y + "H" + b.x,
          fill: "none",
          stroke: joint,
          "stroke-dasharray": "4 5",
          "data-joint": ""
        })
      );
    for (const n of nodes) {
      if (n.last)
        rails.append(
          stream(n, { x: n.x + 98, y: n.y }, tint(n)),
          svg("path", { d: "M" + (n.x + 98) + " " + n.y + "l-5 -5m5 5l-5 5", fill: "none", stroke: tint(n) })
        );
      scene.append(point(n, tint(n), n.request === active2, layout.hitWidth));
    }
  }

  // go-atlas/overview.js
  var el = (tag, cls = "", text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  var entry = (item) => {
    const b = el("button", "", item.name);
    b.dataset.node = item.i;
    b.title = item.name;
    b.setAttribute("aria-label", "\u67E5\u770B" + item.name + "\u7684\u8054\u7CFB");
    return b;
  };
  var ref = (item) => {
    const span2 = el("span", "dwNetRef");
    span2.dataset.kind = item.kind;
    span2.append(entry(item));
    return span2;
  };
  var relation = (link, cls, caption) => {
    const b = el("button", cls, caption);
    b.dataset.wire = link.edge.i;
    b.dataset.member = !!link.affiliation;
    b.dataset.hot = !!link.edge.mark;
    b.title = wireName(link.edge);
    b.setAttribute("aria-label", b.title);
    return b;
  };
  function matrix(rows2, factions) {
    const table2 = el("table", "dwNetMatrix");
    table2.setAttribute("aria-label", "\u4EBA\u7269\u4E0E\u52BF\u529B\u4EA4\u53C9\u8868");
    const head = table2.createTHead().insertRow();
    const key2 = el("th", "", "\u4EBA\u7269 \uFF0F \u52BF\u529B");
    key2.scope = "col";
    head.append(key2);
    for (const faction of factions) {
      const th = el("th");
      th.scope = "col";
      th.append(entry(faction));
      head.append(th);
    }
    const body2 = table2.createTBody();
    for (const item of rows2) {
      const row = body2.insertRow();
      const th = el("th");
      th.scope = "row";
      th.append(ref(item), el("small", "", item.groups.size));
      row.append(th);
      for (const faction of factions) {
        const cell = row.insertCell();
        const link = item.groups.get(faction.ref);
        if (!link) continue;
        const b = relation(link, "", link.affiliation ? "\u25C6" : "\u25CF");
        b.append(el("span", "", link.row.label));
        cell.append(b);
      }
    }
    return table2;
  }
  function branches(rows2, scope) {
    const group = el("div", "dwNetBranches");
    for (const item of rows2) {
      const branch = el("div", "dwNetBranch");
      branch.dataset.kind = item.kind;
      const ties = scope === "shared" ? [...item.groups.values()] : scope === "multiple" ? [...item.groups.values()].filter((l) => l.affiliation) : item.links;
      const header = el("div", "dwBranchTop");
      header.append(ref(item), el("small", "", item.type + " \xB7 " + ties.length));
      branch.append(header);
      if (!ties.length) branch.append(el("small", "", "\u672C\u9875\u5C1A\u65E0\u8FDE\u7EBF"));
      for (const link of ties) {
        const { other, edge, row, affiliation } = link;
        const pair = el("div", "dwBranchLink");
        pair.dataset.hint = edge.hint;
        pair.append(ref(other));
        if (other.kind === "character" && other.groups.size > 1)
          pair.append(el("small", "", "\xD7" + other.groups.size));
        const prefix = affiliation ? row.to === item.ref ? "\u4E0B\u5C5E" : "\u96B6\u5C5E" : row.from === item.ref ? "\u2192" : "\u2190";
        pair.append(relation(link, "dwBranchLabel", edge.hint ? "\u63D0\u53CA" : prefix + " " + row.label));
        branch.append(pair);
      }
      group.append(branch);
    }
    return group;
  }
  function makeOverview($3, visit2) {
    const port = $3("directory"), scope = $3("scope"), labels2 = $3("labels");
    let index, isMatrix, selected2 = -1, picked2;
    function select(node, edge) {
      selected2 = node;
      picked2 = edge;
      for (const b of port.querySelectorAll("button[data-node]"))
        b.setAttribute("aria-pressed", String(Number(b.dataset.node) === node));
      for (const b of port.querySelectorAll("button[data-wire]"))
        b.setAttribute("aria-pressed", String(Number(b.dataset.wire) === edge?.i));
    }
    function render2(reset) {
      const id = scope.value;
      const rows2 = id === "shared" || id === "multiple" ? index[id] : index.list.filter((item) => !id || item.kind === id);
      port.replaceChildren(
        isMatrix ? matrix(id === "character" ? index.people : rows2, index.factions) : branches(rows2, id)
      );
      if (reset) port.scrollTo(0, 0);
      select(selected2, picked2);
    }
    scope.onchange = () => {
      visit2(null);
      render2(true);
    };
    function captions(show3) {
      labels2.setAttribute("aria-pressed", String(show3));
      port.dataset.labels = String(show3);
    }
    labels2.onclick = () => captions(port.dataset.labels !== "true");
    port.onclick = (e) => {
      const b = e.target.closest("button");
      if (b)
        visit2(b.hasAttribute("data-node") ? { node: Number(b.dataset.node) } : { wire: Number(b.dataset.wire) });
    };
    return {
      select,
      show(model2, display2, preserve) {
        isMatrix = display2 === "matrix";
        const visible = (isMatrix || display2 === "overview") && model2.nodes.length > 0;
        port.hidden = scope.hidden = !visible;
        labels2.hidden = !visible || !isMatrix;
        for (const id of ["plus", "minus", "fit"]) $3(id).hidden = visible;
        if (!visible) {
          index = null;
          port.replaceChildren();
          return false;
        }
        index = overviewIndex(model2.nodes, model2.edges);
        const options = /* @__PURE__ */ new Map();
        if (isMatrix) options.set("character", "\u5168\u90E8\u4EBA\u7269");
        else {
          options.set("", "\u6240\u6709\u5B9E\u4F53");
          for (const item of index.list) options.set(item.kind, item.type);
        }
        if (index.shared.length) options.set("shared", "\u8DE8\u52BF\u529B\u4EBA\u7269");
        if (index.multiple.length) options.set("multiple", "\u591A\u91CD\u5F52\u5C5E");
        const current = preserve && options.has(scope.value) ? scope.value : isMatrix ? "character" : index.factions.length ? "faction" : "";
        scope.replaceChildren(
          ...Array.from(options, ([id, title2]) => new Option(title2, id, false, current === id))
        );
        if (!preserve) captions(index.factions.length <= 4);
        render2(!preserve);
        return true;
      }
    };
  }

  // go-atlas/stage.js
  var point2 = (e) => ({ x: e.clientX, y: e.clientY });
  var distance2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  var target = (e) => {
    const el3 = e.target.closest("[data-node],[data-wire]");
    if (!el3) return null;
    return el3.hasAttribute("data-wire") ? { wire: Number(el3.dataset.wire) } : { node: Number(el3.dataset.node) };
  };
  function makeStage($3, visit2) {
    const chart = $3("chart");
    const table2 = makeOverview($3, visit2);
    const canvas = $3("stars");
    const scene = svg("g");
    chart.append(scene);
    const pointers = /* @__PURE__ */ new Map();
    let model2, layout, display2 = "auto", depth2 = false, quiet2 = false;
    let selected2 = -1, picked2, accent2, fit2 = 1, scale = 1, yaw = 0, pitch = 0.44, x = 0, y = 0;
    let tabular = false, auto = true, fitAll = false, actualSize = false, pending2, dirty = false, reveal = false, width = 0, height = 0;
    let origin, last, hit, dragged = false;
    const sync = vertical($3("pan"), (direction) => {
      if (tabular) return scroll(direction);
      move2(0, -direction * (depth2 ? 28 : Math.max(65, height * 0.62)));
    });
    const scroll = scrollSteps($3("directory"), sync, "\u8868\u683C", () => tabular);
    const focusTarget = (node) => {
      const item = node.closest?.("[data-node],[data-wire]");
      if (item) return target({ target: item });
    };
    const restore = (prev) => {
      if (prev)
        scene.querySelector(
          prev.wire != null ? '[role=button][data-wire="' + prev.wire + '"]' : '[data-node="' + prev.node + '"]'
        )?.focus({ preventScroll: true });
    };
    function build(same = false) {
      if (!model2?.nodes.length || tabular) return;
      if (display2 === "dial" || display2 === "lines") {
        layout = model2.lines ? lineage(model2, width, selected2) : observation(model2, width);
        dirty = true;
        return;
      }
      const anchors = same && layout?.view === "graph" && !layout.field.frames ? new Map(
        [...layout.field.nodes].map(([key2, p]) => [
          key2,
          { x: p.x / layout.field.w, y: p.y / layout.field.h }
        ])
      ) : void 0;
      layout = layoutMap(model2, width, display2, anchors);
      dirty = true;
    }
    function resize() {
      const w = chart.clientWidth, h = chart.clientHeight;
      const changed = width !== w;
      width = w;
      height = h;
      if (changed && !depth2) build();
      if (auto) reset(fitAll, actualSize);
      reveal = true;
      schedule();
    }
    function reset(entire = false, actual = false) {
      auto = true;
      fitAll = entire;
      actualSize = actual;
      x = y = yaw = 0;
      pitch = height > width * 0.94 ? 0.83 : 0.44;
      const b = !depth2 && layout?.bounds;
      const field = b || layout?.field;
      fit2 = !depth2 && field ? Math.min((width - 8) / field.w, (height - 8) / field.h, b ? 1 : 1.65) : 1;
      scale = depth2 || actual ? 1 : entire ? fit2 : Math.max(b ? 0.8 : display2 === "dial" ? 0.75 : 0.9, fit2);
      if (b) {
        x = b.x * scale;
        y = b.y * scale;
      } else if (!depth2 && !entire && layout?.framed && field.h * scale > height) {
        y = (field.h * scale - height) / 2;
      }
      reveal = !entire;
      schedule();
    }
    function schedule() {
      if (!quiet2 && !pending2) pending2 = requestAnimationFrame(draw2);
    }
    function draw2() {
      pending2 = 0;
      if (!model2?.nodes.length || !height || !width || quiet2 || tabular) return;
      const before = focusTarget(document.activeElement);
      if (depth2) {
        const lens = { yaw, pitch, scale, x, y };
        paintConstellation(canvas, scene, model2, lens, selected2, picked2);
        sync(pitch < 1.52, pitch > -1.52, "", true);
        $3("bearing").textContent = "AZ " + Math.round((360 + yaw * 180 / Math.PI % 360) % 360) + "\xB0 / EL " + Math.round(pitch * 180 / Math.PI) + "\xB0";
        restore(before);
      } else {
        const { field } = layout;
        if (dirty) {
          if (model2.lines) renderLineage(scene, layout);
          else if (display2 === "dial") renderObservation(scene, layout, selected2);
          else renderMap(scene, model2, layout, selected2, picked2, accent2);
          dirty = false;
          restore(before);
        }
        const boundX = Math.max(0, (field.w * scale - width) / 2 + 12);
        const boundY = Math.max(0, (field.h * scale - height) / 2 + 12);
        const index = model2.lines ? layout.active : display2 === "dial" ? model2.hub : Math.max(0, selected2);
        const n = field.nodes.get(model2.nodes[index]?.ref);
        if (n && reveal && (selected2 >= 0 || auto && (model2.query || model2.lines))) {
          const cx = (n.x + (n.w || 0) / 2 - field.w / 2) * scale;
          const cy = (n.y + (n.h || 0) / 2 - field.h / 2) * scale;
          const dx = Math.max(0, width / 2 - (n.w || 96) * scale / 2 - 8);
          const dy = Math.max(0, height / 2 - 26 * scale);
          if (model2.lines) {
            if (layout.bounds.w * scale > width) x = -cx;
            if (layout.bounds.h * scale > height) y = -cy;
          } else {
            x = clamp3(cx + x, -dx, dx) - cx;
            y = clamp3(cy + y, -dy, dy) - cy;
          }
        }
        x = clamp3(x, -boundX, boundX);
        y = clamp3(y, -boundY, boundY);
        const tall = (layout.bounds || field).h * scale > height + 1;
        sync(tall && y + 12 < boundY, tall && y - 12 > -boundY);
        if (display2 === "dial") {
          const dial = $3("dial");
          dial.style.width = (layout.portrait ? 183 : 247) * scale + "px";
          dial.style.left = width / 2 + x + "px";
          dial.style.top = height / 2 + y + "px";
        }
        scene.setAttribute(
          "transform",
          "translate(" + (width / 2 + x) + " " + (height / 2 + y) + ") scale(" + scale + ") translate(" + -field.w / 2 + " " + -field.h / 2 + ")"
        );
      }
      reveal = false;
      $3("fit").textContent = auto ? "\u9002\u914D" : Math.round(scale * 100) + "%";
      $3("minus").disabled = scale <= minScale();
      $3("plus").disabled = scale >= maxScale();
    }
    const minScale = () => depth2 ? 0.4 : Math.min(fit2, 0.7);
    const maxScale = () => depth2 ? 8 : 3.4;
    function zoom(factor, from, to = from) {
      const next = clamp3(scale * factor, minScale(), maxScale());
      {
        const box = chart.getBoundingClientRect();
        const mx = (from?.x ?? box.left + width / 2) - box.left - width / 2;
        const cy = height * (depth2 ? 0.48 : 0.5);
        const my = (from?.y ?? box.top + cy) - box.top - cy;
        x = mx + (x - mx) * next / scale + (to ? to.x - from.x : 0);
        y = my + (y - my) * next / scale + (to ? to.y - from.y : 0);
      }
      auto = false;
      scale = next;
      schedule();
    }
    function move2(dx, dy) {
      auto = false;
      if (depth2) {
        yaw += dx * 0.012;
        pitch = clamp3(pitch + dy * 0.012, -1.52, 1.52);
      } else {
        x += dx;
        y += dy;
      }
      schedule();
    }
    chart.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      chart.setPointerCapture(e.pointerId);
      const p = point2(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) {
        origin = last = p;
        dragged = false;
        hit = target(e);
      } else dragged = true;
    });
    chart.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const p = point2(e), prior = [...pointers.values()];
      pointers.set(e.pointerId, p);
      if (pointers.size === 2) {
        const next = [...pointers.values()];
        zoom(distance2(...next) / Math.max(1, distance2(...prior)), middle(...prior), middle(...next));
      } else if (pointers.size === 1) {
        if (distance2(origin, p) > 6) dragged = true;
        if (!dragged) return;
        if (depth2 && e.shiftKey) {
          x += p.x - last.x;
          y += p.y - last.y;
          auto = false;
          schedule();
        } else move2(p.x - last.x, p.y - last.y);
      }
      last = p;
    });
    const release = (e) => {
      if (!pointers.delete(e.pointerId)) return;
      if (e.type !== "pointerup" || distance2(origin, point2(e)) > 8) dragged = true;
      if (pointers.size === 1) last = pointers.values().next().value;
      if (!pointers.size && !dragged && e.type === "pointerup") {
        recent = { hit, time: e.timeStamp, ...point2(e) };
        visit2(hit);
      }
    };
    let recent;
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      chart.addEventListener(type, release);
    chart.addEventListener("click", (e) => {
      const item = target(e);
      if (e.detail !== 0 || !item || repeatsTap(recent, item, e)) return;
      visit2(item);
    });
    chart.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") visit2(target(e));
      else if (e.key === "Escape") visit2(null);
      else if (e.key === "0") reset();
      else if (e.key === "+" || e.key === "=") zoom(1.25);
      else if (e.key === "-") zoom(0.8);
      else if (e.key === "ArrowRight") move2(-35, 0);
      else if (e.key === "ArrowLeft") move2(35, 0);
      else if (e.key === "ArrowDown") move2(0, -35);
      else if (e.key === "ArrowUp") move2(0, 35);
      else return;
      e.preventDefault();
    });
    chart.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        zoom(Math.exp(-e.deltaY * 2e-3), point2(e));
      },
      { passive: false }
    );
    $3("plus").onclick = () => zoom(1.25);
    $3("minus").onclick = () => zoom(0.8);
    $3("fit").onclick = () => reset(true);
    new ResizeObserver(resize).observe(chart);
    return {
      show(next, style, sky, preserve) {
        pointers.clear();
        const continuing = preserve && depth2 === sky && display2 === style;
        depth2 = sky;
        display2 = style;
        model2 = next;
        tabular = table2.show(model2, depth2 ? "sky" : display2, continuing);
        chart.toggleAttribute("hidden", tabular);
        width = chart.clientWidth;
        height = chart.clientHeight;
        canvas.hidden = $3("bearing").hidden = !sky || !model2.nodes.length;
        $3("dial").hidden = sky || display2 !== "dial" || !model2.nodes.length;
        if (tabular || !model2.nodes.length) {
          sync(false, false);
          scene.replaceChildren();
          layout = null;
        } else if (depth2) {
          scene.removeAttribute("transform");
        } else build(continuing);
        $3("stage").dataset.view = depth2 ? "sky" : tabular ? display2 : layout?.view || "graph";
        if (tabular) return;
        if (!continuing || auto) reset(continuing && fitAll, continuing && actualSize);
        schedule();
      },
      select(node, edge, kind) {
        selected2 = node;
        picked2 = edge;
        accent2 = kind;
        if (tabular) return table2.select(selected2, picked2);
        if (model2.lines && layout?.active !== (selected2 >= 0 ? selected2 : model2.hub)) build();
        dirty = reveal = true;
        schedule();
      },
      // "定位" restores the original size, even if showing the vertical
      // controls resizes the stage above the phone's detail sheet.
      locate: () => reset(false, true),
      fit: () => reset(true),
      quiet(value) {
        quiet2 = value;
        if (quiet2) pointers.clear();
        else schedule();
      },
      refresh: schedule
    };
  }

  // go-atlas/atlas.js
  var $ = (id) => document.getElementById(id);
  var host = window.dshCanvas;
  var embedded = document.getElementById("deskMap");
  var sources = {
    canon: "\u6B63\u53F2",
    draft: "\u5728\u5199\u8349\u7A3F",
    pending: "\u6700\u65B0\u5F85\u5BA1\u7A3F",
    picked: "\u6240\u9009\u7A3F\u4EF6",
    follow: "\u8DDF\u968F\u521B\u4F5C"
  };
  var layouts = Object.fromEntries(networkViews);
  function subsetTitle(id) {
    if (id.startsWith("kind:")) return kinds[id.slice(5)][0];
    return {
      all: "\u5168\u90E8\u5173\u7CFB",
      linked: "\u4EC5\u6B63\u5F0F\u8FDE\u7EBF",
      people: "\u4EBA\u7269\u95F4",
      groups: "\u52BF\u529B\u95F4",
      members: "\u4EBA\u7269\u4E0E\u52BF\u529B",
      settings: "\u7269\u54C1\u3001\u5730\u70B9\u3001\u6545\u4E8B\u7EBF\u4E0E\u4E16\u754C\u89C2",
      hints: "\u5F85\u6838\u5B9E\u63D0\u53CA"
    }[id];
  }
  var table = () => !depth && (display === "overview" || display === "matrix");
  var onDial = () => model.events && !depth && display !== "graph";
  if (!embedded) preserveTop();
  verticalList($("menu"), $("menuScroll"), "\u83DC\u5355");
  verticalList($("detail"), $("detailScroll"), "\u8BE6\u60C5");
  var stage = makeStage($, visit);
  var data = { nodes: [], edges: [] };
  var model = networkModel(data);
  var selected = -1;
  var picked;
  var accent = "";
  var display = "auto";
  var depth = false;
  var errorTimer;
  var playing = false;
  var pending = false;
  var lastOp;
  var system = matchMedia("(prefers-color-scheme: dark)");
  var root = document.documentElement;
  function appearance(dark) {
    root.dataset.mode = dark ? "night" : "paper";
    $("theme").setAttribute("aria-label", dark ? "\u5207\u6362\u81F3\u6D45\u8272\u6863\u6848" : "\u5207\u6362\u81F3\u6DF1\u8272\u89C2\u6D4B");
    stage.refresh();
  }
  function useHostTheme() {
    appearance(root.dataset.dshTheme ? root.dataset.dshTheme === "dark" : system.matches);
  }
  useHostTheme();
  new MutationObserver(useHostTheme).observe(root, { attributes: true, attributeFilter: ["data-dsh-theme"] });
  system.addEventListener("change", useHostTheme);
  $("theme").onclick = () => appearance(root.dataset.mode !== "night");
  function inform(message2) {
    $("error").textContent = message2;
    $("error").hidden = false;
    clearTimeout(errorTimer);
    errorTimer = setTimeout(() => $("error").hidden = true, 2500);
  }
  function play(yes) {
    playing = yes;
    $("play").textContent = yes ? "\u6682\u505C" : "\u56DE\u653E";
    $("play").setAttribute("aria-pressed", String(yes));
  }
  function pause() {
    if (playing) send("pause");
  }
  async function send(op, extra = {}) {
    if (!host || !data.ticket || pending) return;
    play(false);
    pending = true;
    lastOp = op;
    try {
      await host.invoke("explore", { op, ticket: data.ticket, ...extra });
    } catch (error) {
      play(false);
      if (error?.message === "gesture-required") {
        if (op === "time") return stageTime(extra.at);
        if (op === "search") {
          $("searchbar").hidden = false;
          $("searchToggle").setAttribute("aria-expanded", "true");
        }
        inform(op === "search" ? "\u8BF7\u70B9\u300C\u67E5\u627E\u300D\u67E5\u770B\u7ED3\u679C" : "\u8BF7\u518D\u70B9\u4E00\u6B21\u4EE5\u786E\u8BA4\u64CD\u4F5C");
      } else inform("\u8FDE\u63A5\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    } finally {
      pending = false;
    }
  }
  var label = (edge, node) => {
    if (edge.hint) return "\u63D0\u53CA \xB7 \u5F85\u6838\u5B9E";
    const record = edge.current[0];
    return (edge.current.some((e) => e.from === node.ref) && edge.current.some((e) => e.to === node.ref) ? "\u2194 " : record.from === node.ref ? "\u2192 " : "\u2190 ") + short(record.label, 9) + (edge.current.length > 1 ? " \u7B49" + edge.current.length + "\u9879" : "");
  };
  function button(text, click) {
    const el3 = document.createElement("button");
    el3.textContent = text;
    el3.onclick = click;
    return el3;
  }
  function inspect() {
    const n = model.nodes[selected];
    const shown = !!(n || picked);
    renderRuler($("ruler"), data.ruler, n ?? model.nodes[model.hub], send);
    $("detail").hidden = !shown;
    $("guide").hidden = shown;
    $("guide").textContent = table() ? display === "matrix" ? "\u70B9\u683C\u5B50\u770B\u4F9D\u636E\uFF0C\u6A2A\u6ED1\u67E5\u770B\u66F4\u591A\u52BF\u529B" : "\u70B9\u540D\u79F0\u770B\u8054\u7CFB\uFF0C\u70B9\u5173\u7CFB\u67E5\u6CBF\u9769" : model.lines ? data.ruler?.total ? "\u25CF \u4E8B\u4EF6\u3000\u25A3 \u6536\u4FE1\u3000\u25C6 \u951A\u70B9\u3000\xB7\u3000\u70B9\u65F6\u523B\u770B\u5173\u7CFB" : "\u70B9\u7248\u672C\u8FFD\u6EAF\u6765\u6E90\uFF0C\u62D6\u52A8\u67E5\u770B\u5206\u652F" : depth ? "\u62D6\u52A8\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E \xB7 \u70B9\u661F\u6807\u67E5\u770B\u8BE6\u60C5" : onDial() ? "\u70B9\u5468\u56F4\u5361\u7247\u8FFD\u6EAF\uFF0C\u70B9\u4E2D\u5FC3\u67E5\u770B\u8BE6\u60C5" : model.entities ? "\u70B9\u5361\u7247\u770B\u8054\u7CFB\uFF0C\u70B9\u8FDE\u7EBF\u67E5\u6CBF\u9769" : "\u70B9\u5361\u7247\u67E5\u770B\u8BE6\u60C5\uFF0C\u53CC\u6307\u7F29\u653E";
    stage.select(selected, picked, accent);
    if (!shown) return;
    const contacts = $("contacts");
    contacts.replaceChildren();
    if (model.lines) {
      $("type").textContent = n.type;
      $("type").style.setProperty("--swatch", "var(--accent)");
      $("name").textContent = versionName(n);
      $("summary").textContent = [
        n.detail !== n.name ? n.detail : "",
        n.events + " \u4EF6\u4E8B",
        n.cut + " \u6BB5\u6B63\u6587",
        n.omitted ? "\u90E8\u5206\u6765\u6E90\u5728\u9875\u5916" : ""
      ].filter(Boolean).join(" \xB7 ");
      const visitVersion = (label2, v) => contacts.append(button(label2 + " \xB7 " + short(v.name, 8) + " v" + v.revision, () => choose(v.i)));
      for (const index of n.parents) visitVersion("\u6765\u6E90", model.nodes[index]);
      for (const entry2 of model.nodes) if (entry2.parents.includes(n.i)) visitVersion("\u540E\u7EED", entry2);
      $("focus").textContent = "\u5173\u7CFB\u5FEB\u7167";
      $("focus").hidden = false;
      $("open").textContent = "\u7248\u672C\u8BE6\u60C5";
    } else if (n) {
      $("type").textContent = [glyph(n) + " " + n.type, n.mark].filter(Boolean).join(" \xB7 ");
      $("type").style.setProperty("--swatch", color(n));
      $("name").textContent = n.name;
      $("summary").textContent = [n.at != null ? "T" + n.at : "", n.degree + " \u6761\u8054\u7CFB", n.detail].filter(Boolean).join(" \xB7 ");
      for (const edge of model.edges) {
        if (edge.a !== n && edge.b !== n) continue;
        const other = edge.a === n ? edge.b : edge.a;
        const contact = button(short(other.name, 8) + "\u3000" + label(edge, n), () => choose(other.i));
        contact.title = wireName(edge);
        contacts.append(contact);
      }
      $("focus").textContent = data.focus && selected === 0 ? "\u8FD4\u56DE\u5168\u5C40" : "\u805A\u7126\u90BB\u5C45";
      $("focus").hidden = !n.degree && !data.focus;
      $("open").textContent = data.readOnly ? "\u53EA\u8BFB\u8BE6\u60C5" : "\u67E5\u770B\u8BE6\u60C5";
    } else {
      const edge = picked;
      $("type").textContent = edge.hint ? "\u5F85\u6838\u5B9E" : edge.mark || (model.entities ? kinds[edge.kind][0] : "\u8054\u7CFB");
      $("type").style.setProperty("--swatch", toneOf(edge.kind));
      $("name").textContent = edge.a.name + " \xB7 " + edge.b.name;
      $("summary").textContent = wireName(edge);
      for (const end of [edge.a, edge.b])
        contacts.append(button("\u5B9A\u4F4D \xB7 " + short(end.name, 9), () => choose(end.i)));
      $("focus").hidden = !model.entities;
      $("focus").textContent = "\u805A\u7126\u8D77\u70B9";
      $("open").textContent = model.entities ? "\u67E5\u770B\u6CBF\u9769" : "\u67E5\u770B\u7EC8\u70B9";
    }
    contacts.hidden = !contacts.childElementCount;
    contacts.scrollLeft = 0;
  }
  function choose(i = -1, edge) {
    pause();
    if (onDial() && i >= 0 && model.hub !== i) return observe(i);
    selected = i;
    picked = edge;
    accent = "";
    inspect();
    if (model.lines && i >= 0 && i !== data.ruler?.index) send("trace", { index: i });
  }
  function observe(i) {
    pause();
    model.hub = i;
    selected = -1;
    picked = void 0;
    draw();
  }
  function visit(hit) {
    if (hit?.node != null) {
      if (hit.node === selected) return send("open", { index: selected });
      return choose(hit.node);
    }
    if (hit?.wire != null) {
      const edge = model.edges.find((e) => e.i === hit.wire);
      if (edge && picked === edge && model.entities) return send("wire", { index: edge.i });
      return choose(-1, edge);
    }
    choose();
  }
  function legend() {
    const key2 = $("key");
    key2.replaceChildren();
    const add = (label2, tone2) => {
      const el3 = document.createElement("span");
      el3.style.setProperty("--swatch", tone2);
      el3.textContent = label2;
      key2.append(el3);
    };
    const groups = /* @__PURE__ */ new Map();
    if (model.lines) {
      add("\u25C9 \u6240\u9009\u8DEF\u5F84", "var(--accent)");
      add("\u2500 \u5176\u4ED6\u5206\u652F", "var(--mark)");
      if (model.nodes.some((n) => n.joint != null)) add("\u2504 \u5171\u540C\u7AE0\u8282", "var(--org)");
      $("count").textContent = data.lineCount + " \u6761\u7EBF \xB7 " + data.total + " \u7248";
      $("objects").disabled = !model.nodes.length;
      return;
    }
    for (const n of model.nodes) if (!groups.has(n.type)) groups.set(n.type, n);
    if (depth) {
      for (const [kind, title2, tone2] of [
        ["event", "\u25C6 \u4E8B\u4EF6", "mute"],
        ["character", "\u25CF \u4EBA\u7269", "mark"],
        ["location", "\u25A0 \u5730\u70B9", "gold"],
        ["entity", "\u25B2 \u6863\u6848", "org"]
      ]) {
        if (model.nodes.some(
          (n) => kind === "entity" ? !["character", "event", "location"].includes(n.kind) : n.kind === kind
        ))
          add(title2, "var(--" + tone2 + ")");
      }
    } else for (const n of groups.values()) add(glyph(n) + " " + short(n.type, 6), color(n));
    const count = model.edges.length, hints = model.edges.filter((e) => e.hint).length;
    $("count").textContent = model.nodes.length + " \u4E2A\u5BF9\u8C61 \xB7 " + (count - hints) + (data.hasMore ? "+" : "") + " \u5BF9" + (hints ? " \xB7 \u865A\u7EBF " + hints : "");
    $("objects").disabled = !model.nodes.length;
    if (table() && display === "matrix") {
      key2.replaceChildren();
      add("\u25C6 \u4EFB\u804C\u6216\u96B6\u5C5E", "var(--mark)");
      add("\u25CF \u5176\u4ED6\u8054\u7CFB", "var(--mute)");
      const ties = model.edges.filter(
        (e) => !e.hint && [e.a.kind, e.b.kind].sort().join("/") === "character/faction"
      );
      $("count").textContent = "\u672C\u9875 " + ties.length + (data.hasMore ? "+" : "") + " \u5BF9";
    }
    if (onDial() && model.nodes.length) {
      key2.replaceChildren();
      const events = model.nodes.filter((n2) => n2.kind === "event");
      const position = events.findIndex((n2) => n2.i === model.hub);
      const earlier = button("\u2039", () => observe(events[position + 1].i));
      earlier.setAttribute("aria-label", "\u4E0A\u4E2A\u4E8B\u4EF6");
      earlier.disabled = position + 1 >= events.length;
      const later = button("\u203A", () => observe(events[position - 1].i));
      later.setAttribute("aria-label", "\u4E0B\u4E2A\u4E8B\u4EF6");
      later.disabled = position <= 0;
      const n = model.nodes[model.hub];
      const label2 = button(position < 0 ? n.name : "T" + n.at + " \xB7 " + n.name, () => choose(n.i));
      label2.className = "subject";
      key2.append(earlier, label2, later);
      $("count").textContent = "\u672C\u9875 " + model.nodes.length + " \u9879";
    }
  }
  function draw(same = false) {
    const canMatrix = model.factions && model.nodes.some((n) => n.kind === "character");
    if (display === "matrix" && !canMatrix) display = "auto";
    const view = display === "auto" ? model.auto : display;
    const layoutsShown = model.entities && !model.center;
    $("display").replaceChildren(
      ...model.lines ? [new Option("\u7248\u672C\u8C31\u7CFB", "lines")] : model.events ? [new Option("\u5C40\u90E8\u5173\u8054", "dial"), new Option("\u8FDE\u7EBF\u56FE", "graph")] : layoutsShown ? [
        new Option("\u81EA\u52A8\u5E03\u5C40", "auto"),
        ...networkViews.filter(([id]) => id !== "matrix" || canMatrix).map(([id, title2]) => new Option(title2, id))
      ] : [new Option(model.center ? "\u5C40\u90E8\u8054\u7CFB" : "\u8FDE\u7EBF\u56FE", "graph")]
    );
    if (depth) $("display").prepend(new Option("\u4E09\u7EF4\u661F\u56FE", "sky"));
    $("display").value = depth ? "sky" : layoutsShown || model.events || model.lines ? view : "graph";
    $("display").disabled = !layoutsShown && !model.events && !depth;
    $("display").title = layoutsShown && !depth ? layouts[view] : "";
    $("clock").hidden = !!model.lines || !data.through;
    $("more").hidden = !!model.lines;
    $("mode").hidden = !!model.lines || table();
    $("reset").hidden = !root.hasAttribute("data-expanded") || table();
    $("locate").hidden = !model.lines;
    $("locate").disabled = !model.nodes.length;
    $("mode").textContent = depth ? "2D" : "3D \u661F\u56FE";
    $("mode").setAttribute("aria-pressed", String(depth));
    for (const id of ["mode", "fit", "minus", "plus", "more"]) $(id).disabled = !model.nodes.length;
    if (data.comparison?.pin || data.subset) $("more").disabled = false;
    legend();
    stage.show(model, view, depth, same);
    inspect();
  }
  function show(frame2) {
    $("error").hidden = true;
    const prior = data;
    const old = model.nodes[selected];
    const subject = model.nodes[model.hub];
    const next = { nodes: [], edges: [], ...frame2?.data };
    const same = prior.layer === next.layer && prior.source === next.source && prior.query === next.query && prior.subset === next.subset && prior.focus === next.focus && prior.offset === next.offset && prior.comparison?.only === next.comparison?.only && next.keys?.some((key2) => prior.keys?.includes(key2)) && !["focus", "overview", "source", "layer"].includes(lastOp);
    data = next;
    model = networkModel(data);
    if (same && model.events && subject) {
      const i = model.nodes.findIndex((n) => n.ref === subject.ref);
      if (i >= 0) model.hub = i;
    }
    const ok = model.nodes.length > 0;
    if ($("menu").open) $("menu").close();
    if (!same) {
      display = "auto";
      if (!ok || model.lines) depth = false;
    }
    picked = void 0;
    accent = "";
    selected = data.focus && ok ? 0 : same && old ? model.nodes.findIndex((n) => n.ref === old.ref) : -1;
    if (onDial() && selected >= 0) model.hub = selected;
    $("reset").disabled = !ok;
    if (!ok && root.hasAttribute("data-expanded")) enlarge(false);
    $("empty").hidden = ok;
    $("empty").textContent = data.empty || (!data.ticket ? "\u7B49\u5F85\u4E16\u754C\u521B\u4F5C\u4F1A\u8BDD\u2026" : data.comparison?.only ? "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u6807\u51FA\u7684\u53D8\u5316\u3002\u5DF2\u79FB\u9664\u7684\u8BB0\u5F55\u53EF\u5728\u4E0B\u65B9\u6838\u5BF9\u3002" : data.subset ? "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u8FD9\u7C7B\u8054\u7CFB\u3002\u53EF\u5728\u663E\u793A\u8BBE\u7F6E\u91CC\u91CD\u65B0\u7B5B\u9009\uFF0C\u6216\u8FD4\u56DE\u5168\u56FE\u3002" : data.layer === "groups" ? "\u8FD8\u6CA1\u6709\u52BF\u529B\u6216\u4EFB\u804C\u8BB0\u5F55\u3002" : "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u5BF9\u8C61\u3002\u8BF7\u5207\u6362\u56FE\u5C42\u3001\u65F6\u523B\u6216\u5173\u952E\u8BCD\u3002");
    $("book").textContent = data.title || "\u4E16\u754C\u56FE\u8C31";
    const edition = data.comparison && data.readOnly && data.sourceTitle?.includes("\u57FA\u4E8E") ? "\u57FA\u4E8E v" + data.comparison.base : data.branch && data.sourceTitle?.startsWith(data.branch + " v") ? data.sourceTitle.slice(data.branch.length + 1) : data.sourceTitle || sources[data.source];
    $("version").textContent = data.branch ? [data.branch, edition, data.readOnly ? "\u53EA\u8BFB" : "\u4F5C\u8005\u89C6\u89D2"].join(" \xB7 ") : "\u53EA\u8BFB";
    $("version").title = data.sourceTitle || "";
    $("source").textContent = sources[data.source] || "\u9009\u62E9\u7A3F\u4EF6";
    $("source").value = data.source || "";
    $("source").hidden = !!model.lines || (data.sources?.length ?? 0) < 2 && !data.empty;
    for (const b of document.querySelectorAll("[data-layer]"))
      b.setAttribute("aria-pressed", String(b.dataset.layer === data.layer));
    const at = data.at ?? 0;
    $("time").max = data.through ?? 0;
    $("time").value = at;
    $("play").disabled = $("time").disabled = !data.through;
    $("now").textContent = "T" + at;
    $("earlier").disabled = !at;
    $("later").disabled = at >= (data.through ?? 0);
    $("latest").disabled = !data.pinned;
    $("latest").removeAttribute("data-staged");
    $("latest").setAttribute("aria-label", "\u56DE\u5230\u6700\u65B0\u65F6\u523B");
    $("latest").title = data.pinned ? "\u56DE\u5230\u6700\u65B0 T" + data.through : "\u5F53\u524D\u65F6\u523B";
    $("term").value = data.query || "";
    $("term").placeholder = model.lines ? "\u67E5\u627E\u4E16\u754C\u7EBF\u3001\u7248\u672C\u53F7\u6216\u6807\u9898" : "\u67E5\u627E\u540D\u5B57\u3001\u7C7B\u522B\u6216\u5173\u952E\u8BCD";
    const review = data.comparison;
    if (data.expiredPin) inform("\u5BF9\u7167\u7A3F\u4EF6\u5DF2\u66F4\u65B0\uFF0C\u5DF2\u89E3\u9664\u56FA\u5B9A");
    $("review").hidden = !review;
    if (review) {
      $("against").textContent = (review.pin ? "\u56FA\u5B9A " + short(review.pin.title.split(" \xB7 ")[0], 7) + " T" + review.pin.at : "\u5BF9\u7167" + (review.base ? " v" + review.base : "\u8D77\u70B9")) + " \xB7 " + review.count + " \u9879" + (review.removed ? " \xB7 \u79FB\u9664 " + review.removed : "");
      $("against").title = review.pin ? review.pin.title + " \xB7 T" + review.pin.at : $("against").textContent;
      $("changes").setAttribute("aria-pressed", String(!!review.only));
      $("compare").textContent = data.layer === "events" ? "\u5267\u60C5\u6F14\u8FDB" : "\u5173\u7CFB\u53D8\u5316";
    }
    $("overview").hidden = !(data.focus || data.query || data.subset);
    $("prev").hidden = $("next").hidden = !(data.total > data.limit);
    $("browse").hidden = $("prev").hidden && $("overview").hidden;
    $("turns").hidden = !data.turns?.length;
    $("range").disabled = data.total <= data.limit;
    $("prev").disabled = !data.offset;
    $("next").disabled = data.offset + data.limit >= data.total;
    $("range").textContent = (data.subset ? short(subsetTitle(data.subset), 7) + " \xB7 " : "") + (data.focus ? "\u90BB\u5C45 \xB7 " : data.query ? short(data.query, 7) + " \xB7 " : "") + (data.total > data.limit ? data.offset + 1 + "\u2013" + Math.min(data.offset + data.limit, data.total) + " / " + data.total : (data.total || 0) + (data.focus ? " \u4E2A\u5BF9\u8C61" : " \u9879\u5339\u914D"));
    lastOp = null;
    play(!!data.playing);
    draw(same);
  }
  function menu(title2) {
    pause();
    const choices = $("choices");
    choices.replaceChildren();
    $("menuTitle").textContent = title2;
    const section = (text) => {
      const el3 = document.createElement("small");
      el3.textContent = text;
      choices.append(el3);
    };
    const option = (text, click, pressed, tone2) => {
      const el3 = button(text, () => {
        $("menu").close();
        click();
      });
      if (pressed != null) el3.setAttribute("aria-pressed", String(pressed));
      if (tone2) el3.style.color = tone2;
      choices.append(el3);
    };
    return {
      option,
      section,
      open: () => {
        $("menu").showModal();
        $("menu").scrollTop = 0;
      }
    };
  }
  $("range").onclick = () => {
    if (!data?.total) return;
    const { option, section, open } = menu("\u5168\u666F\u76EE\u5F55 \xB7 " + data.total + (model.lines ? " \u7248" : " \u9879"));
    const pages = Math.ceil(data.total / data.limit);
    const current = Math.floor(data.offset / data.limit);
    const start = Math.max(0, Math.min(current - 10, pages - 21));
    const list = /* @__PURE__ */ new Set([0, ...Array.from({ length: Math.min(pages, 21) }, (_, i) => i + start), pages - 1]);
    section("\u9009\u62E9\u8303\u56F4\u8DF3\u8F6C \xB7 \u7B2C " + (current + 1) + " / " + pages + " \u9875");
    if (pages > 21) {
      const page = document.createElement("input");
      page.type = "number";
      page.min = "1";
      page.max = String(pages);
      page.value = String(current + 1);
      page.setAttribute("aria-label", "\u76EE\u6807\u9875\u7801");
      $("choices").append(page);
      option("\u8DF3\u8F6C\u5230\u6307\u5B9A\u9875", () => {
        const index = Number(page.value) - 1;
        if (Number.isInteger(index) && index >= 0 && index < pages) send("page", { index });
      });
    }
    for (const index of list) {
      const stamp = data.ranges?.find((r) => r.page === index);
      const from = index * data.limit;
      const label2 = from + 1 + " \u2013 " + Math.min(data.total, from + data.limit);
      option(
        "\u7B2C" + (index + 1) + "\u9875\u3000" + label2 + (stamp ? "\u3000T" + stamp.from + " \u2013 T" + stamp.to : ""),
        () => send("page", { index }),
        current === index
      );
    }
    open();
  };
  $("turns").onclick = () => {
    const { section, option, open } = menu("\u5267\u60C5\u8C31\u7CFB \xB7 \u672C\u9875\u8DEF\u7EBF");
    section("\u70B9\u8DEF\u7EBF\u67E5\u770B\u5F53\u65F6\u4E8B\u4EF6\u3002\u5171\u540C\u7ED3\u679C\u548C\u5171\u7528\u6B63\u6587\u5206\u522B\u4FDD\u7559\u5404\u6761\u5386\u53F2\u3002");
    data.turns.forEach(({ kind, stops }, index) => {
      section(kind + "\u3000T" + stops[0][1]);
      stops.forEach(([i, at], member) => {
        const n = model.nodes[i];
        if (n) option(n.name + " \xB7 v" + n.revision + " \xB7 T" + at, () => send("turn", { index, member }));
      });
    });
    if (data.turnCount > data.turns.length)
      section("\u4EC5\u5217\u6700\u65E9 " + data.turns.length + " \u5904\uFF0C\u5171 " + data.turnCount + " \u5904");
    open();
  };
  $("objects").onclick = () => {
    const { option, section, open } = menu(model.lines ? "\u5B9A\u4F4D\u7248\u672C" : "\u5B9A\u4F4D\u5BF9\u8C61");
    if (model.lines) {
      for (const n of model.nodes)
        option(
          versionName(n) + (n.context ? "\u3000\u6765\u6E90" : n.active ? "\u3000\u5F53\u524D" : ""),
          () => choose(n.i),
          selected === n.i
        );
      return open();
    }
    for (const n of model.nodes)
      option(
        glyph(n) + " " + n.name + "\u3000" + n.type + " \xB7 " + n.degree + " \u6761\u8054\u7CFB",
        () => choose(n.i),
        selected === n.i,
        color(n)
      );
    if (model.edges.length && !depth && !onDial()) {
      section("\u672C\u9875\u8054\u7CFB");
      for (const e of model.edges) option(wireName(e), () => choose(-1, e), picked === e);
    }
    open();
  };
  $("more").onclick = () => {
    const { option, section, open } = menu("\u663E\u793A\u8BBE\u7F6E");
    if (model.entities) {
      const pin = data.comparison?.pin;
      if (data.subsets)
        option("\u7B5B\u9009\u5173\u7CFB \xB7 " + subsetTitle(data.subset || "all") + "\u3000\u203A", () => {
          const list = menu("\u7B5B\u9009\u5173\u7CFB");
          list.section("\u6309\u5F53\u524D\u7A3F\u4EF6\u548C\u65F6\u523B\u7B5B\u9009\u5168\u90E8\u9875\u9762");
          for (const subset of data.subsets)
            list.option(
              subsetTitle(subset),
              () => send("subset", { subset }),
              subset === (data.subset || "all")
            );
          list.open();
        });
      if (pin || model.nodes.length)
        option(
          pin ? "\u53D6\u6D88\u56FA\u5B9A\u5BF9\u7167 \xB7 " + pin.title + " \xB7 T" + pin.at : "\u56FA\u5B9A\u5BF9\u7167 \xB7 \u5F53\u524D T" + data.at,
          () => send("pin"),
          !!pin
        );
      if (!model.nodes.length) return open();
      if (display !== "matrix") option("\u865A\u7EBF\u63D0\u53CA \xB7 \u5F85\u6838\u5B9E", () => send("mentions"), !!data.mentions);
      section("\u67E5\u770B\u539F\u751F\u5217\u8868");
      for (const [id, label2] of [
        ["overview", "\u5206\u5C42\u603B\u89C8"],
        ["matrix", "\u52BF\u529B\u4EA4\u53C9\u8868"],
        ["independent", "\u72EC\u7ACB\u6863\u6848"],
        ["hints", "\u6838\u5B9E\u63D0\u53CA"]
      ])
        option(label2, () => send("directory", { mode: id }));
      if (!depth && !table() && model.edges.length) {
        section("\u9AD8\u4EAE\u8054\u7CFB \xB7 \u518D\u70B9\u4E00\u6B21\u8FD8\u539F");
        for (const [key2, [name]] of Object.entries(kinds)) {
          const count = model.edges.filter((e) => e.kind === key2).length;
          if (count)
            option(
              name + "\u3000" + count + " \u5BF9",
              () => {
                selected = -1;
                picked = void 0;
                accent = accent === key2 ? "" : key2;
                inspect();
              },
              accent === key2,
              toneOf(key2)
            );
        }
      }
    }
    section($("version").textContent + " \xB7 T" + data.at + " / " + data.through);
    if (!table())
      option(
        depth ? "\u62D6\u52A8\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E \xB7 \u590D\u4F4D\u661F\u56FE" : "\u62D6\u52A8\u5E73\u79FB \xB7 \u53CC\u6307\u7F29\u653E \xB7 \u590D\u4F4D\u56FE\u8C31",
        () => $("fit").click()
      );
    if (data.pinned) option("\u56DE\u5230\u6700\u65B0\u65F6\u523B T" + data.through, () => send("latest"));
    open();
  };
  $("dismiss").onclick = () => $("menu").close();
  function enlarge(expanded) {
    pause();
    search(false);
    root.toggleAttribute("data-expanded", expanded);
    $("expand").setAttribute("aria-pressed", String(expanded));
    $("expand").setAttribute("aria-label", expanded ? "\u9000\u51FA\u5927\u56FE" : "\u5C55\u5F00\u5927\u56FE");
    $("reset").hidden = !expanded || table();
    $("reset").disabled = !model.nodes.length;
  }
  $("expand").onclick = () => enlarge(!root.hasAttribute("data-expanded"));
  $("reset").onclick = () => stage.fit();
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("menu").open && root.hasAttribute("data-expanded")) enlarge(false);
  });
  $("menu").onclick = (e) => {
    if (e.target === $("menu") && e.clientY < $("menu").getBoundingClientRect().top) $("menu").close();
  };
  $("mode").onclick = () => {
    depth = !depth;
    if (model.events && selected >= 0) model.hub = selected;
    if (picked) selected = picked.a.i;
    picked = void 0;
    accent = "";
    draw();
  };
  $("display").onchange = (e) => {
    if (e.target.value === "sky") return;
    display = e.target.value;
    accent = "";
    depth = false;
    if (onDial()) {
      if (selected >= 0) model.hub = selected;
      picked = void 0;
    }
    draw();
  };
  $("close").onclick = () => choose();
  $("locate").onclick = () => stage.locate();
  $("focus").onclick = () => model.lines ? send("snapshot", { index: selected }) : data.focus && selected === 0 ? send("overview") : send("focus", { index: picked?.a.i ?? selected });
  $("open").onclick = () => picked && model.entities ? send("wire", { index: picked.i }) : send("open", { index: picked?.b.i ?? selected });
  $("source").onclick = () => {
    const list = menu("\u67E5\u770B\u7A3F\u4EF6");
    for (const source of data.sources || [])
      list.option(sources[source], () => send("source", { source }), source === data.source);
    list.open();
  };
  for (const id of ["prev", "next", "overview", "changes", "compare"]) $(id).onclick = () => send(id);
  var sliderDown;
  function stageTime(at) {
    $("latest").dataset.staged = at;
    $("latest").disabled = false;
    $("latest").setAttribute("aria-label", "\u67E5\u770B T" + at);
    $("latest").title = "\u67E5\u770B T" + at;
    $("now").textContent = "\u67E5\u770B T" + at;
  }
  $("latest").onclick = () => {
    const pendingAt = $("latest").dataset.staged;
    if (pendingAt != null) send("time", { at: Number(pendingAt) });
    else send("latest");
  };
  $("time").onpointerdown = () => {
    sliderDown = performance.now();
    pause();
  };
  $("time").oninput = (e) => {
    play(false);
    $("now").textContent = "T" + e.target.value;
  };
  $("time").onchange = (e) => {
    const at = Number(e.target.value);
    if (pending || sliderDown == null || performance.now() - sliderDown > 1350) stageTime(at);
    else send("time", { at });
    sliderDown = void 0;
  };
  $("earlier").onclick = () => send("time", { at: data.at - 1 });
  $("later").onclick = () => send("time", { at: data.at + 1 });
  $("play").onclick = () => send(playing ? "pause" : "play");
  for (const b of document.querySelectorAll("[data-layer]"))
    b.onclick = () => send("layer", { layer: b.dataset.layer });
  function search(visible) {
    $("searchbar").hidden = !visible;
    $("searchToggle").setAttribute("aria-expanded", String(visible));
    if (visible) $("term").focus();
    else $("term").blur();
  }
  $("searchToggle").onclick = () => {
    pause();
    search($("searchbar").hidden);
  };
  $("search").onclick = () => {
    search(false);
    send("search", { query: $("term").value });
  };
  $("term").onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      $("search").click();
    }
  };
  function embeddedAtlas(data3, quiet2 = false) {
    stage.quiet(quiet2 || !data3);
    if (!data3) {
      play(false);
      $("menu").close();
      enlarge(false);
      show({ data: {} });
      return;
    }
    appearance(root.dataset.mode === "night");
    show({ data: data3 });
  }
  function quietAtlas(hidden) {
    stage.quiet(hidden);
  }
  if (embedded) stage.quiet(true);
  else if (!host) $("empty").textContent = "\u8BF7\u5728 DSH Go \u7684\u4E16\u754C\u521B\u4F5C\u4F1A\u8BDD\u4E2D\u6253\u5F00\u56FE\u8C31\u3002";
  else {
    host.onQuiet(({ hidden }) => {
      stage.quiet(hidden);
    });
    host.onInit(show);
    host.onPatch(show);
    host.ready();
  }

  // go-desk/desk.js
  var $2 = (id) => document.getElementById(id);
  var host2 = window.dshCanvas;
  var root2 = document.documentElement;
  var system2 = matchMedia("(prefers-color-scheme: dark)");
  var body = $2("body");
  var data2;
  var running;
  var noticeTimer;
  preserveTop();
  function revealSearch() {
    const input = document.activeElement;
    const form = input?.closest("#body .search");
    if (!form || !body.clientHeight) return;
    const target2 = form.offsetHeight + 16 <= body.clientHeight ? form : input;
    const port = body.getBoundingClientRect();
    const rect = target2.getBoundingClientRect();
    if (rect.bottom > port.bottom - 8) body.scrollTop += rect.bottom - port.bottom + 8;
    else if (rect.top < port.top + 8) body.scrollTop -= port.top + 8 - rect.top;
  }
  body.addEventListener("focusin", revealSearch);
  new ResizeObserver(revealSearch).observe(body);
  function el2(tag, name, text) {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function icon(name) {
    const svg2 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg2.namespaceURI, "use");
    use.setAttribute("href", "#d-" + name);
    svg2.append(use);
    svg2.setAttribute("aria-hidden", "true");
    return svg2;
  }
  function message(text) {
    clearTimeout(noticeTimer);
    $2("deskError").textContent = text;
    $2("deskError").hidden = false;
    noticeTimer = setTimeout(() => {
      $2("deskError").hidden = true;
    }, 3400);
  }
  async function invoke(payload) {
    if (!host2 || running || !data2?.ticket) return;
    const frame2 = data2.ticket;
    running = frame2;
    body.setAttribute("aria-busy", "true");
    try {
      await host2.invoke("activate", { frame: frame2, ...payload });
    } catch (error) {
      message(
        error?.message === "gesture-required" && payload.values ? "\u8BF7\u70B9\u641C\u7D22\u6309\u94AE\u67E5\u770B\u7ED3\u679C" : "\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5\u6216\u8FD4\u56DE\u539F\u751F\u9762\u677F\u3002"
      );
    } finally {
      if (frame2 === running) {
        running = void 0;
        body.removeAttribute("aria-busy");
      }
    }
  }
  function button2(label2, action, glyph2, name) {
    const node = el2("button", name);
    node.type = "button";
    if (glyph2) node.append(icon(glyph2));
    if (label2) node.append(el2("span", "", label2));
    if (action) node.onclick = typeof action === "function" ? action : () => invoke(action);
    return node;
  }
  function active(node, yes) {
    if (yes) node.setAttribute("aria-current", "page");
    return node;
  }
  var mode = button2("", () => theme(root2.dataset.mode !== "night"), "mode");
  function theme(dark) {
    root2.dataset.mode = dark ? "night" : "paper";
    mode.setAttribute("aria-label", dark ? "\u5207\u6362\u6D45\u8272" : "\u5207\u6362\u6DF1\u8272");
  }
  function syncTheme() {
    theme(root2.dataset.dshTheme ? root2.dataset.dshTheme === "dark" : system2.matches);
  }
  syncTheme();
  system2.addEventListener("change", syncTheme);
  new MutationObserver(syncTheme).observe(root2, { attributes: true, attributeFilter: ["data-dsh-theme"] });
  var glyphs2 = {
    document: "document",
    team: "user",
    history: "history",
    write: "write",
    book: "book",
    edit: "write",
    pending: "diff",
    diff: "diff",
    diagram: "diagram",
    fork: "diagram",
    read: "book",
    check: "diff",
    search: "search",
    reply: "reply",
    quote: "quote",
    person: "user"
  };
  var toolIcons = {
    \u7EE7\u7EED\u521B\u4F5C: "write",
    \u9605\u8BFB\u4F5C\u54C1: "book",
    \u529F\u80FD\u7D22\u5F15: "search",
    \u5267\u672C\u4F5C\u54C1: "document",
    \u5BA1\u9605\u7A3F\u4EF6: "diff",
    \u521B\u4F5C\u8BB0\u5F55: "history",
    \u9010\u9879\u5BF9\u7167: "diff",
    \u901A\u8BFB\u672C\u7A3F: "book",
    \u67E5\u627E\u6B63\u6587: "search",
    \u8FFD\u52A0\u6B63\u6587: "write",
    \u56DE\u5230\u76EE\u5F55: "book",
    \u4FEE\u6539\u6BB5\u843D: "write"
  };
  var key = (node) => node.bind?.split("_nav_")[1];
  var ticket = (item) => ({ ticket: item.value ?? item.action.args.ticket });
  function tools(items, primary) {
    const bar = el2("div", "bar");
    for (const item of items) {
      const glyph2 = glyphs2[item.icon] ?? toolIcons[item.label];
      bar.append(
        button2(
          item.label,
          ticket(item),
          glyph2,
          item.label === primary || item.style === "primary" ? "primary" : ""
        )
      );
    }
    return bar;
  }
  function title(label2, number) {
    const heading = el2("h2");
    if (number) heading.append(el2("small", "", number));
    heading.append(label2);
    return heading;
  }
  function rows(items) {
    const list = el2("div", "rows");
    for (const item of items) {
      const row = item.action ? button2("", ticket(item), null, "row") : el2("div", "row");
      const text = el2("span", "copy");
      text.append(el2("strong", "", item.title));
      if (item.subtitle) text.append(el2("small", "", item.subtitle));
      if (glyphs2[item.icon]) row.append(icon(glyphs2[item.icon]));
      row.append(text);
      if (item.trailing) row.append(el2("em", "", item.trailing));
      if (item.action) row.append(icon("arrow"));
      if (item.icon === "pending") {
        row.classList.add("pending");
        row.lastChild.before(el2("em", "", "\u53BB\u5BA1\u9605"));
      }
      list.append(row);
    }
    return list;
  }
  function search2(node) {
    const form = el2("div", "search");
    form.setAttribute("role", "search");
    const fields = [];
    const submit = () => {
      const values = Object.fromEntries(fields.map((input) => [input.name, input.value]));
      document.activeElement?.blur();
      invoke({ ticket: node.submit.args.ticket, values });
    };
    for (const field of node.children) {
      const label2 = el2("label", "", field.label);
      const input = el2("input");
      input.name = field.bind;
      input.type = "search";
      input.required = field.required;
      input.maxLength = field.maxLength;
      input.placeholder = field.placeholder || "";
      input.value = data2.inputs?.[field.bind.slice("data.form.".length)] ?? "";
      input.enterKeyHint = "search";
      input.onkeydown = (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          submit();
        }
      };
      fields.push(input);
      label2.append(input);
      form.append(label2);
    }
    form.append(button2(node.submitLabel, submit, "search"));
    return form;
  }
  function render(node, parent) {
    switch (node.type) {
      case "stack":
        for (const child of node.children) render(child, parent);
        return;
      case "segmented":
        if (key(node) === "top") {
          const head = el2("div", "crumb");
          head.append(
            button2("\u8FD4\u56DE", ticket(node.options[0]), "reply"),
            title(data2.view.title),
            button2("\u539F\u751F\u9762\u677F", { tab: "panel" }, "open")
          );
          parent.append(head);
          if (data2.tab === "explore") {
            const sub = el2("nav", "sub");
            for (const [label2, tab, kind] of [
              ["\u6863\u6848", "explore", "people"],
              ["\u56FE\u8C31", "atlas"],
              ["\u4E8B\u4EF6", "events"],
              ["\u4E16\u754C\u7EBF", "lines"]
            ]) {
              sub.append(
                active(
                  button2(label2, { tab }),
                  (kind || tab) === data2.kind || tab === "lines" && data2.kind === "versions"
                )
              );
            }
            parent.append(sub);
          }
        } else {
          if (!["turn", "prose", "pages"].includes(key(node))) parent.append(title(node.label));
          parent.append(tools(node.options));
        }
        return;
      case "text":
        if (node.style?.weight) parent.append(title(node.text));
        else parent.append(el2("p", node.style?.size === "caption" ? "caption" : "prose", node.text));
        return;
      case "callout":
        parent.append(el2("p", "note " + node.tone, node.text));
        return;
      case "list":
        parent.append(rows(node.items));
        return;
      case "actions": {
        const decision = node.items.some((item) => item.label === "\u91C7\u7EB3\u672C\u7A3F" || item.label === "\u9000\u56DE");
        if (decision) parent.append(title("\u5BA1\u9605\u51B3\u5B9A \xB7 \u4E0B\u4E00\u6B65\u786E\u8BA4"));
        parent.append(tools(node.items, decision ? "\u91C7\u7EB3\u672C\u7A3F" : "\u5F15\u7528\u5230\u5BF9\u8BDD"));
        return;
      }
      case "form":
        parent.append(search2(node));
        return;
      case "collapsible": {
        const details = el2("details");
        const summary = el2("summary", "", node.label);
        summary.append(icon("arrow"));
        details.append(summary);
        for (const child of node.children) render(child, details);
        parent.append(details);
        return;
      }
    }
  }
  function overview(nodes) {
    const quick = nodes.find((node) => key(node) === "quick");
    const map2 = nodes.find((node) => node.items?.[0].icon === "diagram")?.items[0];
    const stats = data2.stats;
    const info = el2("div", "info");
    if (stats)
      info.append(el2("span", "", stats.entries + " \u4E2A\u5BF9\u8C61"), el2("span", "", stats.passages + " \u6BB5\u624B\u7A3F"));
    info.append(
      tools(
        quick.options.filter((item) => item.label !== "\u529F\u80FD\u7D22\u5F15"),
        "\u7EE7\u7EED\u521B\u4F5C"
      )
    );
    body.append(info);
    for (const node of nodes) {
      if (node.type === "list" && node.items[0] !== map2) body.append(rows(node.items));
      if (!key(node)?.startsWith("section")) continue;
      const index = Number(key(node).slice("section".length));
      body.append(title(node.label, "0" + (index + 1)));
      let options = node.options;
      if (index === 1) {
        const grid2 = el2("div", "grid");
        const stations = [
          ["\u5173\u7CFB\u56FE\u8C31", "\u4EBA\u7269\u4E0E\u52BF\u529B", "network", map2],
          ["\u6863\u6848\u5173\u7CFB", "\u89D2\u8272\u4E0E\u8D44\u6599", "profile"],
          ["\u6545\u4E8B\u7EBF", "\u4E8B\u4EF6\u4E0E\u8FDB\u5C55", "timeline"],
          ["\u4E16\u754C\u7EBF", "\u7248\u672C\u4E0E\u5206\u5C94", "branches"]
        ];
        for (const [name, hint, diagram, link] of stations) {
          const item = link || options.find((item2) => item2.label === name);
          if (!item) continue;
          const station = button2("", ticket(item), null, "station");
          const text = el2("span");
          text.append(el2("strong", "", name), el2("small", "", hint));
          station.append(text, icon(diagram));
          grid2.append(station);
          options = options.filter((option) => option !== item);
        }
        if (grid2.childElementCount) body.append(grid2);
      }
      if (options.length) body.append(tools(options));
    }
  }
  var map = $2("deskMap");
  var back = button2("\u2039 \u8FD4\u56DE", { tab: "desk" });
  back.setAttribute("aria-label", "\u8FD4\u56DE\u521B\u4F5C\u53F0");
  map.querySelector("header").prepend(back);
  var quiet = false;
  function show2(frame2) {
    running = void 0;
    body.removeAttribute("aria-busy");
    $2("deskError").hidden = true;
    data2 = frame2?.data;
    const showingMap = !!data2?.map;
    if (map.hidden === showingMap) {
      if (!showingMap) embeddedAtlas(null);
      $2("deskStyle").media = showingMap ? "not all" : "all";
      $2("atlasStyle").media = showingMap ? "all" : "not all";
      $2("deskView").hidden = showingMap;
      map.hidden = !showingMap;
      if (!showingMap) theme(root2.dataset.mode === "night");
    }
    if (showingMap) {
      embeddedAtlas(data2.map, quiet);
      return;
    }
    body.replaceChildren();
    $2("tabs").replaceChildren();
    $2("deskTools").replaceChildren(mode);
    $2("title").textContent = data2?.title || "\u4E16\u754C\u521B\u4F5C";
    $2("deskVersion").textContent = data2?.branch ? [
      data2.branch,
      data2.revision ? "\u6B63\u53F2 v" + data2.revision : "\u9996\u7A3F\u5F85\u91C7\u7EB3",
      data2.stats && "T" + data2.stats.at
    ].filter(Boolean).join(" \xB7 ") : "";
    if (!data2?.view) {
      body.append(el2("p", "note", data2?.notice || "\u8BF7\u4ECE\u5DF2\u542F\u7528\u4E16\u754C\u521B\u4F5C\u7684\u4F1A\u8BDD\u6253\u5F00\u521B\u4F5C\u53F0\u3002"));
      if (data2?.ticket) body.append(button2("\u6253\u5F00\u539F\u751F\u9762\u677F", { tab: "panel" }, "open"));
      return;
    }
    $2("deskTools").append(active(button2("\u7D22\u5F15", { tab: "index" }, "search"), data2.kind === "directory"));
    for (const [tab, label2, glyph2] of [
      ["home", "\u6982\u89C8", "home"],
      ["read", "\u624B\u7A3F", "book"],
      ["explore", "\u63A2\u7D22", "explore"],
      ["review", "\u5BA1\u9605", "diff"]
    ]) {
      const node = active(button2(label2, { tab }, glyph2), data2.tab === tab);
      if (tab === "review" && data2.pending) node.append(el2("b", "", data2.pending > 99 ? "99+" : data2.pending));
      $2("tabs").append(node);
    }
    body.classList.toggle("reading", data2.reading);
    if (data2.kind === "home") overview(data2.view.children);
    else render(data2.view, body);
    body.scrollTop = 0;
  }
  verticalList(body, $2("scroll"), "\u521B\u4F5C\u53F0");
  if (host2) {
    host2.onQuiet(({ hidden }) => {
      quiet = hidden;
      if (!map.hidden) quietAtlas(hidden);
    });
    host2.onInit(show2);
    host2.onPatch(show2);
    host2.ready();
  } else show2();
})();
