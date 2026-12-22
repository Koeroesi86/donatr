const path = require('node:path');
const serverConfig = require('../../build/serverConfig');

module.exports = {
  portHttp: 3100,
  portHttps: 3543,
  servers: [
    {
      ...serverConfig,
      hostname: 'localhost',
      options: {
        ...serverConfig.options,
        root: path.resolve(__dirname, '../../build/public'),
        env: {
          DATA_BASE_PATH: path.resolve(__dirname, '../../.cache/e2e-data'),
          PUBLIC_URL: 'http://localhost:3100/',
          // production builds refuse to start without one, this one protects nothing
          JWT_SECRET: 'donatr-e2e-only-secret-protects-nothing',
        },
      },
    },
  ],
};
