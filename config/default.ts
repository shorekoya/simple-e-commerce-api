export default {
  port: process.env.PORT || 1337,
  dbUri: process.env.DB_URI || '',
  saltWorkFactor: 10,
  accessTokenTtl: '15m',
  refreshTokenTtl: '7d',
  jwtSecret: process.env.JWT_SECRET || '',
};
