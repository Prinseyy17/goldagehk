'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Building2, Calculator, CalendarDays, Check, Eye, LockKeyhole, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { GoldAgeFooter, GoldAgeHeader } from '@/components/goldage-shell';
import { categorySizes, colorstones, manufacturingReferences, Product, products } from './catalogue';

const filters = {
  Category: ['All', 'Ring', 'Earring', 'Bracelet', 'Bangle', 'Necklace', 'Pendant'],
  Stone: ['All', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Pearl', 'Not specified'],
  Metal: ['All', '22K Gold', '18K Gold', '14K Gold', '9K Gold', 'Silver'],
};

type Estimate = {
  currency: string;
  perUnit: number;
  total: number;
  breakdown: { gold: number; diamond: number; colorstone: number; making: number };
  note: string;
};

function ProductConfigurator({ product, onChooseProduct }: { product: Product; onChooseProduct: (product: Product) => void }) {
  const isDiamondDesign = product.stone.includes('Diamond');
  const sizeOptions = product.size && !categorySizes[product.category].includes(product.size)
    ? [product.size, ...categorySizes[product.category]]
    : categorySizes[product.category];
  const [goldKarat, setGoldKarat] = useState(Number.parseInt(product.metal, 10) || 18);
  const [goldWeight, setGoldWeight] = useState(product.goldWeight);
  const [diamondCarat, setDiamondCarat] = useState(product.diamondWeight);
  const [diamondOrigin, setDiamondOrigin] = useState<'Natural' | 'Lab-Grown'>('Natural');
  const [diamondQuality, setDiamondQuality] = useState('VS–SI Quality');
  const [colorstone, setColorstone] = useState(isDiamondDesign ? '' : product.stone === 'Not specified' ? '' : product.stone);
  const [colorstoneCarat, setColorstoneCarat] = useState(isDiamondDesign || product.stone === 'Not specified' ? 0 : 1.5);
  const [size, setSize] = useState(product.size ?? categorySizes[product.category][0]);
  const [sizeRemark, setSizeRemark] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');
  const [quantity, setQuantity] = useState(product.moq);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setGoldKarat(Number.parseInt(product.metal, 10) || 18);
    setGoldWeight(product.goldWeight);
    setDiamondCarat(product.diamondWeight);
    setColorstone(product.stone.includes('Diamond') ? '' : product.stone === 'Not specified' ? '' : product.stone);
    setColorstoneCarat(product.stone.includes('Diamond') || product.stone === 'Not specified' ? 0 : 1.5);
    setSize(product.size ?? categorySizes[product.category][0]);
    setQuantity(product.moq);
    setSpecialRequest('');
    setSizeRemark('');
    setEstimate(null);
  }, [product]);

  const qualityOptions = diamondOrigin === 'Natural'
    ? ['SI Quality', 'VS–SI Quality', 'VS Quality']
    : ['VS Quality', 'VVS Quality'];

  useEffect(() => {
    if (!qualityOptions.includes(diamondQuality)) setDiamondQuality(qualityOptions[0]);
  }, [diamondOrigin, diamondQuality, qualityOptions]);

  const recommendations = products
    .filter((candidate) => candidate.sku !== product.sku && (candidate.category === product.category || candidate.stone === product.stone))
    .slice(0, 3);

  async function calculateEstimate() {
    setLoading(true);
    try {
      const response = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: product.category, goldWeight, goldKarat, diamondCarat, diamondOrigin, diamondQuality, colorstone, colorstoneCarat, quantity }),
      });
      setEstimate(await response.json());
    } finally {
      setLoading(false);
    }
  }

  const referenceStart = products.findIndex((item) => item.sku === product.sku) * 2;
  const detailImages = [product.image, manufacturingReferences[(referenceStart + 1) % manufacturingReferences.length], manufacturingReferences[(referenceStart + 2) % manufacturingReferences.length]];

  return (
    <div className="ga-product-view">
      <section className="ga-product-preview">
        <div className="ga-main-preview"><img src={product.image} alt={product.name} /></div>
        <div className="ga-design-strip" aria-label="Additional design references">
          {detailImages.map((image, index) => <img key={`${image}-${index}`} src={image} alt={`${product.name} view ${index + 1}`} />)}
        </div>
        <p className="ga-reference-note">Additional views are production references. Final details follow the approved CAD and customer specification.</p>
      </section>

      <section className="ga-product-config">
        <span className="ga-kicker">{product.sku} · Verified buyer product view</span>
        <DialogTitle>{product.name}</DialogTitle>
        <DialogDescription>Configure an indicative trade specification. Every requested change is recorded for customer/business approval.</DialogDescription>
        <div className="ga-spec-summary">
          <div><span>Category</span><strong>{product.category}</strong></div><div><span>Indicative MOQ</span><strong>{product.moq} pieces</strong></div>
          <div><span>Base metal</span><strong>{product.metal}</strong></div><div><span>Stone</span><strong>{product.stone}</strong></div>
          {product.sourceJob && <div><span>Manufacturing job</span><strong>{product.sourceJob}</strong></div>}
          {product.size && <div><span>Reference size</span><strong>{product.size}</strong></div>}
        </div>
        <div className="ga-config-block">
          <h3>Specify this design</h3>
          <div className="ga-config-grid">
            <label>Gold carat<select value={goldKarat} onChange={(event) => setGoldKarat(Number(event.target.value))}>{[24, 21, 18, 14, 10, 9].map((value) => <option key={value} value={value}>{value}K</option>)}</select></label>
            <label>Gold weight (g)<Input type="number" min="0" step="0.1" value={goldWeight} onChange={(event) => setGoldWeight(Number(event.target.value))} /></label>
            <label>Diamond carat<Input type="number" min="0" step="0.01" value={diamondCarat} onChange={(event) => setDiamondCarat(Number(event.target.value))} /></label>
            <label>Diamond origin<select value={diamondOrigin} onChange={(event) => setDiamondOrigin(event.target.value as 'Natural' | 'Lab-Grown')}><option>Natural</option><option>Lab-Grown</option></select></label>
            <fieldset className="ga-choice-field full"><legend>Diamond quality</legend><div>{qualityOptions.map((quality) => <button type="button" key={quality} className={diamondQuality === quality ? 'active' : ''} onClick={() => setDiamondQuality(quality)}>{quality}</button>)}</div></fieldset>
            <label>Colorstone<select value={colorstone} onChange={(event) => setColorstone(event.target.value)}><option value="">None / not specified</option>{colorstones.map((stone) => <option key={stone}>{stone}</option>)}</select></label>
            <label>Colorstone carat<Input type="number" min="0" step="0.01" value={colorstoneCarat} onChange={(event) => setColorstoneCarat(Number(event.target.value))} /></label>
            <label>Jewelry size<select value={size} onChange={(event) => setSize(event.target.value)}>{sizeOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
            <label>Size remark<Input value={sizeRemark} onChange={(event) => setSizeRemark(event.target.value)} placeholder="Fit, length or sizing notes" /></label>
            <label className="full">Special request<textarea value={specialRequest} onChange={(event) => setSpecialRequest(event.target.value)} placeholder="Describe every finish, stone-matching, target-market or design change. Changes must be confirmed by the customer/business." /></label>
            <label>Initial quantity <small>Minimum order: {product.moq}</small><Input type="number" min={product.moq} value={quantity} onChange={(event) => setQuantity(Math.max(product.moq, Number(event.target.value)))} /></label>
          </div>
          <button className="ga-calculate" type="button" onClick={calculateEstimate} disabled={loading}><Calculator /> {loading ? 'Calculating…' : 'Calculate indicative estimate'}</button>
          {estimate && <div className="ga-estimate-card"><div><span>Estimated per piece</span><strong>{estimate.currency} {estimate.perUnit.toLocaleString()}</strong></div><div><span>Estimated order total</span><strong>{estimate.currency} {estimate.total.toLocaleString()}</strong></div><p>{estimate.note}</p></div>}
        </div>
        <div className="ga-recommendations">
          <div><span className="ga-kicker">Related options</span><h3>Similar designs and stone types</h3></div>
          <div className="ga-recommendation-grid">{recommendations.map((item) => <button key={item.sku} onClick={() => onChooseProduct(item)}><img src={item.image} alt={item.name} /><span>{item.stone}</span><strong>{item.name}</strong></button>)}</div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [kycSubmitted, setKycSubmitted] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({ Category: 'All', Stone: 'All', Metal: 'All' });
  const [visibleLimit, setVisibleLimit] = useState(24);

  useEffect(() => {
    setLoggedIn(window.localStorage.getItem('goldage-buyer-preview') === 'approved');
    setKycSubmitted(window.localStorage.getItem('goldage-kyc-preview') === 'submitted');
    if (window.location.hash === '#buyer-access') setLoginOpen(true);
  }, []);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const searchText = `${product.name} ${product.sku} ${product.sourceJob ?? ''} ${product.category} ${product.stone} ${product.metal} ${product.theme}`.toLowerCase();
    const stoneMatches = activeFilters.Stone === 'All' || product.stone.includes(activeFilters.Stone);
    const metalKey = activeFilters.Metal.replace(' Gold', '');
    const metalMatches = activeFilters.Metal === 'All' || product.metal.includes(metalKey);
    return searchText.includes(query.trim().toLowerCase()) && (activeFilters.Category === 'All' || product.category === activeFilters.Category) && stoneMatches && metalMatches;
  }), [activeFilters, query]);

  function handleLogin(event: FormEvent<HTMLFormElement>) { event.preventDefault(); window.localStorage.setItem('goldage-buyer-preview', 'approved'); setLoggedIn(true); setLoginOpen(false); }
  function handleKyc(event: FormEvent<HTMLFormElement>) { event.preventDefault(); window.localStorage.setItem('goldage-kyc-preview', 'submitted'); setKycSubmitted(true); }

  return (
    <main className="ga-site">
      <GoldAgeHeader onBuyerLogin={() => setLoginOpen(true)} />
      <section id="top" className="ga-hero">
        <img src="/images/goldage-tennis-set.png" alt="Fine jewelry manufactured by GoldAge in Hong Kong" /><div className="ga-hero-shade" />
        <div className="ga-hero-content"><span className="ga-eyebrow"><Sparkles /> Hong Kong · Fine jewelry manufacturing</span><h1>Made in Hong Kong. Built for global jewelry.</h1><p>Wholesale and private-label production with flexible MOQs and clear quotations.</p><button onClick={() => setLoginOpen(true)} className="ga-hero-cta">Open buyer portal <ArrowRight /></button><div className="ga-materials"><span>Gold</span><i /><span>Silver</span><i /><span>Diamond</span><i /><span>Colorstone</span></div></div>
      </section>

      <section id="gallery" className="ga-collection">
        <div className="ga-section-title"><span className="ga-eyebrow">Collection preview</span><h2>Browse the Collection</h2><p>Built for luxury jewelry businesses.</p></div>
        <div className="ga-catalogue-toolbar"><label className="ga-search"><Search /><input id="catalogue-search" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleLimit(24); }} placeholder="Search design, job or SKU" /></label><div className="ga-filter-groups">{Object.entries(filters).map(([filter, options]) => <div key={filter} className="ga-filter-group"><span>{filter}</span><div>{options.map((option) => <button key={option} className={activeFilters[filter] === option ? 'active' : ''} onClick={() => { setActiveFilters((current) => ({ ...current, [filter]: option })); setVisibleLimit(24); }}>{option}</button>)}</div></div>)}</div></div>
        <div className="ga-catalogue-results"><p><strong>{visibleProducts.length}</strong> trade designs</p><span>Showing {Math.min(visibleLimit, visibleProducts.length)} of {visibleProducts.length}</span></div>
        <div className="ga-product-grid">{visibleProducts.slice(0, visibleLimit).map((product, index) => <button key={product.sku} className="ga-product-card" onClick={() => setSelectedProduct(product)}><div><img src={product.image} alt={product.name} /><span>{String(index + 1).padStart(2, '0')}</span><b><Eye /> View design</b></div><small>{product.category} · {product.metal}{product.sourceJob ? ` · Job ${product.sourceJob}` : ''}</small><h3>{product.name}</h3><p>{product.stone} · {product.diamondWeight > 0 ? `${product.diamondWeight.toFixed(2)} ct` : 'Stone weight on request'} · MOQ {product.moq}</p></button>)}</div>
        {visibleLimit < visibleProducts.length && <button className="ga-load-more" type="button" onClick={() => setVisibleLimit((current) => current + 24)}>Load more designs <ArrowRight /></button>}
      </section>

      <section id="services" className="ga-services"><div className="ga-section-title compact"><span className="ga-eyebrow">About GoldAge</span><h2>Two routes to market. One manufacturing partner.</h2></div><div className="ga-service-grid"><article><span>01</span><h3>Wholesale Collections</h3><p>Buyer-ready designs with clear MOQs, protected specifications and replenishment support.</p><a href="#gallery">Browse collections <ArrowRight /></a></article><article><span>02</span><h3>Custom & OEM</h3><p>CAD development, sourcing, sampling and scalable production for proprietary jewelry programs.</p><a href="/manufacturing">View manufacturing <ArrowRight /></a></article></div></section>
      <section id="compliance" className="ga-metrics"><div><strong>RJC</strong><span>Certified ethical sourcing</span></div><div><strong>Flexible MOQ</strong><span>Programs aligned to buyer scale</span></div><div><strong>Hong Kong</strong><span>Manufacturing and global logistics</span></div></section>
      <section id="appointments" className="ga-appointment"><CalendarDays /><div><span className="ga-eyebrow">International buyer service</span><h2>Appointments for international buyers.</h2><p>Plan a private catalogue, sourcing or manufacturing review with the Hong Kong team.</p></div><a href="#kyc">Request an appointment <ArrowRight /></a></section>

      <section id="kyc" className="ga-kyc">
        <div><span className="ga-eyebrow">Verified trade access</span><h2>A private catalogue for jewelry businesses.</h2><p>Submit your business profile to review specifications, estimates and additional design references.</p><ul><li><Check /> Buyer profile</li><li><Check /> Company verification</li><li><Check /> Catalogue access</li></ul></div>
        <form onSubmit={handleKyc}>{kycSubmitted ? <div className="ga-success"><BadgeCheck /><h3>Business profile received</h3><p>Your prototype submission is saved on this device.</p><Button type="button" onClick={() => setLoginOpen(true)}>Continue to buyer login</Button></div> : <><div className="ga-form-title"><Building2 /><div><span>Business verification</span><h3>Request wholesale access</h3></div></div><label>Company name<Input required placeholder="Registered business name" /></label><label>Business email<Input required type="email" placeholder="name@company.com" /></label><label>Country / region<Input required placeholder="Country or region" /></label><label>Business type<select required defaultValue=""><option value="" disabled>Select one</option><option>Wholesaler</option><option>Retailer</option><option>Importer / Exporter</option><option>Designer / Brand</option></select></label><Button type="submit">Submit business profile <ArrowRight /></Button><small>Prototype only — connect to a secure KYC service before collecting real documents.</small></>}</form>
      </section>

      <GoldAgeFooter />
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}><DialogContent className="ga-login-dialog"><span className="ga-dialog-icon"><LockKeyhole /></span><DialogTitle>Buyer catalogue access</DialogTitle><DialogDescription>Open the verified-buyer prototype and protected design specifications.</DialogDescription><form onSubmit={handleLogin}><label>Business email<Input required type="email" placeholder="name@company.com" /></label><label>Password<Input required type="password" minLength={6} placeholder="Minimum 6 characters" /></label><Button type="submit">Enter buyer catalogue <ArrowRight /></Button></form><p>Prototype access accepts any correctly formatted email and a six-character password.</p></DialogContent></Dialog>
      <Dialog open={Boolean(selectedProduct)} onOpenChange={(open) => !open && setSelectedProduct(null)}><DialogContent className="ga-product-dialog">{selectedProduct && loggedIn ? <ProductConfigurator product={selectedProduct} onChooseProduct={setSelectedProduct} /> : <div className="ga-locked-detail"><ShieldCheck /><DialogTitle>Protected product view</DialogTitle><DialogDescription>Sign in to configure materials, sizes, stone quality and indicative pricing.</DialogDescription><Button onClick={() => { setSelectedProduct(null); setLoginOpen(true); }}>Buyer login <ArrowRight /></Button><a href="#kyc" onClick={() => setSelectedProduct(null)}>Request business access</a></div>}</DialogContent></Dialog>
    </main>
  );
}
