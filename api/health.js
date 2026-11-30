const { applyCors, handleOptions } = require('./_cors');

module.exports = function health(req, res) {
  if (handleOptions(req, res)) return;
  applyCors(req, res);
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }
  res.status(200).json({ ok: true, service: 'ask-cheran-api', provider: 'inception', model: 'mercury-2.5', configured: Boolean(process.env.INCEPTION_API_KEY) });
};
