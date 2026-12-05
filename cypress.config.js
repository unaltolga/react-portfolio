import { defineConfig } from 'cypress';

// End-to-end tests for the portfolio (cypress/e2e).
// By default they run against the local dev servers. To test the live site:
//   CYPRESS_BASE_URL=https://react-portfolio-tau-fawn-59.vercel.app \
//   CYPRESS_apiUrl=https://portfolio-backend-sand-three.vercel.app npx cypress run
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    viewportWidth: 1280,
    viewportHeight: 800,
    // The backend on Vercel can take a few seconds to wake up.
    defaultCommandTimeout: 10000,
    requestTimeout: 20000,
    video: false,
    env: {
      // Backend address, used to prepare and clean up test data.
      apiUrl: 'http://localhost:3000'
    }
  }
});
