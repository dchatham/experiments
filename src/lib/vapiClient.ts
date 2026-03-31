import Vapi from '@vapi-ai/web';

// Public key only — never use the private key in frontend code
export const VAPI_PUBLIC_KEY = '49190fcd-e847-4a10-a5ef-cbe2007dfb90';

// Set this to your Vapi assistant ID from dashboard.vapi.ai
// Leave empty to use the inline assistant config below
export const VAPI_ASSISTANT_ID = '';

// Singleton instance — import this wherever you need Vapi
let _vapi: Vapi | null = null;

export function getVapi(): Vapi {
  if (!_vapi) {
    _vapi = new Vapi(VAPI_PUBLIC_KEY);
  }
  return _vapi;
}
