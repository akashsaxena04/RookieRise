const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

const downloadsDir = 'c:\\Users\\Dell\\Downloads';

const pdfFiles = [
  '1-1d762c1e-733b-4fff-9d5f-23eb7f97563f.pdf',
  '1-99eb7641-da5d-40e4-a91e-6bc98169a0f3.pdf',
  '1-f68f9f13-2891-4583-912d-a20f5b343248.pdf',
  'Ask AI.pdf',
  'autoCV.pdf',
  'cv-akash-saxena.pdf'
];

async function main() {
  for (const filename of pdfFiles) {
    const filePath = path.join(downloadsDir, filename);
    if (!fs.existsSync(filePath)) {
      console.log(`File not found: ${filename}`);
      continue;
    }
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      console.log(`\n=========================================`);
      console.log(`FILE: ${filename}`);
      console.log(`=========================================`);
      console.log(data.text.substring(0, 1500));
    } catch (err) {
      console.error(`Error reading ${filename}:`, err);
    }
  }
}

main();
