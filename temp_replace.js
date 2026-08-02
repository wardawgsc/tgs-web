const fs = require('fs');

const content = fs.readFileSync('C:/Projects/tgs-web/index.html', 'utf8');

// Find the section by looking for the markers
const startMarker = '<!-- Global Form Rows -->';
const endMarker = '<!-- Submit button (full width) -->';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
    console.log('Could not find markers');
    process.exit(1);
}

console.log('Found start at', startIndex, 'and end at', endIndex);

const newHtml = `<div class="quote-row two-col">
                                <div class="quote-field">
                                    <label>Project Description</label>
                                    <textarea id="description" name="description" placeholder="Colors, deadline, surface details, or any special requirements."></textarea>
                                </div>
                                <div class="quote-field">
                                    <label>Upload File(s)</label>
                                    <div class="file-upload-area" id="fileUploadArea">
                                        <input type="file" id="fileUpload" name="fileUpload" multiple accept=".pdf,.ai,.psd,.svg,.png,.jpg,.jpeg,.eps,.webp">
                                        <div class="file-upload-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                                <polyline points="17 8 12 3 7 8"/>
                                                <line x1="12" y1="3" x2="12" y2="15"/>
                                            </svg>
                                            <span class="file-upload-text">Upload file(s)</span>
                                            <span class="file-upload-hint">PDF, AI, PSD, SVG, PNG, JPG</span>
                                        </div>
                                        <div class="file-name-display" id="fileNameDisplay"></div>
                                    </div>
                                </div>
                            </div>

                            <div class="quote-row two-col">
                                <div class="quote-field">
                                    <label>Name *</label>
                                    <input type="text" id="contactName" name="contactName" placeholder="Your name" required>
                                </div>
                                <div class="quote-field">
                                    <label>Email *</label>
                                    <input type="email" id="contactEmail" name="contactEmail" placeholder="you@example.com" required>
                                </div>
                            </div>

                            <div class="quote-row two-col">
                                <div class="quote-field">
                                    <label>Phone</label>
                                    <input type="tel" id="contactPhone" name="contactPhone" placeholder="289 000 0000">
                                </div>
                                <div class="quote-field">
                                    <label>Company</label>
                                    <input type="text" id="contactCompany" name="contactCompany" placeholder="Company">
                                </div>
                            </div>

                            <div class="quote-row checkboxes-row">
                                <label class="checkbox-inline-label">
                                    <input type="checkbox" id="designHelp" name="designHelp">
                                    <span>I need design help</span>
                                </label>
                                <label class="checkbox-inline-label">
                                    <input type="checkbox" id="installServices" name="installServices">
                                    <span>I need installation services</span>
                                </label>
                            </div>

                            <!-- Submit button (full width) -->`;

const before = content.substring(0, startIndex);
const after = content.substring(endIndex);
const newContent = before + newHtml + after;

fs.writeFileSync('C:/Projects/tgs-web/index.html', newContent, 'utf8');
console.log('Replacement successful');
