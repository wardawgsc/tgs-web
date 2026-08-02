const fs = require('fs');

const content = fs.readFileSync('C:/Projects/tgs-web/index.html', 'utf8');

// Find the start of the pricing section and the end of the form submission section
const startMarker = 'const servicePricing = {';
const endMarker = "// Initialize with one item";

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
    console.log('Could not find markers');
    process.exit(1);
}

console.log('Start at:', startIndex);
console.log('End at:', endIndex);

const newPricing = `// ===== SIMPLIFIED QUOTE CALCULATOR =====
const serviceRates = {
    decals:        { rate: 5,   label: 'Decals & Stickers' },
    labels:        { rate: 8,   label: 'Labels' },
    storefront:    { rate: 10,  label: 'Storefront Graphics' },
    vehicle:       { rate: 12,  label: 'Vehicle Graphics' },
    signage:       { rate: 14,  label: 'Signage' },
    wall:          { rate: 6,   label: 'Wall Decals & Murals' },
    promo:         { rate: 7,   label: 'Promotional Products' },
    largeformat:   { rate: 8,   label: 'Large Format Print' },
    custom:        { rate: 15,  label: 'Custom Project' }
};

const materialMult = { standard: 1.0, premium: 1.25, clear: 1.35, magnetic: 1.5, other: 1.1 };
const finishMult = { gloss: 1.0, matte: 1.08, satin: 1.05, none: 1.0 };

function calcQuote() {
    const type = document.getElementById('projectType')?.value;
    const material = document.getElementById('material')?.value || 'standard';
    const finish = document.getElementById('finish')?.value || 'gloss';
    const w = parseFloat(document.getElementById('width')?.value) || 0;
    const h = parseFloat(document.getElementById('height')?.value) || 0;
    const qty = parseInt(document.getElementById('quantity')?.value) || 1;
    const designHelp = document.getElementById('designHelp')?.checked;
    const install = document.getElementById('installServices')?.checked;

    // Size display
    const sizeText = document.getElementById('sizeText');
    const sqftText = document.getElementById('sqftText');
    if (w > 0 && h > 0) {
        const sqft = (w * h) / 144 * qty;
        sizeText.textContent = qty + 'x' + w + '" x ' + h + '"';
        sqftText.style.display = 'inline';
        sqftText.textContent = '  (' + sqft.toFixed(1) + ' sqft total)';
    } else {
        sizeText.textContent = 'Select a project type';
        sqftText.style.display = 'none';
    }

    // Update quantity display
    const qtyDisplay = document.getElementById('qtyDisplay');
    if (qtyDisplay) qtyDisplay.textContent = qty;

    if (!type) {
        updateEstimatePanel({ total: 0, hst: 0, final: 0, labor: 0, note: '' });
        return;
    }

    const svc = serviceRates[type];
    const mat = materialMult[material] || 1;
    const fin = finishMult[finish] || 1;

    let base = svc.rate;
    if (w > 0 && h > 0) {
        const sqft = (w * h) / 144;
        base = sqft * svc.rate;
    }

    let total = base * qty * mat * fin;

    // Quantity discount
    if (qty >= 100) total *= 0.80;
    else if (qty >= 50) total *= 0.85;
    else if (qty >= 25) total *= 0.90;
    else if (qty >= 10) total *= 0.95;

    // Add-ons
    let labor = 0;
    if (designHelp) total += 100;
    if (install) { total += 150; labor = 150; }

    // Round to nearest $5
    const rawTotal = total + labor;
    const rounded = Math.ceil(rawTotal / 5) * 5;
    const note = 'Ballpark estimate — prices rounded to nearest $5.';

    updateEstimatePanel({
        total: rounded,
        hst: rounded * 0.14,
        final: rounded + rounded * 0.14,
        labor,
        note,
        breakdown: [
            { label: svc.label, value: base.toFixed(2) },
            ...(material !== 'standard' ? [{ label: 'Material upgrade', value: (base * (mat - 1)).toFixed(2) }] : []),
            ...(finish !== 'gloss' ? [{ label: 'Finish upgrade', value: (base * (fin - 1)).toFixed(2) }] : []),
            ...(designHelp ? [{ label: 'Design help', value: '100' }] : []),
            ...(labor > 0 ? [{ label: 'Installation', value: labor }] : [])
        ]
    });
}

function updateEstimatePanel(q) {
    const bd = document.getElementById('estBreakdown');
    let html = '';
    q.breakdown?.forEach(b => {
        html += '<div class="estimate-line"><span class="est-label">' + b.label + '</span><span class="est-value">$' + Number(b.value).toFixed(2) + '</span></div>';
    });
    bd.innerHTML = html;

    const laborRow = document.getElementById('laborRow');
    const estLabor = document.getElementById('estLabor');
    if (q.labor > 0) {
        laborRow.style.display = 'flex';
        estLabor.textContent = '$' + q.labor.toFixed(2);
    } else {
        laborRow.style.display = 'none';
    }

    document.getElementById('estTotal').textContent = '$' + q.total.toFixed(2);

    const hstRow = document.getElementById('hstRow');
    const estHST = document.getElementById('estHST');
    if (q.total > 0) {
        hstRow.style.display = 'flex';
        estHST.textContent = '$' + q.hst.toFixed(2);
    } else {
        hstRow.style.display = 'none';
    }

    const estFinal = document.getElementById('estFinal');
    estFinal.textContent = '$' + q.final.toFixed(2);

    document.getElementById('roundingNote').textContent = q.note || '';
}

// Bind events
['projectType','material','finish','width','height','quantity','designHelp','installServices'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', calcQuote);
        el.addEventListener('change', calcQuote);
    }
});

document.getElementById('qtyMinusBtn')?.addEventListener('click', function() {
    const inp = document.getElementById('quantity');
    let v = parseInt(inp?.value) || 1;
    if (v > 1) { inp.value = v - 1; calcQuote(); }
});
document.getElementById('qtyPlusBtn')?.addEventListener('click', function() {
    const inp = document.getElementById('quantity');
    let v = parseInt(inp?.value) || 1;
    if (v < 1000) { inp.value = v + 1; calcQuote(); }
});`;

const before = content.substring(0, startIndex);
const after = content.substring(endIndex);
const newContent = before + newPricing + after;

fs.writeFileSync('C:/Projects/tgs-web/index.html', newContent, 'utf8');
console.log('Pricing replacement successful');
