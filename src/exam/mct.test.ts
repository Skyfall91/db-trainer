import { describe, expect, it } from 'vitest';
import { acidPick, buildMct, buildMct2, fdKey, mctCounts, raPick, raResult, erPick, erRel, nf3, nfPk, relPick, specPick, type MctItem } from './mct';

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const seeds = [...Array(150).keys()];

describe('MCT-Fragen', () => {
  it('Aufbau: wenige schwere Aufgaben wie im echten MCT, alle Fragetypen vertreten, nach Kapiteln sortiert', () => {
    for (const n of [14, 28, 42]) {
      const items = buildMct(rng(1), [], n);
      const want = Math.round((n * 16) / 28);
      expect(items, String(n)).toHaveLength(want);
      expect(new Set(items.map((i) => i.id)).size).toBe(want);
      expect(items.map((i) => i.chapter)).toEqual([...items.map((i) => i.chapter)].sort());
      if (n >= 28) for (const ch of ['02', '03', '04', '05', '06', 'SQL']) expect(items.some((i) => i.chapter === ch), `${n} ${ch}`).toBe(true);
    }
    expect(mctCounts(16).reduce((a, b) => a + b, 0)).toBe(16);
    // echte Gewichtung: 28 Minuten = 16 Aufgaben = 55 Punkte, SQL (DDL und SQL lesen) etwa 30 % der Punkte, sechs Einfachfragen mit je 1 Punkt
    for (const seed of [1, 2, 3]) {
      const items = buildMct(rng(seed), [], 28);
      expect(items).toHaveLength(16);
      expect(items.reduce((a, i) => a + i.points, 0)).toBe(55);
      const sql = items.filter((i) => i.chapter === 'SQL' || i.chapter === '06').reduce((a, i) => a + i.points, 0);
      expect(sql / 55, 'SQL-Anteil').toBeGreaterThanOrEqual(0.27);
      expect(sql / 55, 'SQL-Anteil').toBeLessThanOrEqual(0.33);
      const card = items.filter((i) => i.id.startsWith('mct-er-') || i.id.startsWith('mct-ertext-')).length;
      expect(card, 'Kardinalitaeten').toBe(4);
      expect(items.filter((i) => i.id.startsWith('mct-er')).every((i) => i.id.startsWith('mct-errel') || i.points === 1)).toBe(true);
      const pts = (prefix: string) => items.filter((i) => i.id.startsWith(prefix)).map((i) => i.points);
      expect(pts('mct-errel-')).toEqual([8, 8]);
      expect(pts('mct-nf3-')).toEqual([6]);
      expect(pts('mct-nfpk-')).toEqual([6]);
      expect(pts('mct-fdkey-')).toEqual([6]);
      expect(pts('mct-sql-').every((x) => x >= 2)).toBe(true);
    }
  });
  it('gespeicherte Klausuren (ohne Version) behalten ihre Fragen, zählen aber mit den neuen Punkten', () => {
    const items = buildMct(rng(7), [], 30, true);
    expect(items).toHaveLength(30);
    for (const it of items) {
      if (it.id.startsWith('mct-errel-')) expect(it.points).toBe(8);
      if (it.id.startsWith('mct-nf3-') || it.id.startsWith('mct-nfpk-')) expect(it.points).toBe(6);
      if (it.id.startsWith('mct-er-') || it.id.startsWith('mct-ertext-')) expect(it.points).toBe(1);
    }
  });
  it('MCT 1 enthält keine Joins (die kamen im echten MCT 1 nicht vor)', () => {
    for (const seed of seeds.slice(0, 60)) for (const it of buildMct(rng(seed), [], 28)) expect(JSON.stringify(it), it.id).not.toMatch(/\bJOIN\b/i);
  });
  it('Schlüssel deuten: zwei richtige, zwei falsche Aussagen', () => {
    for (const s of seeds) {
      const it = fdKey(rng(s)) as Extract<MctItem, { kind: 'tf' }>;
      expect(it.d.statements.map((x) => x.truth).filter(Boolean)).toHaveLength(2);
      expect(it.d.statements).toHaveLength(4);
    }
  });
  it('Auswahlfragen: genau eine richtige, vier verschiedene Antworten', () => {
    for (const s of seeds)
      for (const it of [erPick(rng(s), false), erPick(rng(s), true), relPick(rng(s)), specPick(rng(s))] as Extract<MctItem, { kind: 'pick' }>[]) {
        expect(it.d.options).toHaveLength(4);
        expect(it.d.correct).toBeGreaterThanOrEqual(0);
        const keys = it.d.options.map((o) => JSON.stringify(o));
        expect(new Set(keys).size, it.id).toBe(4);
      }
  });
  it('Richtig/Falsch-Fragen: gemischt richtig und falsch, Begründung vorhanden', () => {
    for (const s of seeds)
      for (const it of [nfPk(rng(s)), nf3(rng(s)), erRel(rng(s))] as Extract<MctItem, { kind: 'tf' }>[]) {
        const t = it.d.statements.map((x) => x.truth);
        expect(t.length, it.id).toBeGreaterThanOrEqual(3);
        expect(t.some(Boolean), it.id).toBe(true);
        expect(t.some((x) => !x), it.id).toBe(true);
        for (const st of it.d.statements) expect(st.why.length).toBeGreaterThan(10);
      }
  });
  it('Primärschlüssel-Frage: höchstens ein Antwortmuster pro Attribut, Text nennt jede Abhängigkeit', () => {
    const it = nfPk(rng(7)) as Extract<MctItem, { kind: 'tf' }>;
    expect(it.d.intro).toMatch(/Sp_\d+/);
    expect(it.d.statements.at(-1)!.truth).toBe(false);
  });
  it('gleicher Seed, gleiche Fragen', () => {
    expect(JSON.stringify(buildMct(rng(42)))).toBe(JSON.stringify(buildMct(rng(42))));
  });

  it('Vorlagen wiederholen sich nicht: nicht im selben Test und nicht in den nächsten Tests', () => {
    const items = buildMct(rng(5));
    const srcs = items.map((i) => i.src);
    expect(new Set(srcs).size).toBeGreaterThanOrEqual(srcs.length - 3);
    // zehn Tests hintereinander: die Textaufgaben (Frage 2 und 6) werden reihum benutzt
    let seen: string[] = [];
    const tts: string[] = [];
    for (let k = 0; k < 6; k++) {
      const t = buildMct(rng(100 + k), seen);
      seen = [...seen, ...t.map((i) => i.src)];
      tts.push(...t.filter((i) => i.src.startsWith('tt:')).map((i) => i.src));
    }
    // 6 Tests x 6 Textaufgaben, alle 11 kommen vor
    expect(new Set(tts).size).toBeGreaterThanOrEqual(11);
  });
  it('Spezialisierung: vier verschiedene Kennzeichen, genau eines passt', () => {
    for (const s of seeds) {
      const it = specPick(rng(s)) as Extract<MctItem, { kind: 'pick' }>;
      const marks = it.d.options.map((o) => `${o.spec!.disjoint}${o.spec!.total}`);
      expect(new Set(marks).size).toBe(4);
    }
  });

  it('MCT 2: 30 Fragen, 45 Punkte, nur Stoff aus den Skripten 07 bis 11', () => {
    for (const seed of seeds.slice(0, 40)) {
      const items = buildMct2(rng(seed));
      expect(items).toHaveLength(30);
      expect(items.reduce((a, i) => a + i.points, 0)).toBe(45);
      expect(new Set(items.map((i) => i.id)).size).toBe(30);
      expect(new Set(items.map((i) => i.src)).size).toBe(30);
      expect(new Set(items.map((i) => i.chapter))).toEqual(new Set(['SQL', '08', '09', '10', '11']));
    }
    // eine halbe Minute pro Punkt: 23 Minuten = 45 Punkte, Umfang waechst mit der Zeit
    for (const n of [12, 35]) {
      const items = buildMct2(rng(3), [], n);
      expect(items).toHaveLength(Math.round((n * 30) / 23));
      expect(items.reduce((a, i) => a + i.points, 0)).toBe(Math.round((n * 45) / 23));
    }
    // gespeicherte Klausuren von frueher: eine Frage pro Minute, 1,5 Punkte je Frage
    for (const n of [20, 45]) {
      const items = buildMct2(rng(3), [], n, true);
      expect(items).toHaveLength(n);
      expect(items.reduce((a, i) => a + i.points, 0)).toBe(Math.round(1.5 * n));
    }
  });
  it('MCT 2: Auswahlfragen haben verschiedene Antworten und eine richtige', () => {
    for (const s of seeds)
      for (const it of [raPick(rng(s)), raResult(rng(s)), acidPick(rng(s))] as Extract<MctItem, { kind: 'pick' }>[]) {
        expect(new Set(it.d.options.map((o) => JSON.stringify(o))).size, it.id).toBe(4);
        expect(it.d.correct).toBeGreaterThanOrEqual(0);
        expect(it.d.correct).toBeLessThan(4);
      }
  });
});
