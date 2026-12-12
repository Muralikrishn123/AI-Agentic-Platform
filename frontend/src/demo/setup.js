// Imported first in main.jsx so the mock API and demo login exist
// before AuthContext reads localStorage at module load.
import { installDemoApi } from './mockApi';

export const IS_DEMO = import.meta.env.VITE_DEMO === 'true';

if (IS_DEMO) {
  installDemoApi();
}
