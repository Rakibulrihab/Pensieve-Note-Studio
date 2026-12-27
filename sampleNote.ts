/**
 * Authentic sample clinical Ward Note following Section D verbatim so users
 * can immediately inspect the textbook layout, test Live Color Studio palettes,
 * font/margin sliders, Tight Fit, Edit Mode, Viva Q&A, Refine Note, and zero-gap PDF.
 * Contains NO studio branding and NO creator credit.
 */
export const SAMPLE_WARD_NOTE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Acute Chest Pain &amp; ACS — Ward Note</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --primary: #0b5394;
      --secondary: #2b78be;
      --accent: #f59e0b;
      --subhead: #0f766e;
      --body-size: 10pt;
      --page-margin: 10mm;
    }
    @page { size: A4; margin: var(--page-margin, 10mm); }
    * { box-sizing: border-box; }
    body {
      font-family: 'Inter', 'Hind Siliguri', 'Segoe UI', Arial, sans-serif;
      font-size: var(--body-size, 10pt);
      line-height: 1.45;
      color: #1f2937;
      background: #ffffff;
      max-width: 820px;
      margin: 0 auto;
      padding: 12px 20px;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .no-print {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 10px;
    }
    .pdf-btn {
      background: var(--primary);
      color: #ffffff;
      border: none;
      border-radius: 4px;
      padding: 6px 14px;
      font-size: 9pt;
      font-weight: 700;
      cursor: pointer;
    }
    .banner {
      border-left: 5px solid var(--accent);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 12px;
      border-top: 1px solid var(--primary);
      border-right: 1px solid var(--primary);
      border-bottom: 1px solid var(--primary);
    }
    .banner-top {
      background: var(--primary);
      color: #ffffff;
      padding: 9px 12px;
      font-size: 15.5pt;
      font-weight: 700;
      margin: 0;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.8pt;
      margin: 0;
    }
    .meta-table td {
      background: var(--secondary);
      color: #ffffff;
      border: 1px solid var(--primary);
      padding: 4px 8px;
      vertical-align: top;
    }
    .meta-label {
      color: #fde047;
      font-weight: 700;
      margin-right: 4px;
    }
    h2.sec-head {
      font-size: 13.5pt;
      color: var(--primary);
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 4px;
      margin: 12px 0 7px 0;
      font-weight: 700;
      break-after: avoid;
      page-break-after: avoid;
    }
    .sec-num {
      display: inline-block;
      background: var(--primary);
      color: #ffffff;
      padding: 2px 8px;
      border-radius: 3px;
      font-weight: 700;
      margin-right: 7px;
      font-size: 11.5pt;
    }
    h3.sub-head {
      background: #ffffff;
      border-left: 4px solid var(--subhead);
      padding-left: 8px;
      color: var(--subhead);
      font-size: 11.2pt;
      font-weight: 700;
      margin: 10px 0 5px 0;
      break-after: avoid;
      page-break-after: avoid;
    }
    ul {
      margin: 4px 0 8px 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 3.5px;
    }
    .hl-y { background: #fef08a; color: #111827; padding: 1px 4px; border-radius: 3px; font-weight: 700; }
    .hl-g { background: #bbf7d0; color: #14532d; padding: 1px 4px; border-radius: 3px; font-weight: 700; }
    .hl-r { background: #fecaca; color: #991b1b; padding: 1px 4px; border-radius: 3px; font-weight: 700; }
    .hl-b { background: #bfdbfe; color: #1e40af; padding: 1px 4px; border-radius: 3px; font-weight: 700; }
    .hl-p { background: #e9d5ff; color: #6b21a8; padding: 1px 4px; border-radius: 3px; font-weight: 700; }
    .callout {
      padding: 7px 10px;
      border-radius: 3px;
      margin: 8px 0;
      font-size: 9.2pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .callout-red { background: #fef2f2; border-left: 4px solid #dc2626; }
    .callout-red strong.ct { color: #b91c1c; }
    .callout-orange { background: #ffedd5; border-left: 4px solid #ea580c; }
    .callout-orange strong.ct { color: #c2410c; }
    .callout-purple { background: #f3e8ff; border-left: 4px solid #7e22ce; }
    .callout-purple strong.ct { color: #6b21a8; }
    .callout-green { background: #dcfce7; border-left: 4px solid #15803d; }
    .callout-green strong.ct { color: #14532d; }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin: 8px 0;
    }
    .card-green {
      background: #ecfdf5;
      border-left: 4px solid #15803d;
      padding: 7px 9px;
      font-size: 9.1pt;
      border-radius: 3px;
    }
    .card-rose {
      background: #fef2f2;
      border-left: 4px solid #b91c1c;
      padding: 7px 9px;
      font-size: 9.1pt;
      border-radius: 3px;
    }
    table.clinical {
      width: 100%;
      border-collapse: collapse;
      margin: 7px 0 9px 0;
      font-size: 9pt;
    }
    table.clinical thead { display: table-header-group; }
    table.clinical th {
      background: var(--primary);
      color: #ffffff;
      border: 1px solid #d1d5db;
      padding: 5px 8px;
      text-align: left;
      font-weight: 700;
    }
    table.clinical td {
      background: #ffffff;
      border: 1px solid #d1d5db;
      padding: 5px 8px;
      vertical-align: top;
    }
    table.clinical tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .flowchart-wrap {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin: 8px 0;
      padding: 8px;
      background: #f9fafb;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .fc-box {
      border: 1.5px solid var(--primary);
      background: #ffffff;
      border-radius: 5px;
      padding: 5px 8px;
      font-size: 8.6pt;
      font-weight: 600;
      text-align: center;
    }
    .fc-arrow {
      font-weight: 700;
      color: var(--primary);
      font-size: 11pt;
    }
    .svg-box {
      background: #f9fafb;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      padding: 9px;
      text-align: center;
      margin: 8px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .fig-cap {
      font-size: 8.3pt;
      color: #4b5563;
      margin-top: 4px;
      font-weight: 600;
    }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="no-print">
    <button class="pdf-btn" onclick="window.print()">Save as PDF</button>
  </div>

  <div class="banner">
    <h1 class="banner-top">Approach to Acute Chest Pain &amp; Acute Coronary Syndrome (ACS)</h1>
    <table class="meta-table">
      <tr>
        <td><span class="meta-label">Subject:</span> Internal Medicine (Ward Sample)</td>
        <td><span class="meta-label">Format:</span> Clinical Textbook Preview</td>
      </tr>
      <tr>
        <td><span class="meta-label">Purpose:</span> Live Theme &amp; PDF Layout Sample</td>
        <td><span class="meta-label">Status:</span> Ready for Replacement or Refinement</td>
      </tr>
    </table>
  </div>

  <section>
    <h2 class="sec-head"><span class="sec-num">1</span>Bedside Rapid Triage &amp; Classification</h2>
    <p style="margin:3px 0 6px 0;font-size:9.3pt;">
      <em>Sample preview note loaded for testing live color palettes, sliders, editing, and zero-gap PDF export. Upload lecture audio or switch to Refine Note to generate your own notes.</em>
    </p>

    <h3 class="sub-head">1.1 Core Emergency Rule (First 10 Minutes)</h3>
    <ul>
      <li><strong>Immediate ECG Target:</strong> Obtain and interpret a <span class="hl-g">12-lead ECG within 10 minutes</span> of patient arrival.</li>
      <li><strong>Serial Troponin Protocol:</strong> Draw <span class="hl-b">high-sensitivity Troponin (hs-cTn)</span> at <span class="hl-b">0 hr and 1–3 hr</span> to detect dynamic rise/fall.</li>
      <li><strong>Primary Goal:</strong> Rapidly rule out the <span class="hl-r">6 life-threatening causes</span> of chest pain before attributing pain to benign etiologies.</li>
    </ul>

    <div class="callout callout-red">
      <strong class="ct">HIGH-YIELD EXAM / VIVA ALERT — "Deadly Six" Chest Pain Causes:</strong>
      <ul style="margin:3px 0 0 0;">
        <li><strong>Cardiac / Vascular:</strong> <span class="hl-r">ACS (STEMI/NSTEMI)</span>, <span class="hl-r">Aortic Dissection</span>, and <span class="hl-r">Pulmonary Embolism (PE)</span>.</li>
        <li><strong>Thoracic / GI:</strong> <span class="hl-r">Tension Pneumothorax</span>, <span class="hl-r">Boerhaave Syndrome</span> (esophageal rupture), and <span class="hl-r">Cardiac Tamponade</span>.</li>
      </ul>
    </div>

    <div class="two-col">
      <div class="card-green">
        <strong style="color:#14532d;">Typical Ischemic Chest Pain</strong>
        <ul style="margin:4px 0 0 0;padding-left:16px;">
          <li><strong>Character:</strong> Heavy pressure, squeezing, or <span class="hl-y">retrosternal tightness</span>.</li>
          <li><strong>Radiation:</strong> Left arm, jaw, neck, or <span class="hl-b">interscapular back</span>.</li>
          <li><strong>Triggers:</strong> Exertion or stress; relieved by <span class="hl-g">rest or sublingual GTN</span>.</li>
        </ul>
      </div>
      <div class="card-rose">
        <strong style="color:#991b1b;">Red Flags / Atypical Presentation</strong>
        <ul style="margin:4px 0 0 0;padding-left:16px;">
          <li><strong>High-Risk Groups:</strong> Elderly, <span class="hl-r">diabetic patients</span>, and women (dyspnea/diaphoresis only).</li>
          <li><strong>Dissection Clue:</strong> Sudden tearing pain radiating to back + <span class="hl-r">BP differential &gt; 20 mmHg</span>.</li>
          <li><strong>Nitrate Caution:</strong> <span class="hl-r">Avoid GTN in RV infarction</span> or systolic BP &lt; 90 mmHg.</li>
        </ul>
      </div>
    </div>
  </section>

  <section>
    <h2 class="sec-head"><span class="sec-num">2</span>ACS Subtype Comparison &amp; ECG Findings</h2>

    <table class="clinical">
      <thead>
        <tr>
          <th style="width:18%;">ACS Subtype</th>
          <th style="width:28%;">Classic ECG Pattern</th>
          <th style="width:22%;">Cardiac Biomarker (hs-cTn)</th>
          <th style="width:32%;">First-Line Reperfusion Strategy</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><span class="hl-p">STEMI</span></td>
          <td>Persistent ST elevation <span class="hl-b">&ge; 1 mm</span> in 2 contiguous leads or new LBBB</td>
          <td><strong>Elevated</strong> (rise &amp; fall &gt; 99th percentile URL)</td>
          <td><span class="hl-g">Primary PCI &le; 90 min</span> (or thrombolysis &le; 30 min if delayed)</td>
        </tr>
        <tr>
          <td><span class="hl-p">NSTEMI</span></td>
          <td>ST depression, T-wave inversion, or transient ECG change</td>
          <td><strong>Elevated</strong> (dynamic myocardial necrosis)</td>
          <td>Antithrombotic + risk-stratified <span class="hl-y">early invasive PCI</span> (no fibrinolysis)</td>
        </tr>
        <tr>
          <td><span class="hl-p">Unstable Angina</span></td>
          <td>Normal or nonspecific T-wave flattening</td>
          <td><span class="hl-g">Normal</span> (no myocyte necrosis)</td>
          <td>Dual antiplatelet therapy + anti-ischemic regimen + observation</td>
        </tr>
      </tbody>
    </table>

    <div class="svg-box">
      <svg width="100%" viewBox="0 0 640 120" style="max-width:600px;height:auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Normal sinus vs STEMI ST elevation ECG schematic">
        <!-- Grid background -->
        <rect x="8" y="8" width="296" height="92" rx="6" fill="#ecfdf5" stroke="#15803d" stroke-width="1.5"/>
        <text x="156" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Normal Sinus Complex</text>
        <path d="M 28 66 L 68 66 Q 76 54 84 66 L 106 66 L 112 73 L 122 33 L 132 76 L 140 66 L 176 66 Q 196 46 216 66 L 282 66" fill="none" stroke="#15803d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="122" y="92" text-anchor="middle" font-size="9" fill="#14532d">Isoelectric ST segment</text>

        <rect x="336" y="8" width="296" height="92" rx="6" fill="#fef2f2" stroke="#b91c1c" stroke-width="1.5"/>
        <text x="484" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Acute STEMI ("Tombstone")</text>
        <path d="M 356 68 L 396 68 Q 404 56 412 68 L 434 68 L 440 74 L 450 32 L 458 46 Q 486 41 516 58 L 548 68 L 610 68" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="432" y1="68" x2="520" y2="68" stroke="#dc2626" stroke-width="1" stroke-dasharray="3,3"/>
        <text x="484" y="92" text-anchor="middle" font-size="9" font-weight="700" fill="#991b1b">Convex ST Elevation above baseline</text>
      </svg>
      <div class="fig-cap">Figure 1. Schematic ECG comparison between isoelectric ST segment and acute STEMI convex ST elevation.</div>
    </div>
  </section>

  <section>
    <h2 class="sec-head"><span class="sec-num">3</span>Initial Ward Management Cascade</h2>

    <div class="flowchart-wrap">
      <div class="fc-box" style="border-color:#0b5394;">1. ABCDE + O&#8322;<br/><span style="font-size:7.6pt;font-weight:400;">If SpO&#8322; &lt; 90%</span></div>
      <div class="fc-arrow">&#8594;</div>
      <div class="fc-box" style="border-color:#0f766e;">2. 12-Lead ECG<br/><span style="font-size:7.6pt;font-weight:400;">Target &le; 10 min</span></div>
      <div class="fc-arrow">&#8594;</div>
      <div class="fc-box" style="border-color:#d97706;">3. DAPT Loading<br/><span style="font-size:7.6pt;font-weight:400;">Aspirin 300 mg + P2Y12</span></div>
      <div class="fc-arrow">&#8594;</div>
      <div class="fc-box" style="border-color:#15803d;">4. Reperfusion<br/><span style="font-size:7.6pt;font-weight:400;">PCI / Fibrinolysis</span></div>
    </div>

    <div class="callout callout-orange">
      <strong class="ct">Practical Ward Tip (Bengali Instructor Quote):</strong><br/>
      <span>“চেস্ট পেইনের রোগী আসলে আগে ১০ মিনিটের মধ্যে ECG করো, তারপর ব্যথা কমানোর সাথে সাথে <span class="hl-y">inferior MI / RV infarct</span> বাদ না দিয়ে কখনো GTN দেবে না।”</span>
    </div>

    <div class="callout callout-purple">
      <strong class="ct">Terminology Note — Killip Classification:</strong>
      <span class="hl-p">Killip I</span> (no heart failure), <span class="hl-p">Killip II</span> (basal crackles/S3), <span class="hl-p">Killip III</span> (frank pulmonary edema), <span class="hl-p">Killip IV</span> (cardiogenic shock — highest mortality).
    </div>

    <div class="callout callout-green">
      <strong class="ct">Gold-Standard Loading Checklist:</strong>
      Chewable <span class="hl-g">Aspirin 300 mg</span> + <span class="hl-g">Clopidogrel 300–600 mg</span> (or Ticagrelor 180 mg) + High-intensity Statin (<span class="hl-b">Atorvastatin 80 mg</span>) + Anticoagulation per STEMI/NSTEMI pathway.
    </div>
  </section>
</body>
</html>`;
