const minimumBytes = 32;

const developmentSecret = 'donatr-development-only-jwt-secret';

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET ?? '';

  if (Buffer.byteLength(secret) >= minimumBytes) return secret;

  // webpack replaces NODE_ENV with 'production' in production builds
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`JWT_SECRET must be set to at least ${minimumBytes} bytes in production`);
  }

  console.warn(`JWT_SECRET is missing or shorter than ${minimumBytes} bytes, using the development secret`);
  return developmentSecret;
};

export default getJwtSecret;
