'use client';

import { useState } from 'react';
import { ArrowRight, Calculator, Check, ClipboardCheck, Gem, PackageCheck, PenTool, Scale, Settings2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { GoldAgeFooter, GoldAgeHeader } from '@/components/goldage-shell';
import { colorstones, manufacturingReferences } from '../catalogue';

type Estimate = { currency: string; perUnit: number; total: number; note: string; breakdown: Record<string, number> };

export default function ManufacturingPage() {
  const [goldKarat, setGoldKarat] = useState(18);
  const [goldWeight, setGoldWeight] = useState(8);
  const [diamondCarat, setDiamondCarat] = useState(1);
  const [diamondOrigin, setDiamondOrigin] = useState<'Natural' | 'Lab-Grown'>('Natural');
  const [diamondQuality, setDiamondQuality] = useState('VS–SI Quality');
  const [colorstone, setColorstone] = useState('Emerald');
  const [colorstoneCarat, setColorstoneCarat] = useState(1.5);
  const [quantity, setQuantity] = useState(12);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(false);

  const qualityOptions = diamondOrigin === 'Natural' ? ['SI Quality', 'VS–SI Quality', 'VS Quality'] : ['VS Quality', 'VVS Quality'];

  function changeOrigin(value: 'Natural' | 'Lab-Grown') {
    setDiamondOrigin(value);
    setDiamondQuality(value === 'Natural' ? 'VS–SI Quality' : 'VS Quality');
  }

  async function calculate() {
    setLoading(true);
    try {
      const response = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: 'Ring', goldWeight, goldKarat, diamondCarat, diamondOrigin, diamondQuality, colorstone, colorstoneCarat, quantity }),
      });
      setEstimate(await response.json());
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ga-site ga-manufacturing-page">
      <GoldAgeHeader />
      <section className="ga-manufacturing-hero">
        <img src="/images/goldage-whitegold-set.png" alt="GoldAge jewelry manufacturing" />
        <div />
        <article><span className="ga-eyebrow">Hong Kong manufacturing</span><h1>Custom & OEM, from design brief to delivery.</h1><p>A buyer-led process for fine jewelry development, controlled production and international delivery.</p><a href="#procedure">See the procedure <ArrowRight /></a></article>
      </section>

      <section className="ga-manufacturing-intro">
        <div className="ga-section-title compact"><span className="ga-eyebrow">Manufacturing services</span><h2>Built around the customer and the commercial brief.</h2><p>Use GoldAge for a complete OEM program or a focused production stage.</p></div>
        <div className="ga-manufacturing-services">
          <article><PenTool /><span>01</span><h3>Custom development</h3><p>Design refinement, CAD, prototypes and technical specifications aligned with the buyer’s target market.</p></article>
          <article><Settings2 /><span>02</span><h3>OEM production</h3><p>Material sourcing, casting, setting, finishing and scalable repeat production under buyer-approved standards.</p></article>
        </div>
      </section>

      <section id="procedure" className="ga-procedure">
        <div className="ga-section-title compact"><span className="ga-eyebrow">Manufacturer procedure</span><h2>One clear approval path.</h2></div>
        <ol>
          <li><span>01</span><PenTool /><div><h3>Brief & feasibility</h3><p>Confirm category, target market, materials, size range, stone program, budget and MOQ.</p></div></li>
          <li><span>02</span><Gem /><div><h3>CAD & sourcing</h3><p>Prepare technical drawings and align gold, diamond and colorstone specifications.</p></div></li>
          <li><span>03</span><ClipboardCheck /><div><h3>Sample approval</h3><p>Review fit, finish, stone matching, measurements and customer-requested changes.</p></div></li>
          <li><span>04</span><PackageCheck /><div><h3>Production & delivery</h3><p>Run controlled production, final quality checks, packing and international coordination.</p></div></li>
        </ol>
      </section>

      <section className="ga-estimator-section">
        <div className="ga-estimator-copy"><span className="ga-eyebrow">Prototype quotation engine</span><h2>Test material and carat changes.</h2><p>Adjust gold weight, gold carat, diamond carat and stone quality. The estimator applies the formula on the server and returns an indicative trade range for discussion.</p><ul><li><Check /> Natural diamond: SI, VS–SI and VS</li><li><Check /> Lab-grown diamond: VS and VVS</li><li><Check /> Colorstones including emerald, ruby and sapphire</li></ul></div>
        <div className="ga-estimator-card">
          <div className="ga-estimator-heading"><Scale /><div><span>Indicative manufacturing estimate</span><h3>Configure material inputs</h3></div></div>
          <div className="ga-config-grid">
            <label>Gold carat<select value={goldKarat} onChange={(event) => setGoldKarat(Number(event.target.value))}>{[24, 21, 18, 14, 10, 9].map((value) => <option key={value} value={value}>{value}K</option>)}</select></label>
            <label>Gold weight (g)<Input type="number" min="0" step="0.1" value={goldWeight} onChange={(event) => setGoldWeight(Number(event.target.value))} /></label>
            <label>Diamond carat<Input type="number" min="0" step="0.01" value={diamondCarat} onChange={(event) => setDiamondCarat(Number(event.target.value))} /></label>
            <label>Diamond origin<select value={diamondOrigin} onChange={(event) => changeOrigin(event.target.value as 'Natural' | 'Lab-Grown')}><option>Natural</option><option>Lab-Grown</option></select></label>
            <fieldset className="ga-choice-field full"><legend>Diamond quality</legend><div>{qualityOptions.map((quality) => <button type="button" className={diamondQuality === quality ? 'active' : ''} key={quality} onClick={() => setDiamondQuality(quality)}>{quality}</button>)}</div></fieldset>
            <label>Colorstone<select value={colorstone} onChange={(event) => setColorstone(event.target.value)}>{colorstones.map((stone) => <option key={stone}>{stone}</option>)}</select></label>
            <label>Colorstone carat<Input type="number" min="0" step="0.01" value={colorstoneCarat} onChange={(event) => setColorstoneCarat(Number(event.target.value))} /></label>
            <label>Quantity<Input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} /></label>
          </div>
          <button className="ga-calculate" onClick={calculate} disabled={loading}><Calculator /> {loading ? 'Calculating…' : 'Calculate indicative estimate'}</button>
          {estimate && <div className="ga-estimate-card"><div><span>Per piece</span><strong>{estimate.currency} {estimate.perUnit.toLocaleString()}</strong></div><div><span>Order total</span><strong>{estimate.currency} {estimate.total.toLocaleString()}</strong></div><p>{estimate.note}</p></div>}
        </div>
      </section>

      <section className="ga-reference-gallery">
        <div className="ga-section-title compact"><span className="ga-eyebrow">Recent production references</span><h2>More directions for the next brief.</h2><p>Shared visual references for review. Final catalogue names and specifications can be assigned after buyer approval.</p></div>
        <div>{manufacturingReferences.map((image, index) => <figure key={image}><img src={image} alt={`GoldAge manufacturing reference ${index + 1}`} /><figcaption>Design reference {String(index + 1).padStart(2, '0')}</figcaption></figure>)}</div>
      </section>

      <section className="ga-manufacturing-cta"><div><span className="ga-eyebrow">Start a program</span><h2>Bring a collection brief to the Hong Kong team.</h2><p>Every change, size, material and stone specification is documented for customer/business approval.</p></div><a href="/#kyc">Request a manufacturing review <ArrowRight /></a></section>
      <GoldAgeFooter />
    </main>
  );
}
