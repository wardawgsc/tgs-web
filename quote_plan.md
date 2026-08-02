# Simplified Live Quote System — Plan

## Vision

A **fast, friendly ballpark quote** that lets users get instant pricing in 5–10 seconds. No line-item complexity, no inventory lookups, no multi-item workflows. Just: pick a project type → enter dimensions → see a price.

Inspired by competitor simplicity: Sticker Mule's 3-step order flow, VinylWorks' single-quote calculator, and Vinyl Studio's clean product-focused forms.

---

## What Stays the Same

| Element | Status |
|---------|--------|
| Form fields (project type, dimensions, quantity, material, finish) | Kept as-is |
| Contact fields (name, email, phone, company) | Kept as-is |
| File upload + description | Kept as-is |
| mailto: form submission | Kept as-is |
| 50% deposit note | Kept as-is |
| Current `calcQuote()` function | Already simplified — good baseline |

---

## What Changes

### 1. Simplify the Estimate Panel

**Current** (line-item breakdown with material upgrades, finish upgrades, design help, installation):

```
Decals & Stickers          $12.00
Material upgrade           $3.00
Finish upgrade             $1.20
Installation               $150.00
Estimated Total            $166.00
HST (14%)                  $23.24
With Tax                   $189.24
```

**New** (single rounded estimate, no sub-breakdown):

```
Estimated Total            $170
Ballpark — rounded to $5

HST (14%)                  $23.80
With Tax                   $193.80

50% deposit required
```

### 2. Replace Sub-Item Breakdown with a Single Total

Instead of showing every line-item cost component (material upgrade, finish upgrade, etc.), just show:

1. **Estimated Total** — the rounded ballpark
2. **HST (14%)** — conditional (hidden when total = 0)
3. **With Tax** — the final number in large teal text

Everything stays the same: rounding to $5, deposit note, etc.

### 3. Streamline the Estimate Panel HTML

Current estimate panel structure:
```html
<div id="estBreakdown"></div>           <!-- dynamic sub-items -->
<div id="laborRow" style="display:none;"> <!-- installation -->
<div id="estimateSummary">              <!-- total, HST, final -->
```

New estimate panel:
```html
<div id="estimateSummary">              <!-- single total, HST, final -->
    <div class="estimate-line">
        <span class="est-label">Estimated Total</span>
        <span class="est-value" id="estTotal">$0.00</span>
    </div>
    <div class="estimate-line" id="hstRow" style="display:none;">
        <span class="est-label">HST (14%)</span>
        <span class="est-value" id="estHST">$0.00</span>
    </div>
    <div class="estimate-line-total">
        <span>With Tax</span>
        <span id="estFinal">$0.00</span>
    </div>
    <div class="rounding-note" id="roundingNote"></div>
</div>
```

Remove the `estBreakdown` container and the `laborRow` entirely.

### 4. Simplify `calcQuote()` Logic

The current calculator logic is already clean:

```js
// Base rate from service type
let base = svc.rate;

// If dimensions given: sqft × rate
if (w > 0 && h > 0) {
    const sqft = (w * h) / 144;
    base = sqft * svc.rate;
}

// Apply quantity, material multiplier, finish multiplier
let total = base * qty * mat * fin;

// Quantity discount (tiered)
if (qty >= 100) total *= 0.80;
else if (qty >= 50) total *= 0.85;
else if (qty >= 25) total *= 0.90;
else if (qty >= 10) total *= 0.95;

// Add-ons
if (designHelp) total += 100;
if (install) total += 150;

// Round to nearest $5
const rounded = Math.ceil((total + labor) / 5) * 5;
```

**No changes needed to this logic.** It's already simplified and works well.

### 5. Simplify `updateEstimatePanel()`

Current implementation builds HTML for each sub-item (breakdown array).

New implementation: no breakdown, just update the single total + HST + final:

```js
function updateEstimatePanel(q) {
    const estTotal = document.getElementById('estTotal');
    const hstRow = document.getElementById('hstRow');
    const estHST = document.getElementById('estHST');
    const estFinal = document.getElementById('estFinal');
    const roundingNote = document.getElementById('roundingNote');

    estTotal.textContent = '$' + q.total.toFixed(2);

    if (q.total > 0) {
        hstRow.style.display = 'flex';
        estHST.textContent = '$' + q.hst.toFixed(2);
        estFinal.textContent = '$' + q.final.toFixed(2);
    } else {
        hstRow.style.display = 'none';
        estHST.textContent = '$0.00';
        estFinal.textContent = '$0.00';
    }

    roundingNote.textContent = q.note || '';
}
```

### 6. Simplify the Size Readout

Current: shows dimensions + sqft + per-item breakdown.

New: keep the size readout but remove any per-item references. Just display:

```html
<div class="size-readout" id="sizeReadout">
    <span id="sizeText">Select dimensions</span>
    <span id="sqftText" style="display:none;"></span>
</div>
```

When dimensions are entered:
```
1x 12" x 12"  (1.0 sqft)
```

---

## Visual Design

The estimate panel stays in its current layout: right side of the quote form (4fr on desktop, stacked on mobile).

No CSS changes required — all existing `.estimate-line`, `.estimate-summary`, `.rounding-note` classes are still valid.

Only change: remove `.estimate-breakdown-box` child elements (`#estBreakdown`, `#laborRow`) from the HTML.

---

## User Flow

1. User lands on quote section
2. Selects project type (e.g., "Decals & Stickers")
3. Enters dimensions (e.g., 12" x 12")
4. Adjusts quantity (e.g., 10)
5. Optionally selects material (Standard/Premium) and finish (Gloss/Matte)
6. Optionally checks "design help" or "installation"
7. **Estimate updates live** showing a ballpark total rounded to the nearest $5
8. User submits form via mailto

Total interaction time: **5–10 seconds** for most users.

---

## Pricing Tiers (from `serviceRates`)

| Project Type | Rate per sqft |
|--------------|---------------|
| Decals & Stickers | $5 |
| Labels | $8 |
| Storefront Graphics | $10 |
| Vehicle Graphics | $12 |
| Signage | $14 |
| Wall Decals & Murals | $6 |
| Promotional Products | $7 |
| Large Format Print | $8 |
| Custom Project | $15 |

Material multipliers: Standard (1.0×), Premium (1.25×), Clear (1.35×), Magnetic (1.5×)
Finish multipliers: Gloss (1.0×), Matte (1.08×), Satin (1.05×)
Quantity discounts: 10+ (5%), 25+ (10%), 50+ (15%), 100+ (20%)

---

## Risk & Considerations

1. **Ballpark precision** — These are estimates, not firm quotes. The rounding note makes this explicit.
2. **No line-item flexibility** — Users can only quote one project at a time. If they need multiple, they submit one request and the team handles it manually (via mailto).
3. **Substrate not priced separately** — Substrate selection stays in the dropdown for reference only, no pricing impact.
4. **Installation labor flat-rate** — Currently a flat $150 add-on, not hourly. This is intentional for simplicity.

---

## Summary

**Files modified:** `C:\Projects\tgs-web\index.html` (one file only)

**Changes:**
1. Remove `#estBreakdown` and `#laborRow` from estimate panel HTML
2. Simplify `calcQuote()` to only set the total + note (remove breakdown array)
3. Simplify `updateEstimatePanel()` to only update total/HST/final (remove breakdown HTML generation)
4. No new dependencies, no new scripts, no new CSS

**Result:** A clean, single-number ballpark estimate that updates instantly as the user fills out the form.
