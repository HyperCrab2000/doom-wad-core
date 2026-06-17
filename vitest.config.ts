import { defineConfig } from 'vitest/config';
import os from 'node:os';

const cpuCount = os.cpus().length;
const maxWorkers = Math.max(2, cpuCount - 1);

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
    pool: 'forks',
    maxWorkers,
    fileParallelism: true,
  },
});
