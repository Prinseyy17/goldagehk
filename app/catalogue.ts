export type Product = {
  sku: string;
  name: string;
  category: 'Ring' | 'Necklace' | 'Earring' | 'Bracelet' | 'Bangle' | 'Pendant';
  metal: string;
  stone: string;
  theme: string;
  diamondWeight: number;
  goldWeight: number;
  moq: number;
  image: string;
  sourceJob?: string;
  size?: string;
};

const signatureProducts: Product[] = [
  { sku: 'GA-TN-2418', name: 'Classic Tennis Necklace', category: 'Necklace', metal: '18K Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 12.48, goldWeight: 24.8, moq: 6, image: '/images/goldage-tennis-set.png' },
  { sku: 'GA-RG-1437', name: 'Emerald Halo Ring', category: 'Ring', metal: '14K Gold', stone: 'Emerald', theme: 'Classic', diamondWeight: 0.72, goldWeight: 5.8, moq: 12, image: '/images/goldage-emerald-ring.png' },
  { sku: 'GA-ER-1826', name: 'Pear Drop Earrings', category: 'Earring', metal: '18K Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 4.16, goldWeight: 9.6, moq: 8, image: '/images/goldage-whitegold-set.png' },
  { sku: 'GA-BG-1812', name: 'Slim Pave Bangle', category: 'Bangle', metal: '18K Gold', stone: 'Diamond', theme: 'Everyday', diamondWeight: 2.36, goldWeight: 14.2, moq: 8, image: '/images/goldage-whitegold-set.png' },
  { sku: 'GA-BR-1809', name: 'Graduated Tennis Bracelet', category: 'Bracelet', metal: '18K Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 5.82, goldWeight: 12.4, moq: 8, image: '/images/goldage-tennis-set.png' },
  { sku: 'GA-RG-1419', name: 'Colorstone Statement Ring', category: 'Ring', metal: '14K Gold', stone: 'Ruby', theme: 'Statement', diamondWeight: 0.64, goldWeight: 6.2, moq: 12, image: '/images/goldage-emerald-ring.png' },
];

export const manufacturingProducts: Product[] = [
  // Rings — latest Manufacturing Images selections
  { sku: 'GA-RG-4491', sourceJob: '4491', name: 'Marquise Diamond Halo Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 2.97, goldWeight: 3.09, moq: 12, size: 'US 5', image: '/images/catalogue-manufacturing/job-4491.jpg' },
  { sku: 'GA-RG-4495', sourceJob: '4495', name: 'Pear Diamond Halo Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Statement', diamondWeight: 5.93, goldWeight: 4.96, moq: 12, image: '/images/catalogue-manufacturing/job-4495.jpg' },
  { sku: 'GA-RG-4523', sourceJob: '4523', name: 'Marquise Diamond Accent Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Modern', diamondWeight: 3.30, goldWeight: 3.84, moq: 12, image: '/images/catalogue-manufacturing/job-4523.jpg' },
  { sku: 'GA-RG-4423', sourceJob: '4423', name: 'Oval Diamond Halo Ring', category: 'Ring', metal: '14K Yellow Gold', stone: 'Diamond', theme: 'Classic', diamondWeight: 2.79, goldWeight: 6.56, moq: 12, image: '/images/catalogue-manufacturing/job-4423.jpg' },
  { sku: 'GA-RG-4425', sourceJob: '4425', name: 'White Gold Oval Halo Ring', category: 'Ring', metal: '14K White Gold', stone: 'Diamond', theme: 'Classic', diamondWeight: 2.74, goldWeight: 6.60, moq: 12, image: '/images/catalogue-manufacturing/job-4425.jpg' },
  { sku: 'GA-RG-4422', sourceJob: '4422', name: 'Oval Diamond Band Ring', category: 'Ring', metal: '14K Yellow Gold', stone: 'Diamond', theme: 'Everyday', diamondWeight: 1.74, goldWeight: 3.86, moq: 12, size: 'US 7', image: '/images/catalogue-manufacturing/job-4422.jpg' },
  { sku: 'GA-RG-4421', sourceJob: '4421', name: 'Yellow Gold Oval Halo Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 1.64, goldWeight: 4.00, moq: 12, size: 'US 7', image: '/images/catalogue-manufacturing/job-4421.jpg' },
  { sku: 'GA-RG-4508', sourceJob: '4508', name: 'Asscher Diamond Halo Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Art Deco', diamondWeight: 1.67, goldWeight: 2.98, moq: 12, size: 'US 5.25', image: '/images/catalogue-manufacturing/job-4508.jpg' },
  { sku: 'GA-RG-4489', sourceJob: '4489', name: 'Marquise Diamond Cluster Ring', category: 'Ring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Statement', diamondWeight: 2.63, goldWeight: 4.46, moq: 12, size: 'US 5', image: '/images/catalogue-manufacturing/job-4489.jpg' },
  { sku: 'GA-RG-4481', sourceJob: '4481', name: 'Oval Pavé Diamond Ring', category: 'Ring', metal: '14K White Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 2.12, goldWeight: 2.96, moq: 12, image: '/images/catalogue-manufacturing/job-4481.jpg' },

  // Earrings
  { sku: 'GA-ER-4454', sourceJob: '4454', name: 'Princess Diamond Stud Earrings', category: 'Earring', metal: 'Silver', stone: 'Diamond', theme: 'Classic', diamondWeight: 1.90, goldWeight: 1.76, moq: 8, image: '/images/catalogue-manufacturing/job-4454.jpg' },
  { sku: 'GA-ER-4420', sourceJob: '4420', name: 'Pear Solitaire Earrings', category: 'Earring', metal: '18K White Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 3.29, goldWeight: 3.29, moq: 8, image: '/images/catalogue-manufacturing/job-4420.jpg' },
  { sku: 'GA-ER-4560', sourceJob: '4560', name: 'Pear Diamond Stud Earrings', category: 'Earring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Classic', diamondWeight: 2.02, goldWeight: 2.00, moq: 8, image: '/images/catalogue-manufacturing/job-4560.jpg' },
  { sku: 'GA-ER-4563', sourceJob: '4563', name: 'Pear Diamond Drop Earrings', category: 'Earring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: 2.02, goldWeight: 1.84, moq: 8, image: '/images/catalogue-manufacturing/job-4563.jpg' },
  { sku: 'GA-ER-4543', sourceJob: '4543', name: 'Marquise Diamond Earrings', category: 'Earring', metal: '18K White Gold', stone: 'Diamond', theme: 'Statement', diamondWeight: 4.10, goldWeight: 3.38, moq: 8, image: '/images/catalogue-manufacturing/job-4543.jpg' },
  { sku: 'GA-ER-4333', sourceJob: '4333', name: 'Mixed-Cut Diamond Drop Earrings', category: 'Earring', metal: '18K White Gold', stone: 'Diamond', theme: 'High Jewelry', diamondWeight: 3.82, goldWeight: 6.69, moq: 8, image: '/images/catalogue-manufacturing/job-4333.jpg' },
  { sku: 'GA-ER-4515', sourceJob: '4515', name: 'Round Diamond Set Earrings', category: 'Earring', metal: '18K White Gold', stone: 'Diamond', theme: 'Collection Set', diamondWeight: 5.58, goldWeight: 7.16, moq: 8, image: '/images/catalogue-manufacturing/job-4515.jpg' },
  { sku: 'GA-ER-4516', sourceJob: '4516', name: 'Diamond Halo Set Earrings', category: 'Earring', metal: '18K White Gold', stone: 'Diamond', theme: 'Collection Set', diamondWeight: 4.61, goldWeight: 3.88, moq: 8, image: '/images/catalogue-manufacturing/job-4516.jpg' },
  { sku: 'GA-ER-4519', sourceJob: '4519', name: 'Yellow Gold Diamond Set Earrings', category: 'Earring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Collection Set', diamondWeight: 4.89, goldWeight: 7.11, moq: 8, image: '/images/catalogue-manufacturing/job-4519.jpg' },
  { sku: 'GA-ER-4517', sourceJob: '4517', name: 'Diamond Drop Set Earrings', category: 'Earring', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Collection Set', diamondWeight: 4.65, goldWeight: 3.68, moq: 8, image: '/images/catalogue-manufacturing/job-4517.jpg' },

  // Bracelets
  { sku: 'GA-BR-4521', sourceJob: '4521', name: 'White Gold Statement Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Not specified', theme: 'Statement', diamondWeight: 0, goldWeight: 23.88, moq: 8, image: '/images/catalogue-manufacturing/job-4521.jpg' },
  { sku: 'GA-BR-4089', sourceJob: '4089', name: 'Graduated Diamond Tennis Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 5.00, goldWeight: 11.77, moq: 8, image: '/images/catalogue-manufacturing/job-4089.jpg' },
  { sku: 'GA-BR-4568', sourceJob: '4568', name: 'Oval Diamond Line Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 3.26, goldWeight: 10.29, moq: 8, image: '/images/catalogue-manufacturing/job-4568.jpg' },
  { sku: 'GA-BR-4339', sourceJob: '4339', name: 'Heritage Gold Link Bracelet', category: 'Bracelet', metal: '22K Yellow Gold', stone: 'Not specified', theme: 'Heritage', diamondWeight: 0, goldWeight: 16.25, moq: 8, image: '/images/catalogue-manufacturing/job-4339.jpg' },
  { sku: 'GA-BR-4376', sourceJob: '4376', name: 'White Gold Luxury Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Not specified', theme: 'Statement', diamondWeight: 0, goldWeight: 22.40, moq: 8, image: '/images/catalogue-manufacturing/job-4376.jpg' },
  { sku: 'GA-BR-4412', sourceJob: '4412', name: 'Yellow Gold Luxury Bracelet', category: 'Bracelet', metal: '18K Yellow Gold', stone: 'Not specified', theme: 'Statement', diamondWeight: 0, goldWeight: 35.02, moq: 8, image: '/images/catalogue-manufacturing/job-4412.jpg' },
  { sku: 'GA-BR-4313', sourceJob: '4313', name: 'Cushion Diamond Tennis Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'High Jewelry', diamondWeight: 18.25, goldWeight: 17.46, moq: 8, size: '16 cm', image: '/images/catalogue-manufacturing/job-4313.jpg' },
  { sku: 'GA-BR-4201', sourceJob: '4201', name: 'Classic Diamond Tennis Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 3.08, goldWeight: 6.15, moq: 8, image: '/images/catalogue-manufacturing/job-4201.jpg' },
  { sku: 'GA-BR-4227', sourceJob: '4227', name: 'Round Diamond Line Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: 3.05, goldWeight: 6.18, moq: 8, image: '/images/catalogue-manufacturing/job-4227.jpg' },
  { sku: 'GA-BR-4191', sourceJob: '4191', name: 'Mixed-Shape Diamond Bracelet', category: 'Bracelet', metal: '18K White Gold', stone: 'Diamond', theme: 'High Jewelry', diamondWeight: 18.34, goldWeight: 15.43, moq: 8, size: '17 cm', image: '/images/catalogue-manufacturing/job-4191.jpg' },

  // Bangles
  { sku: 'GA-BG-4399', sourceJob: '4399', name: 'Classic 22K Gold Bangle', category: 'Bangle', metal: '22K Yellow Gold', stone: 'Not specified', theme: 'Heritage', diamondWeight: 0, goldWeight: 16.18, moq: 8, size: '15', image: '/images/catalogue-manufacturing/job-4399.jpg' },
  { sku: 'GA-BG-4330', sourceJob: '4330', name: 'Ruby Accent Rose Gold Bangle', category: 'Bangle', metal: '18K Rose Gold', stone: 'Ruby', theme: 'Colorstone', diamondWeight: 0.28, goldWeight: 5.57, moq: 8, image: '/images/catalogue-manufacturing/job-4330.jpg' },
  { sku: 'GA-BG-4415', sourceJob: '4415', name: 'Heritage 22K Gold Bangle', category: 'Bangle', metal: '22K Yellow Gold', stone: 'Not specified', theme: 'Heritage', diamondWeight: 0, goldWeight: 12.21, moq: 8, size: '17', image: '/images/catalogue-manufacturing/job-4415.jpg' },
  { sku: 'GA-BG-4385', sourceJob: '4385', name: 'Blue Baguette Diamond Bangle', category: 'Bangle', metal: '18K White Gold', stone: 'Sapphire', theme: 'Colorstone', diamondWeight: 1.24, goldWeight: 8.05, moq: 8, image: '/images/catalogue-manufacturing/job-4385.jpg' },
  { sku: 'GA-BG-4416', sourceJob: '4416', name: 'Sculpted 22K Gold Bangle', category: 'Bangle', metal: '22K Yellow Gold', stone: 'Not specified', theme: 'Heritage', diamondWeight: 0, goldWeight: 11.47, moq: 8, size: '17', image: '/images/catalogue-manufacturing/job-4416.jpg' },
  { sku: 'GA-BG-4290', sourceJob: '4290', name: 'Blue Diamond Accent Bangle', category: 'Bangle', metal: '18K White Gold', stone: 'Sapphire', theme: 'Colorstone', diamondWeight: 0.32, goldWeight: 4.94, moq: 8, image: '/images/catalogue-manufacturing/job-4290.jpg' },
  { sku: 'GA-BG-4331', sourceJob: '4331', name: 'Green Stone Accent Bangle', category: 'Bangle', metal: '18K Yellow Gold', stone: 'Emerald', theme: 'Colorstone', diamondWeight: 0.35, goldWeight: 5.16, moq: 8, image: '/images/catalogue-manufacturing/job-4331.jpg' },
  { sku: 'GA-BG-4226', sourceJob: '4226', name: 'Blue Sapphire Baguette Bangle', category: 'Bangle', metal: '18K White Gold', stone: 'Sapphire', theme: 'Colorstone', diamondWeight: 1.49, goldWeight: 7.67, moq: 8, image: '/images/catalogue-manufacturing/job-4226.jpg' },
  { sku: 'GA-BG-4217', sourceJob: '4217', name: 'Ruby Baguette Rose Gold Bangle', category: 'Bangle', metal: '18K Rose Gold', stone: 'Ruby', theme: 'Colorstone', diamondWeight: 1.58, goldWeight: 7.61, moq: 8, image: '/images/catalogue-manufacturing/job-4217.jpg' },
  { sku: 'GA-BG-4291', sourceJob: '4291', name: 'Sculptural 22K Gold Bangle', category: 'Bangle', metal: '22K Yellow Gold', stone: 'Not specified', theme: 'Heritage', diamondWeight: 0, goldWeight: 18.02, moq: 8, image: '/images/catalogue-manufacturing/job-4291.jpg' },

  // Necklaces and chains
  { sku: 'GA-NK-4228', sourceJob: '4228', name: 'Enamel & Pearl Heritage Necklace', category: 'Necklace', metal: '22K Yellow Gold', stone: 'Pearl', theme: 'Heritage', diamondWeight: 0, goldWeight: 50.90, moq: 6, image: '/images/catalogue-manufacturing/job-4228.jpg' },
  { sku: 'GA-NK-4469', sourceJob: '4469 + 4398', name: 'Emerald-Cut Diamond Ball Chain', category: 'Necklace', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Statement', diamondWeight: 17.50, goldWeight: 22.42, moq: 6, size: '40 cm', image: '/images/catalogue-manufacturing/job-4469.jpg' },
  { sku: 'GA-NK-4522', sourceJob: '4522', name: 'Three-Piece Gold Choker Set', category: 'Necklace', metal: '18K Gold', stone: 'Not specified', theme: 'Choker', diamondWeight: 0, goldWeight: 28.03, moq: 6, image: '/images/catalogue-manufacturing/job-4522.jpg' },
  { sku: 'GA-NK-4565', sourceJob: '4565', name: 'Pear Diamond Adjustable Chain', category: 'Necklace', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Everyday', diamondWeight: 0.18, goldWeight: 5.64, moq: 6, size: '18 in', image: '/images/catalogue-manufacturing/job-4565.jpg' },
  { sku: 'GA-NK-4564', sourceJob: '4564', name: 'Layered Two-Pendant Chain', category: 'Necklace', metal: '18K Yellow Gold', stone: 'Not specified', theme: 'Everyday', diamondWeight: 0, goldWeight: 5.02, moq: 6, size: '16 in', image: '/images/catalogue-manufacturing/job-4564.jpg' },
  { sku: 'GA-NK-4410', sourceJob: '4410', name: 'Twin White Gold Chains', category: 'Necklace', metal: '18K White Gold', stone: 'Not specified', theme: 'Everyday', diamondWeight: 0, goldWeight: 9.53, moq: 6, image: '/images/catalogue-manufacturing/job-4410.jpg' },
  { sku: 'GA-NK-4299', sourceJob: '4299 + 4053', name: 'Emerald Statement Chain Necklace', category: 'Necklace', metal: '18K White Gold / Silver', stone: 'Emerald', theme: 'High Jewelry', diamondWeight: 14.66, goldWeight: 21.22, moq: 6, image: '/images/catalogue-manufacturing/job-4299.jpg' },
  { sku: 'GA-NK-3656', sourceJob: '3656', name: 'Emerald Diamond Statement Necklace', category: 'Necklace', metal: '18K White Gold', stone: 'Emerald', theme: 'High Jewelry', diamondWeight: 28.20, goldWeight: 32.33, moq: 6, image: '/images/catalogue-manufacturing/job-3656.jpg' },
  { sku: 'GA-NK-3810', sourceJob: '3810', name: 'Marquise Diamond Necklace', category: 'Necklace', metal: '18K White Gold', stone: 'Diamond', theme: 'High Jewelry', diamondWeight: 22.39, goldWeight: 17.36, moq: 6, image: '/images/catalogue-manufacturing/job-3810.jpg' },
  { sku: 'GA-NK-3658', sourceJob: '3658', name: 'Round & Baguette Diamond Necklace', category: 'Necklace', metal: '18K White Gold', stone: 'Diamond', theme: 'High Jewelry', diamondWeight: 6.54, goldWeight: 21.35, moq: 6, image: '/images/catalogue-manufacturing/job-3658.jpg' },

  // Pendants
  { sku: 'GA-PD-4430', sourceJob: '4430', name: 'Oval Diamond Solitaire Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Diamond', theme: 'Solitaire', diamondWeight: 5.07, goldWeight: 2.27, moq: 8, image: '/images/catalogue-manufacturing/job-4430.jpg' },
  { sku: 'GA-PD-4402', sourceJob: '4402', name: 'Round Diamond Halo Pendant', category: 'Pendant', metal: '18K Yellow Gold', stone: 'Diamond', theme: 'Classic', diamondWeight: 1.37, goldWeight: 3.86, moq: 8, image: '/images/catalogue-manufacturing/job-4402.jpg' },
  { sku: 'GA-PD-4364', sourceJob: '4364', name: 'Heart Diamond Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Diamond', theme: 'Romantic', diamondWeight: 0.93, goldWeight: 4.58, moq: 8, image: '/images/catalogue-manufacturing/job-4364.jpg' },
  { sku: 'GA-PD-4392', sourceJob: '4392', name: 'Blue Pear Jewelry-Set Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Sapphire', theme: 'Collection Set', diamondWeight: 3.82, goldWeight: 6.44, moq: 8, image: '/images/catalogue-manufacturing/job-4392.jpg' },
  { sku: 'GA-PD-4417', sourceJob: '4417', name: 'Red Oval Jewelry-Set Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Ruby', theme: 'Collection Set', diamondWeight: 2.70, goldWeight: 5.54, moq: 8, image: '/images/catalogue-manufacturing/job-4417.jpg' },
  { sku: 'GA-PD-4378', sourceJob: '4378', name: 'Pink & White Pear Diamond Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Pink Diamond', theme: 'Statement', diamondWeight: 2.91, goldWeight: 2.93, moq: 8, image: '/images/catalogue-manufacturing/job-4378.jpg' },
  { sku: 'GA-PD-4413', sourceJob: '4413', name: 'Blue Oval Jewelry-Set Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Sapphire', theme: 'Collection Set', diamondWeight: 2.76, goldWeight: 6.01, moq: 8, image: '/images/catalogue-manufacturing/job-4413.jpg' },
  { sku: 'GA-PD-4395', sourceJob: '4395', name: 'Red Pear Jewelry-Set Pendant', category: 'Pendant', metal: '18K White Gold', stone: 'Ruby', theme: 'Collection Set', diamondWeight: 4.37, goldWeight: 6.52, moq: 8, image: '/images/catalogue-manufacturing/job-4395.jpg' },
  { sku: 'GA-PD-4424', sourceJob: '4424', name: 'White Gold Pavé Diamond Pendant', category: 'Pendant', metal: '14K White Gold', stone: 'Diamond', theme: 'Everyday', diamondWeight: 0.38, goldWeight: 3.03, moq: 8, image: '/images/catalogue-manufacturing/job-4424.jpg' },
  { sku: 'GA-PD-4299', sourceJob: '4299 + 4053', name: 'Emerald Coin Pendant', category: 'Pendant', metal: '18K White Gold / Silver', stone: 'Emerald', theme: 'Statement', diamondWeight: 14.66, goldWeight: 21.22, moq: 8, image: '/images/catalogue-manufacturing/job-4299.jpg' },
];

export const products: Product[] = [...signatureProducts, ...manufacturingProducts];

export const manufacturingReferences = Array.from({ length: 12 }, (_, index) =>
  `/images/manufacturing/design-${String(index + 1).padStart(2, '0')}.webp`,
);

export const colorstones = [
  'Emerald',
  'Ruby',
  'Sapphire',
  'Amethyst',
  'Aquamarine',
  'Topaz',
  'Tourmaline',
  'Tanzanite',
  'Opal',
];

export const categorySizes: Record<Product['category'], string[]> = {
  Ring: ['US 4', 'US 4.5', 'US 5', 'US 5.5', 'US 6', 'US 6.5', 'US 7', 'US 7.5', 'US 8', 'US 8.5', 'US 9', 'US 10', 'US 11', 'US 12'],
  Necklace: ['16 in', '18 in', '20 in', '22 in', '24 in', 'Custom length'],
  Bracelet: ['6.5 in', '7 in', '7.5 in', '8 in', 'Custom length'],
  Bangle: ['55 mm', '58 mm', '60 mm', '63 mm', 'Custom diameter'],
  Earring: ['Standard pair', 'Custom dimensions'],
  Pendant: ['Small', 'Medium', 'Large', 'Custom dimensions'],
};
