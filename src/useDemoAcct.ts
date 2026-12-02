import { useApp } from './store';

// The paper account (name, starting balance, leverage, reset point) now lives in the app store, so the Journal, Paper Trade, the Scanner robot and the
// Paper Account page all read the SAME account. It is saved on this phone (key demo_account_v1) and in the cloud backup.
export function useDemoAcct() {
  const { acct, setAcct } = useApp();
  return { acct, setAcct };
}
