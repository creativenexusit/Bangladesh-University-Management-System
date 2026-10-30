import jwt from 'jsonwebtoken';

export interface TokenPayload {
  userId: string;
  role: string;
  departmentRole: string;
  departmentId: string | null;
  tokenVersion: number;
}

export const generateTokens = (user: {
  _id: any;
  role: string;
  departmentRole: string;
  departmentId?: any;
  tokenVersion?: number;
}): { accessToken: string; refreshToken: string } => {
  const payload: TokenPayload = {
    userId: user._id.toString(),
    role: user.role,
    departmentRole: user.departmentRole,
    departmentId: user.departmentId ? user.departmentId.toString() : null,
    tokenVersion: user.tokenVersion || 0,
  };

  const accessToken = jwt.sign(
    payload,
    process.env.JWT_SECRET || 'dailycampus_default_secret_key',
    { expiresIn: '1d' }
  );

  const refreshToken = jwt.sign(
    { userId: user._id.toString(), tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_REFRESH_SECRET || 'dailycampus_default_refresh_key',
    { expiresIn: '30d' }
  );

  return { accessToken, refreshToken };
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(
    token,
    process.env.JWT_SECRET || 'dailycampus_default_secret_key'
  ) as TokenPayload;
};

export const verifyRefreshToken = (token: string): { userId: string; tokenVersion: number } => {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET || 'dailycampus_default_refresh_key'
  ) as { userId: string; tokenVersion: number };
};
