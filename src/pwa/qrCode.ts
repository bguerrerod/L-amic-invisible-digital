// Pure TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level L, Versions 1-6)
// Zero external dependencies or network requests.

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeECC(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const work = new Uint8Array(data.length + ecCount);
  work.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = work[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        work[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return work.slice(data.length);
}

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecPerBlock: number;
  blocks: number[];
  alignment: number[];
}

// Level L specifications for versions 1 to 6 (supports up to 134 bytes)
const VERSION_SPECS: VersionSpec[] = [
  {version: 1, size: 21, dataCodewords: 19, ecPerBlock: 7, blocks: [19], alignment: []},
  {version: 2, size: 25, dataCodewords: 34, ecPerBlock: 10, blocks: [34], alignment: [6, 18]},
  {version: 3, size: 29, dataCodewords: 55, ecPerBlock: 15, blocks: [55], alignment: [6, 22]},
  {version: 4, size: 33, dataCodewords: 80, ecPerBlock: 20, blocks: [80], alignment: [6, 26]},
  {version: 5, size: 37, dataCodewords: 108, ecPerBlock: 26, blocks: [108], alignment: [6, 30]},
  {version: 6, size: 41, dataCodewords: 136, ecPerBlock: 18, blocks: [68, 68], alignment: [6, 34]},
];

function encodeByteData(bytes: Uint8Array): {spec: VersionSpec; codewords: Uint8Array} {
  const bitLenNeeded = 4 + 8 + bytes.length * 8;
  const spec =
    VERSION_SPECS.find((s) => s.dataCodewords * 8 >= bitLenNeeded) ??
    VERSION_SPECS[VERSION_SPECS.length - 1];

  const maxBytes = spec.dataCodewords - 2;
  const payload = bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);

  const totalDataBits = spec.dataCodewords * 8;
  const term = Math.min(4, totalDataBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | bits[i * 8 + b];
    }
    data[i] = byte;
  }

  let padIdx = bits.length / 8;
  let toggle = true;
  while (padIdx < spec.dataCodewords) {
    data[padIdx++] = toggle ? 0xec : 0x11;
    toggle = !toggle;
  }

  // Split into blocks and interleave data + ECC
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  let offset = 0;
  for (const blockLen of spec.blocks) {
    const slice = data.slice(offset, offset + blockLen);
    offset += blockLen;
    dataBlocks.push(slice);
    eccBlocks.push(rsComputeECC(slice, spec.ecPerBlock));
  }

  const totalLen = spec.dataCodewords + spec.blocks.length * spec.ecPerBlock;
  const final = new Uint8Array(totalLen);
  let out = 0;
  const maxDataBlock = Math.max(...spec.blocks);
  for (let i = 0; i < maxDataBlock; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) final[out++] = blk[i];
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const ecc of eccBlocks) {
      final[out++] = ecc[i];
    }
  }

  return {spec, codewords: final};
}

function setFinder(
  modules: boolean[][],
  reserved: boolean[][],
  row: number,
  col: number,
  size: number,
) {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
      reserved[rr][cc] = true;
      if (r === -1 || r === 7 || c === -1 || c === 7) {
        modules[rr][cc] = false;
      } else if (
        r === 0 ||
        r === 6 ||
        c === 0 ||
        c === 6 ||
        (r >= 2 && r <= 4 && c >= 2 && c <= 4)
      ) {
        modules[rr][cc] = true;
      } else {
        modules[rr][cc] = false;
      }
    }
  }
}

function setAlignment(
  modules: boolean[][],
  reserved: boolean[][],
  centerRow: number,
  centerCol: number,
) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = centerRow + r;
      const cc = centerCol + c;
      reserved[rr][cc] = true;
      modules[rr][cc] = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
    }
  }
}

function computeFormatBits(maskPattern: number): number {
  // Error correction level L = 01
  const data = (0b01 << 3) | maskPattern;
  let rem = data << 10;
  const poly = 0x537;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function applyFormatInfo(modules: boolean[][], size: number, maskPattern: number) {
  const fmt = computeFormatBits(maskPattern);
  for (let i = 0; i < 15; i++) {
    const bit = ((fmt >> i) & 1) === 1;
    // Vertical (top-left)
    if (i < 6) modules[i][8] = bit;
    else if (i < 8) modules[i + 1][8] = bit;
    else modules[size - 15 + i][8] = bit;

    // Horizontal
    if (i < 8) modules[8][size - i - 1] = bit;
    else if (i < 9) modules[8][15 - i] = bit;
    else modules[8][14 - i] = bit;
  }
}

function evaluatePenalty(modules: boolean[][], size: number): number {
  let penalty = 0;
  // Rule 1: adjacent same-color modules
  for (let r = 0; r < size; r++) {
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === modules[r][c - 1]) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === modules[r - 1][c]) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }
  return penalty;
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return false;
  }
}

export interface QRMatrix {
  size: number;
  modules: boolean[][];
}

export function generateQRMatrix(text: string): QRMatrix {
  const bytes = new TextEncoder().encode(text);
  const {spec, codewords} = encodeByteData(bytes);
  const size = spec.size;

  const baseModules: boolean[][] = Array.from({length: size}, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({length: size}, () => Array(size).fill(false));

  setFinder(baseModules, reserved, 0, 0, size);
  setFinder(baseModules, reserved, size - 7, 0, size);
  setFinder(baseModules, reserved, 0, size - 7, size);

  // Alignment patterns
  for (const r of spec.alignment) {
    for (const c of spec.alignment) {
      if (reserved[r][c]) continue;
      setAlignment(baseModules, reserved, r, c);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    baseModules[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    baseModules[i][6] = i % 2 === 0;
  }

  // Dark module & reserve format info areas
  reserved[size - 8][8] = true;
  baseModules[size - 8][8] = true;
  for (let i = 0; i < 9; i++) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }

  // Place data bits in zig-zag order
  const bits: boolean[] = [];
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) {
      bits.push(((cw >> b) & 1) === 1);
    }
  }

  let bitIdx = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const r = goingUp ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          baseModules[r][c] = bitIdx < bits.length ? bits[bitIdx++] : false;
        }
      }
    }
    goingUp = !goingUp;
  }

  // Choose optimal mask
  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask++) {
    const trial = baseModules.map((row, r) =>
      row.map((val, c) => (!reserved[r][c] && maskCondition(mask, r, c) ? !val : val)),
    );
    applyFormatInfo(trial, size, mask);
    const penalty = evaluatePenalty(trial, size);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = trial;
    }
  }

  void bestMask;
  return {size, modules: bestModules};
}
