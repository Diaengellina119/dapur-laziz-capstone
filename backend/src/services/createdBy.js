import jwt from 'jsonwebtoken';

export const resolveCreatedBy = (req) => {
  const fromBody = Number(req.body?.created_by);
  if (Number.isInteger(fromBody) && fromBody > 0) return fromBody;

  const [scheme, token] = String(req.headers?.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const fromToken = Number(decoded.id);
    return Number.isInteger(fromToken) && fromToken > 0 ? fromToken : null;
  } catch {
    return null;
  }
};
