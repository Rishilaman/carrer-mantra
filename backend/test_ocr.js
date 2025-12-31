import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';

console.log('Starting Tesseract test...');

// Create a simple text image buffer if possible, or just fail if no image
// Since we don't have an image, we can try to recognize a buffer of zeros (will fail but test import)
// Or better, we can just check if recognize function exists and runs without crashing immediately.

try {
    console.log('Tesseract imported successfully.');
    console.log('Tesseract version:', Tesseract.version);

    // We can't easily generate an image without canvas or existing file.
    // Let's just exit.
    console.log('Test complete (import verification only).');
} catch (error) {
    console.error('Error:', error);
}
