import { app } from './app';

/**
 * Server bootstrap for the application.
 *
 * Example usage:
 *   node dist/server.js
 */

// Could specify in the cloud in the future
// Set fallback in case undefined, ts safe
const PORT: number = parseInt(process.env.PORT || '3000', 10);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
