const target = process.argv[2];
if (!target || !/^https?:\/\//.test(target)) throw new Error('Provide the deployed HTTP(S) URL.');

async function check() {
  const url = new URL(target);
  url.searchParams.set('deployment-check', Date.now().toString());
  const response = await fetch(url, {cache: 'no-store', signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error(`Page returned HTTP ${response.status}`);
  const html = await response.text();
  if (/src=["'][^"']*\/src\//.test(html)) throw new Error('GitHub is serving unbuilt source HTML. Set repository Settings > Pages > Source to GitHub Actions.');
  const assets = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))["']/g)].map(match => match[1]);
  if (!assets.some(asset => asset.endsWith('.js'))) throw new Error('No compiled application script found in published page.');
  for (const asset of assets) {
    const assetUrl = new URL(asset, url);
    const result = await fetch(assetUrl, {signal: AbortSignal.timeout(15000)});
    if (!result.ok) throw new Error(`${assetUrl.pathname} returned HTTP ${result.status}`);
    const type = result.headers.get('content-type') || '';
    if (!/javascript|text\/css/.test(type)) throw new Error(`Unexpected asset content type: ${type}`);
    await result.arrayBuffer();
  }
  console.log(`Published page and ${assets.length} compiled assets are reachable: ${target}`);
}

for (let attempt = 1; attempt <= 6; attempt++) {
  try { await check(); process.exit(0); }
  catch (error) {
    console.error(`Verification ${attempt}/6: ${error.message}`);
    if (attempt === 6) process.exit(1);
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
}
