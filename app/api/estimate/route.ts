type EstimateInput = {
  category?: string;
  goldWeight?: number;
  goldKarat?: number;
  diamondCarat?: number;
  diamondOrigin?: 'Natural' | 'Lab-Grown';
  diamondQuality?: string;
  colorstone?: string;
  colorstoneCarat?: number;
  quantity?: number;
};

const purity: Record<number, number> = { 24: 1, 21: 0.875, 18: 0.75, 14: 0.585, 10: 0.417, 9: 0.375 };
const naturalDiamond: Record<string, number> = { 'SI Quality': 900, 'VS–SI Quality': 1200, 'VS Quality': 1600 };
const labDiamond: Record<string, number> = { 'VS Quality': 380, 'VVS Quality': 520 };
const colorstoneRates: Record<string, number> = { Emerald: 420, Ruby: 390, Sapphire: 310, Amethyst: 80, Aquamarine: 150, Topaz: 70, Tourmaline: 190, Tanzanite: 230, Opal: 160 };
const labour: Record<string, number> = { Ring: 145, Necklace: 240, Earring: 175, Bracelet: 210, Bangle: 195, Pendant: 125 };

export async function POST(request: Request) {
  const input = (await request.json()) as EstimateInput;
  const goldWeight = Math.max(0, Number(input.goldWeight) || 0);
  const goldKarat = Number(input.goldKarat) || 18;
  const diamondCarat = Math.max(0, Number(input.diamondCarat) || 0);
  const colorstoneCarat = Math.max(0, Number(input.colorstoneCarat) || 0);
  const quantity = Math.max(1, Math.round(Number(input.quantity) || 1));
  const goldCost = goldWeight * (purity[goldKarat] ?? 0.75) * 78;
  const diamondTable = input.diamondOrigin === 'Lab-Grown' ? labDiamond : naturalDiamond;
  const diamondCost = diamondCarat * (diamondTable[input.diamondQuality || ''] ?? 0);
  const colorstoneCost = colorstoneCarat * (colorstoneRates[input.colorstone || ''] ?? 0);
  const makingCost = labour[input.category || ''] ?? 150;
  const subtotal = goldCost + diamondCost + colorstoneCost + makingCost;
  const volumeDiscount = quantity >= 50 ? 0.92 : quantity >= 24 ? 0.95 : quantity >= 12 ? 0.98 : 1;
  const perUnit = subtotal * volumeDiscount;

  return Response.json({
    currency: 'USD',
    perUnit: Math.round(perUnit),
    total: Math.round(perUnit * quantity),
    breakdown: {
      gold: Math.round(goldCost),
      diamond: Math.round(diamondCost),
      colorstone: Math.round(colorstoneCost),
      making: Math.round(makingCost),
    },
    note: 'Indicative prototype estimate only. Final pricing depends on live metal and stone quotes, CAD review and approved specifications.',
  });
}
