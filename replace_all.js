const fs = require('fs');

let content = fs.readFileSync('C:/Projects/tgs-web/index.html', 'utf8');

// Find the start: "// ===== LINE ITEMS" or "const servicePricing" 
// Actually we already replaced servicePricing, so let's find what's after the calcQuote function

// Find "// Add item button"
const addItemBtn = content.indexOf("// Add item button");
if (addItemBtn < 0) { console.log('addItemBtn not found'); process.exit(1); }

// Find "// File upload display"
const fileUpload = content.indexOf("// File upload display", addItemBtn);
if (fileUpload < 0) { console.log('fileUpload not found'); process.exit(1); }

// Find the end of file upload and before hero carousel
const heroCarousel = content.indexOf("// ===== HERO CAROUSEL", fileUpload);
if (heroCarousel < 0) { console.log('heroCarousel not found'); process.exit(1); }

console.log('Start:', addItemBtn, 'End:', heroCarousel);

const newJs = `// Quantity buttons
document.getElementById('qtyMinusBtn')?.addEventListener('click', function() {
    const inp = document.getElementById('quantity');
    let v = parseInt(inp?.value) || 1;
    if (v > 1) { inp.value = v - 1; calcQuote(); }
});
document.getElementById('qtyPlusBtn')?.addEventListener('click', function() {
    const inp = document.getElementById('quantity');
    let v = parseInt(inp?.value) || 1;
    if (v < 1000) { inp.value = v + 1; calcQuote(); }
});

// File upload display
const fileInput = document.getElementById('fileUpload');
const fileNameDisplay = document.getElementById('fileNameDisplay');
if (fileInput) {
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            const names = Array.from(this.files).map(f => f.name).join(', ');
            fileNameDisplay.textContent = this.files.length === 1 ? names : names + ' (+' + (this.files.length - 1) + ' more)';
        } else {
            fileNameDisplay.textContent = '';
        }
    });
}

document.getElementById('quoteForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const type = document.getElementById('projectType').value;
    const material = document.getElementById('material').value;
    const finish = document.getElementById('finish').value;
    const w = document.getElementById('width').value || 'N/A';
    const h = document.getElementById('height').value || 'N/A';
    const qty = document.getElementById('quantity').value || '1';
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const phone = document.getElementById('contactPhone').value;
    const company = document.getElementById('contactCompany').value;
    const description = document.getElementById('description').value;

    const fileInput = document.getElementById('fileUpload');

    const svcMap = {decals:'Decals & Stickers',labels:'Labels',storefront:'Storefront Graphics',vehicle:'Vehicle Graphics',signage:'Signage',wall:'Wall Decals & Murals',promo:'Promotional Products',largeformat:'Large Format Print',custom:'Custom Project'};
    const matMap = {standard:'Standard Vinyl',premium:'Premium Vinyl',clear:'Clear Vinyl',magnetic:'Magnetic'};
    const finMap = {gloss:'Gloss',matte:'Matte',satin:'Satin',none:'None'};

    let body = 'QUOTE REQUEST\\n';
    body += '===================\\n\\n';
    body += 'PROJECT DETAILS\\n';
    body += '--------------------------------\\n';
    body += 'Type: ' + (svcMap[type] || 'Not selected') + '\\n';
    body += 'Material: ' + (matMap[material] || 'Not selected') + '\\n';
    body += 'Finish: ' + (finMap[finish] || 'Not selected') + '\\n';
    body += 'Dimensions: ' + w + '" x ' + h + '"\\n';
    body += 'Quantity: ' + qty + '\\n';
    body += 'Design help: ' + (document.getElementById('designHelp').checked ? 'Yes' : 'No') + '\\n';
    body += 'Installation: ' + (document.getElementById('installServices').checked ? 'Yes' : 'No') + '\\n';

    if (description) {
        body += '\\nDescription:\\n' + description + '\\n';
    }

    if (fileInput && fileInput.files.length > 0) {
        body += '\\nFiles: ' + Array.from(fileInput.files).map(f => f.name).join(', ') + '\\n';
    }

    body += '\\n--- CONTACT ---\\n';
    body += 'Name: ' + name + '\\n';
    body += 'Email: ' + email + '\\n';
    body += 'Phone: ' + (phone || 'N/A') + '\\n';
    body += 'Company: ' + (company || 'N/A') + '\\n';

    const subject = encodeURIComponent('Quote Request - ' + (svcMap[type] || 'Custom Project'));
    const mailBody = encodeURIComponent(body);
    window.location.href = 'mailto:info@thegraphicsshop.ca?subject=' + subject + '&body=' + mailBody;

    const btn = this.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.innerHTML = 'Quote Request Opened';
    btn.style.pointerEvents = 'none';
    setTimeout(() => {
        btn.innerHTML = orig;
        btn.style.pointerEvents = '';
    }, 3000);
});

`;

const before = content.substring(0, addItemBtn);
const after = content.substring(heroCarousel);
const newContent = before + newJs + after;

fs.writeFileSync('C:/Projects/tgs-web/index.html', newContent, 'utf8');
console.log('Full replacement done');
