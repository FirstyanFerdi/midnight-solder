import { createServer } from 'vite';

async function main() {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const mod = await vite.ssrLoadModule('/scripts/simulateEconomy.ts');
    const runsArg = Number(process.argv[2]);
    const runs = Number.isFinite(runsArg) && runsArg > 0 ? runsArg : 500;
    const result = mod.runAllEconomySimulations(runs);
    console.log(JSON.stringify(result, null, 2));

    const checksOk =
      result.checks.biasaDay14Gte70 &&
      result.checks.pemulaDay14Gte35 &&
      result.checks.ahliDay14Gte95 &&
      result.checks.ahliWithin160PctOfBiasa &&
      result.checks.styleSpreadWithin15Pct;

    if (!checksOk) {
      process.exitCode = 2;
    }
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
