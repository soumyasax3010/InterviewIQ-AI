// Offline resume text extraction.
// Runs entirely in the browser — the uploaded file is never sent anywhere.
// PDF: pdfjs-dist (worker loaded from CDN matching the installed version).
// DOCX: mammoth (prebuilt browser bundle).
// TXT: native File.text().

export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

const PDF_TYPES = ['application/pdf'];
const DOCX_TYPES = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function classifyFile(file) {
  const name = (file.name || '').toLowerCase();
  const type = file.type || '';

  if (name.endsWith('.pdf') || PDF_TYPES.includes(type)) return 'pdf';
  if (name.endsWith('.docx') || DOCX_TYPES.includes(type)) return 'docx';
  return null;
}

export function validateResumeFile(file) {
  if (!file) return 'Please choose a file.';
  const kind = classifyFile(file);
  if (!kind) return 'Unsupported file type. Please upload a PDF or DOCX resume.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_RESUME_BYTES) return 'This file is larger than 10 MB. Please upload a smaller resume.';
  return null;
}

async function extractPdfText(arrayBuffer) {
  // Dynamic import keeps pdfjs out of the main bundle and avoids SSR.
  const pdfjsLib = await import('pdfjs-dist');
  // Use the worker that matches the installed version (loaded from CDN).
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // Reconstruct line breaks using item transform Y positions for readability.
    let lastY = null;
    let line = '';
    const lines = [];
    for (const item of content.items) {
      if (item.str === undefined) continue;
      const y = item.transform ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 2) {
        lines.push(line.trim());
        line = '';
      }
      line += item.str;
      if (item.hasEOL) {
        lines.push(line.trim());
        line = '';
      }
      lastY = y;
    }
    if (line.trim()) lines.push(line.trim());
    pages.push(lines.join('\n'));
  }
  return pages.join('\n\n');
}

async function extractDocxText(arrayBuffer) {
  // mammoth.browser is a self-contained UMD/browserify bundle. Webpack exposes
  // its `module.exports` on the namespace `.default`, so handle both shapes.
  const mod = await import('mammoth/mammoth.browser');
  const mammoth = mod.default || mod;
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value || '';
}

// Public API: returns plain text. Throws friendly Error on failure.
export async function extractResumeText(file) {
  const validationError = validateResumeFile(file);
  if (validationError) throw new Error(validationError);

  const kind = classifyFile(file);

  try {
    if (kind === 'pdf') {
      const arrayBuffer = await file.arrayBuffer();
      return await extractPdfText(arrayBuffer);
    }
    if (kind === 'docx') {
      const arrayBuffer = await file.arrayBuffer();
      return await extractDocxText(arrayBuffer);
    }
  } catch (error) {
    if (error?.name === 'PasswordException') {
      throw new Error('This PDF is password protected. Please upload an unprotected resume.');
    }
    if (error?.name === 'InvalidPDFException') {
      throw new Error('This PDF could not be read. It may be corrupted or not a real PDF.');
    }
    throw new Error(`Could not read this ${kind.toUpperCase()} file. ${error?.message || 'Parsing failed.'}`);
  }

  throw new Error('Unsupported file type.');
}
