/*

    ____   ___   _      ____      _      ____  _____
   / ___| / _ \ | |    |  _ \    / \    / ___|| ____|
  | |  _ | | | || |    | | | |  / _ \  | |  _ |  _|
  | |_| || |_| || |___ | |_| | / ___ \ | |_| || |___
   \____| \___/ |_____||____/ /_/   \_\ \____||_____|
                            /\
                            \/
  Goldage Jewellery Limited
  Hong Kong fine jewellery, made for trade

  Developer: Prinseyy

*/

// GET /api/health — tells the website whether online submissions are switched on.
// The site stays in demo mode (browser-only) until at least one of database or email is configured.
import { backendStatus, json } from '../lib/core.mjs';

export default async () => json(200, { live: true, ...backendStatus() });

export const config = { path: '/api/health' };
