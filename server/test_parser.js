/**
 * Test script for the AI Resume Parser endpoint
 * Creates a sample PDF in memory and sends it to /api/parse/resume
 */
const http = require('http');
const path = require('path');
const fs = require('fs');

// Check if there are any real PDFs in the Downloads folder to test with
const downloadsDir = 'C:\\Users\\Dell\\Downloads';
let testFile = null;

// Look for any PDF file in Downloads
if (fs.existsSync(downloadsDir)) {
    const files = fs.readdirSync(downloadsDir);
    const pdfFile = files.find(f => f.toLowerCase().endsWith('.pdf'));
    if (pdfFile) {
        testFile = path.join(downloadsDir, pdfFile);
        console.log(`Found test PDF: ${pdfFile}`);
    }
}

if (!testFile) {
    console.log('No PDF found in Downloads. Creating a minimal test PDF...');
    const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
4 0 obj
<< /Length 580 >>
stream
BT
/F1 16 Tf
72 720 Td
(Akash Saxena) Tj
/F1 10 Tf
0 -20 Td
(akash.saxena@gmail.com | +91 9876543210 | Bangalore, India) Tj
0 -15 Td
(GitHub: github.com/akashsaxena04 | LinkedIn: linkedin.com/in/akashsaxena) Tj
0 -30 Td
/F1 12 Tf
(Professional Summary) Tj
/F1 10 Tf
0 -18 Td
(Full-stack developer with 2+ years of experience building scalable web applications) Tj
0 -15 Td
(using React, Node.js, and MongoDB. Passionate about creating intuitive user experiences.) Tj
0 -30 Td
/F1 12 Tf
(Skills) Tj
/F1 10 Tf
0 -18 Td
(JavaScript, React, Node.js, Express, MongoDB, Python, Docker, Git, AWS, TypeScript) Tj
0 -30 Td
/F1 12 Tf
(Education) Tj
/F1 10 Tf
0 -18 Td
(B.Tech Computer Science - VIT University 2024) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000314 00000 n 
0000000266 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
948
%%EOF`;

    testFile = path.join(__dirname, 'test_resume.pdf');
    fs.writeFileSync(testFile, pdfContent);
    console.log('Created test PDF at:', testFile);
}

// Read the file
const fileBuffer = fs.readFileSync(testFile);
const fileName = path.basename(testFile);

// Build multipart form data manually
const boundary = '----FormBoundary' + Math.random().toString(36).substring(2);
const CRLF = '\r\n';

const header = `--${boundary}${CRLF}Content-Disposition: form-data; name="file"; filename="${fileName}"${CRLF}Content-Type: application/pdf${CRLF}${CRLF}`;
const footer = `${CRLF}--${boundary}--${CRLF}`;

const body = Buffer.concat([
    Buffer.from(header),
    fileBuffer,
    Buffer.from(footer)
]);

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/parse/resume',
    method: 'POST',
    headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
    }
};

console.log('\n🚀 Sending resume to /api/parse/resume...\n');

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        try {
            const result = JSON.parse(data);
            console.log(`✅ Status: ${res.statusCode}`);
            console.log(`📋 Method used: ${result.method || 'unknown'}`);
            console.log('\n📄 Parsed Resume Data:');
            console.log(JSON.stringify(result.data, null, 2));
            
            if (result.success) {
                console.log('\n🎉 TEST PASSED — Resume parser is working!');
            } else {
                console.log('\n❌ TEST FAILED — ', result.error);
            }
        } catch (e) {
            console.log('❌ Failed to parse response:', data);
        }

        // Cleanup test file if we created it
        const createdTestFile = path.join(__dirname, 'test_resume.pdf');
        if (fs.existsSync(createdTestFile)) {
            fs.unlinkSync(createdTestFile);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ Connection error:', e.message);
    console.log('Make sure the server is running on port 5000');
});

req.write(body);
req.end();
