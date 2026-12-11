const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return;

  if (Array.isArray(obj)) {
    for (const item of obj) sanitizeObject(item);
    return;
  }

  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
      continue;
    }
    sanitizeObject(obj[key]);
  }
};

/**
 * Strips MongoDB query operator keys ($-prefixed or dotted) from incoming payloads.
 */
export const sanitizeInput = (req, _res, next) => {
  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);
  next();
};
