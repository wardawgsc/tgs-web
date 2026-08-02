const fs = require('fs');
const c = fs.readFileSync('C:/Projects/tgs-web/index.html', 'utf8');

// Find the form submit handler
let start = c.indexOf("'quoteForm').addEventListener('submit'");
if (start < 0) start = c.indexOf("quoteForm').addEventListener('submit'");

// Find the end of this function - look for the closing of the submit handler
// The submit handler ends when we find the next top-level statement like "// File upload"
let end = c.indexOf('// File upload display', start);

if (start >= 0 && end >= 0) {
    console.log('Submit handler:', c.substring(start, end));
} else {
    console.log('start:', start, 'end:', end);
    if (end >= 0) {
        console.log('Context before:', c.substring(end - 200, end + 100));
    }
}
