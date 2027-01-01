export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return
  const { sweep } = await import('./lib/orders'), { flush } = await import('./lib/mail')
  const run = () => { sweep().catch((e) => console.error('sweep', e)); flush() }
  setInterval(run, 5 * 60e3).unref()
}
