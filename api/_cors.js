const allowedOrigins = new Set([
  'https://cheran-portfolio-alpha.vercel.app',
  'https://www.cheran-portfolio-alpha.vercel.app',
  'https://cheran.vercel.app',
  'https://www.cheran.vercel.app',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://localhost:4174'
]);

function applyCors(req, res) {
  const origin = req.headers?.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function handleOptions(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

module.exports = { applyCors, handleOptions };
