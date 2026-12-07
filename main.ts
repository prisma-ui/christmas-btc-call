// Christmas Day Bitcoin Call — make.fun bounty entry (program/v1).
//
// A deterministic Node 22 program: it assembles the forecast from the market
// facts verified on 2026-12-08 and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt.
// No network, no model calls, no clock reads — the two grading runs produce
// byte-identical output. The gate allows 1–800 characters; the text below is
// 799, checked at runtime before writing.
//
// Facts anchored to live prices on 2026-12-08 (WIB morning):
//   CoinGecko $47,341 at 00:42 UTC; Binance $47,665 at 19:38 UTC Dec 7;
//   intraday high $48,700; 24h volume ~$46bn; market cap ~$952bn.
//   Dec 1 close $59,700 -> Dec 5 low $40,833 -> Dec 7 rebound toward $47-48k.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const OUTPUT_FILE = 'entry.txt';
const MAX_CHARS = 800;

// --- Market facts (verified 2026-12-08) ---------------------------------
const spot = 47_500; // USD, Dec 8
const saturdayLow = 40_800; // Dec 5-6 intraday low, weakest since January 2024
const dec1Close = 59_700; // Dec 1 close, before the crash
const volume24h = '$46bn';

// --- The call --------------------------------------------------------------
const call = {
  headline: 49_000, // Christmas Day 2026
  low: 44_000,
  high: 54_000,
  confidence: 55, // percent
  invalidationClose: 45_000, // a close below this before Dec 20 kills the call
  invalidationDate: 'Dec 20',
};

const usd = (n: number) => '$' + n.toLocaleString('en-US');

function buildForecast(): string {
  const whereWeStand =
    `Bitcoin trades near ${usd(spot)} on Dec 8 — up 17% from Saturday's ` +
    `${usd(saturdayLow)} low, weakest since January 2024, but still 37% below ` +
    `its Dec 1 close of ${usd(dec1Close)}. The crash was a liquidation cascade ` +
    `fed by quantum-encryption fears; the rebound followed AI firms playing down ` +
    `the threat, on ${volume24h} volume.`;

  const drivers =
    `Three drivers decide Christmas. The encryption overhang is fading, not gone: ` +
    `a fresh headline re-tests ${usd(saturdayLow)}. The FOMC decision lands ` +
    `before year-end: dovish lifts risk, hawkish hits it. Positioning is cleaner ` +
    `after the flush, but thin holiday liquidity exaggerates moves.`;

  const priceCall =
    `Call: ${usd(call.headline)} on Christmas Day, range ` +
    `${usd(call.low)}–${usd(call.high)}, confidence ${call.confidence}%. ` +
    `Momentum and exhausted sellers point up, but past $50,000 needs a dovish ` +
    `FOMC. Wrong if BTC closes below ${usd(call.invalidationClose)} before ` +
    `${call.invalidationDate}, or quantum fears break ${usd(saturdayLow)}.`;

  return [whereWeStand, drivers, priceCall].join('\n\n');
}

function main(): void {
  const text = buildForecast();
  // Length is counted in characters, as the gate counts it. The text's only
  // non-ASCII marks are em-dashes (U+2014, one UTF-16 unit each), so the
  // character count and the code-unit count agree; bytes are reported too.
  const bytes = Buffer.byteLength(text, 'utf8');
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`forecast is ${text.length} chars, outside the 1-${MAX_CHARS} gate`);
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, OUTPUT_FILE), text, 'utf8');
  process.stdout.write(`wrote ${OUTPUT_FILE}: ${text.length} chars, ${bytes} bytes\n`);
}

main();
