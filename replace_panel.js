const fs = require('fs');

const content = fs.readFileSync('C:/Projects/tgs-web/index.html', 'utf8');

const startMarker = '<!-- RIGHT: Estimate Panel -->';
const endIndex = content.indexOf('</div>\n                </div>\n            </div>\n        </div>\n    </section>', content.indexOf(startMarker));

if (endIndex === -1) {
    console.log('Could not find end marker');
    process.exit(1);
}

const newPanel = `<!-- RIGHT: Estimate Panel -->
                    <div class="estimate-panel" id="estimatePanel">
                        <h3>Project Estimate</h3>
                        <p class="estimate-subtitle">Your ballpark estimate updates as you go.</p>

                        <div class="estimate-breakdown-box">
                            <div class="size-readout" id="sizeReadout">
                                <span id="sizeText">Enter dimensions to see sqft</span>
                                <span id="sqftText" style="display:none;"></span>
                            </div>

                            <div id="estBreakdown"></div>

                            <div class="estimate-line estimate-labor-line" id="laborRow" style="display:none;">
                                <span class="est-label">Installation Labor</span>
                                <span class="est-value" id="estLabor">$0.00</span>
                            </div>

                            <div class="estimate-summary" id="estimateSummary">
                                <div class="estimate-line">
                                    <span class="est-label">Estimated Total</span>
                                    <span class="est-value" id="estTotal">$0.00</span>
                                </div>
                                <div class="estimate-line estimate-hst-line" id="hstRow" style="display:none;">
                                    <span class="est-label">HST (14%)</span>
                                    <span class="est-value" id="estHST">$0.00</span>
                                </div>
                                <div class="estimate-line-total">
                                    <span>With Tax</span>
                                    <span id="estFinal">$0.00</span>
                                </div>
                                <div class="rounding-note" id="roundingNote"></div>
                            </div>
                        </div>

                        <div class="estimate-deposit-note">
                            <strong>Deposit Required</strong>
                            <p>Note: 50% deposit required on all custom projects. The remaining balance is due upon completion before delivery or installation.</p>
                        </div>
                    </div>`;

const before = content.substring(0, content.indexOf(startMarker));
const after = content.substring(endIndex);
const newContent = before + newPanel + after;

fs.writeFileSync('C:/Projects/tgs-web/index.html', newContent, 'utf8');
console.log('Panel replacement successful');
