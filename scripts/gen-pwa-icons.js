// Gera ícones PWA mínimos (1x1 PNG) para o manifest.
// Para ícones reais, substitua por arquivos 192x192 e 512x512 em public/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const minimalPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const publicDir = path.join(__dirname, '..', 'public');
const iconsDir = path.join(publicDir, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), minimalPng);
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), minimalPng);
console.log('Ícones PWA criados em public/icons/');
console.log('Dica: substitua por ícones 192x192 e 512x512 para melhor aparência.');
