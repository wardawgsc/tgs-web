import re

with open('C:/Projects/tgs-web/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern to match the Global Form Rows through the four-col div
pattern = r'<!-- Global Form Rows -->.*?</div>\s*\n\s*<div class="quote-row four-col">.*?</div>\s*\n\s*</div>'

replacement = '''<div class="quote-row two-col">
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
                            </div>'''

new_content = re.sub(pattern, replacement, content, flags=re.DOTALL)

if new_content == content:
    print('No replacement made')
else:
    with open('C:/Projects/tgs-web/index.html', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print('Replacement successful')
