'use client'
export default function Bad({ reset }: { reset: () => void }) { return <main className="pg"><section className="p em"><b>This page did not open</b><p>Your work is safe. Please try once more.</p><p><button className="b wine" type="button" onClick={reset}>Try again</button></p></section></main> }
