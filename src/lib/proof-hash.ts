/**
 * Browser-safe SHA-256 digest generator for FieldSignal 360 receipts &
 * organic batch certificates. Matches the exact payload anchored via
 * Solana Memo instructions in docs/blockchain-solana.md.
 */
export async function computeProofHash(payload: Record<string, unknown>): Promise<string> {
  const canonical = JSON.stringify(
    Object.keys(payload)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = payload[key]
        return acc
      }, {})
  )

  const bytes = new TextEncoder().encode(canonical)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
