/**
 * Page names used in feature files, mapped to their real paths on the portal (found by inspection).
 * Lets a step say 'I open the "Billing Management" page address directly' without hard-coding URLs.
 */
export const routes: Record<string, string> = {
  'Sign In': '/login',
  'Forgot Password': '/forgot-password',
  'Reset Password': '/reset-password',
  'Set Password': '/set-password',
  Dashboard: '/dashboard',
  'Practice Management': '/practice-management',
  'Billing Management': '/billing-management',
  'Billing Details': '/billing-details',
  'Change Password': '/settings/change-password',
  'Subscription Management': '/settings/subscription-management',
  'Create New Payment Link': '/settings/subscription-management/create-payment-link',
  'Share Platform Link': '/settings/link',
};

export function routeFor(pageName: string): string {
  const path = routes[pageName];
  if (!path) throw new Error(`No route for page "${pageName}". Add it to src/config/routes.ts`);
  return path;
}
