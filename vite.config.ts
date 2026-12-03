import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mockPartner } from './mock/partner.ts';

export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'mock' && mockPartner],
}));
