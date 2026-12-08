const sharp = require('sharp');

// Não guarda imagens no cache interno do sharp: economiza memória no servidor grátis (512 MB)
sharp.cache(false);

// Converte a foto enviada em duas versões WebP: média (900px) e miniatura (400px).
// O sharp remove os metadados (como o GPS do celular).
async function processarImagem(buffer) {
  try {
    const medio = await sharp(buffer, { limitInputPixels: 40_000_000 })
      .rotate() // corrige a orientação do celular (EXIF)
      .resize({ width: 900, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    // A miniatura sai da versão média (bem menor): gasta muito menos memória
    const thumb = await sharp(medio)
      .resize({ width: 400, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();

    return { thumb, medio };
  } catch (erro) {
    const e = new Error('Uma das fotos não é uma imagem válida.');
    e.code = 'IMAGEM_INVALIDA';
    throw e;
  }
}

module.exports = { processarImagem };
