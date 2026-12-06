const repository = 'https://github.com/ilyautov/cordon'
const index = 'https://raw.githubusercontent.com/ilyautov/cordon/mcp-release-evidence/latest.json'
const scenarios = ['support', 'operations', 'marketplace']
const links = [...document.querySelectorAll('[data-mcp-release-link]')]
const destination = new URLSearchParams(location.search)
const redirect = document.querySelector('[data-mcp-quickstart-router]') &&
  links.find((link) => link.dataset.mcpReleaseLink ===
    (destination.get('scenario') === 'release'
      ? 'release:ci'
      : destination.get('scenario') + ':' + destination.get('view')))

async function resolveQuickstarts() {
  try {
    const response = await fetch(index, { cache: 'no-cache', signal: AbortSignal.timeout(4000) })
    if (!response.ok) throw new Error('Quickstart index unavailable')
    const { tag, runId, artifacts } = await response.json()
    if (!/^v(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(tag) ||
        typeof runId !== 'string' || !/^[1-9][0-9]*$/.test(runId) ||
        !scenarios.every((name) => typeof artifacts?.[name] === 'string' && /^[1-9][0-9]*$/.test(artifacts[name]))) {
      throw new Error('Invalid quickstart index')
    }
    const run = repository + '/actions/runs/' + runId
    const urls = { 'release:ci': run }
    const versionPath = encodeURIComponent(tag)
    for (const name of scenarios) {
      urls[name + ':guide'] = repository + '/blob/' + versionPath + '/docs/quickstart-mcp-' + name + '.md'
      urls[name + ':journal'] = repository + '/blob/mcp-release-evidence/' + versionPath + '/' + name + '.jsonl'
      urls[name + ':artifact'] = run + '/artifacts/' + artifacts[name]
    }
    for (const link of links) {
      const url = urls[link.dataset.mcpReleaseLink]
      if (url) link.href = url
    }
    for (const label of document.querySelectorAll('[data-mcp-release-version]')) label.textContent = tag
  } catch {
    // Static links keep the last verified release accessible if the index is unavailable.
  }
  if (redirect) location.replace(redirect.href)
}

if (links.length) void resolveQuickstarts()
