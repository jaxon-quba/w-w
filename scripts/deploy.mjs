#!/usr/bin/env node
/**
 * One-command deployment to Cloudflare Workers.
 *
 *   npm run deploy                 staging: a workers.dev Worker named ybxlabs-website-staging
 *   npm run deploy:production      production: the Worker named ybxlabs-website
 *
 * What it does, in order:
 *   1. checks that Wrangler can reach your Cloudflare account,
 *   2. runs lint, type checks and unit tests,
 *   3. builds the site for Cloudflare,
 *   4. deploys the Worker (its D1 database is created on the first deploy),
 *   5. applies the database schema (safe to repeat; the Worker also creates
 *      its table on first use, so this step never fails a deployment),
 *   6. runs the smoke test against the deployed address.
 *
 * Those two commands never change DNS and never attach a domain, so they are
 * safe to run at any time. Going live is a third, deliberate command:
 *
 *   npm run deploy:production -- --domain=ybxlabs.com --dns-backup=<file>
 *
 * It does all of the above and then, only if the smoke test passed,
 *   7. attaches the domain to the production Worker and smoke tests the domain.
 * From that moment the domain is served by the Worker. Cloudflare replaces the
 * DNS record the domain had, which is why the command wants a saved copy of
 * the records first. Read AGENTS.md, "Going live", before running it.
 *
 * Options
 *   --production          deploy the production Worker (the only build search engines may index)
 *   --domain=<host>       go live: attach this domain to the production Worker (needs --dns-backup)
 *   --dns-backup=<file>   the domain's DNS records as exported before going live: the way back
 *   --skip-checks         skip lint, type checks and unit tests
 *   --no-smoke            skip the smoke test (not allowed with --domain)
 *   --dry-run             build and let Wrangler validate everything, but upload nothing
 *   --url=<address>       the address to smoke test, when it cannot be read from Wrangler's output
 *
 * Settings read from the environment (all optional)
 *   CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID   needed where `wrangler login` is not possible (CI, agents)
 *   NUXT_SITE_URL                                 the public address of this deployment
 *   HEALTH_TOKEN                                  lets the smoke test list features on production
 */
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = name => args.includes(`--${name}`)
const option = name => args.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3)

const production = flag('production')
const dryRun = flag('dry-run')
const siteEnv = production ? 'production' : 'staging'
const PRODUCTION_URL = 'https://ybxlabs.com'
const domain = option('domain')?.trim().toLowerCase()
const totalSteps = domain ? 7 : 6

const bold = text => (process.stdout.isTTY ? `\u001B[1m${text}\u001B[0m` : text)
const step = (number, title) => console.log(`\n${bold(`[${number}/${totalSteps}] ${title}`)}`)

function stop(message) {
  console.error(`\n${bold('Deployment stopped.')} ${message}\n`)
  process.exit(1)
}

/* Going live is checked before anything else runs ---------------------------- */

const productionUrl = (process.env.NUXT_SITE_URL || PRODUCTION_URL).replace(/\/+$/, '')

if (args.some(arg => arg === '--domain' || arg === '--dns-backup')) {
  stop('Write the value with an equals sign: --domain=ybxlabs.com --dns-backup=dns-before-go-live.txt')
}
if (domain !== undefined) {
  if (!production) {
    stop('--domain attaches a domain to the production Worker. Use it with `npm run deploy:production`; the staging Worker never gets a domain.')
  }
  if (!/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
    stop(`"${domain}" is not a domain name. Write it without https:// and without a path, for example --domain=ybxlabs.com`)
  }
  if (new URL(productionUrl).hostname !== domain) {
    stop(`The site is built for ${productionUrl}: its canonical links, sitemap and share images use that address. To go live on ${domain}, also set NUXT_SITE_URL=https://${domain}.`)
  }
  if (flag('no-smoke')) {
    stop('A domain is only attached to a Worker that passed its smoke test, so --no-smoke cannot be used with --domain.')
  }
  if (!dryRun) {
    const backup = option('dns-backup')
    const backupText = backup && existsSync(resolve(root, backup)) ? readFileSync(resolve(root, backup), 'utf8') : ''
    if (!backupText.includes(domain)) {
      stop([
        `Going live replaces the DNS record ${domain} has today, so the records must be saved first.`,
        `Export them (Cloudflare dashboard, the ${domain} zone, DNS, Records, Import and Export, Export), keep the file outside the repository,`,
        `and pass it: --dns-backup=<file>. ${backup ? `"${backup}" does not exist or does not mention ${domain}.` : ''}`,
        'The steps before and after this command are in AGENTS.md, "Going live".',
      ].join('\n'))
    }
  }
}

/** Runs a command and shows its output. Returns true when it succeeded. */
function run(command, commandArgs, { env = {} } = {}) {
  const result = spawnSync(command, commandArgs, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } })
  return result.status === 0
}

/** Runs a command, shows its output as it arrives, and also returns it. */
function runAndRead(command, commandArgs, { env = {} } = {}) {
  return new Promise((done) => {
    const child = spawn(command, commandArgs, { cwd: root, env: { ...process.env, ...env }, stdio: ['inherit', 'pipe', 'pipe'] })
    let output = ''
    child.stdout.on('data', (chunk) => { output += chunk; process.stdout.write(chunk) })
    child.stderr.on('data', (chunk) => { output += chunk; process.stderr.write(chunk) })
    child.on('close', code => done({ ok: code === 0, output }))
    child.on('error', error => done({ ok: false, output: String(error) }))
  })
}

/** Reads JSON that a command printed; `fallback` when there is none or it is not JSON. */
function parseJson(text, fallback) {
  try {
    return text ? JSON.parse(text) : fallback
  }
  catch {
    return fallback
  }
}

/** Runs a command quietly and returns what it printed, or null when it failed. */
function read(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  return result.status === 0 ? result.stdout : null
}

console.log(bold(`\nDeploying YBX Labs website: ${siteEnv}${dryRun ? ' (dry run, nothing is uploaded)' : ''}`))

/* 1. Cloudflare account ------------------------------------------------------- */

step(1, 'Cloudflare account')
if (dryRun) {
  console.log('Skipped for a dry run.')
}
else if (process.env.CLOUDFLARE_API_TOKEN) {
  console.log('Using CLOUDFLARE_API_TOKEN from the environment.')
}
else {
  // `wrangler whoami` exits with 0 even when signed out, so its answer is read instead.
  const signedIn = parseJson(read('npx', ['wrangler', 'whoami', '--json']), {}).loggedIn === true
  if (!signedIn) {
    stop('Wrangler is not signed in. Run `npx wrangler login`, or set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, then try again.')
  }
  console.log('Wrangler is signed in.')
}

/* 2. Checks ------------------------------------------------------------------- */

step(2, 'Lint, type checks and unit tests')
if (flag('skip-checks')) {
  console.log('Skipped (--skip-checks).')
}
else {
  for (const script of ['lint', 'typecheck', 'test']) {
    if (!run('npm', ['run', script, '--silent'])) stop(`\`npm run ${script}\` failed. Fix it, or pass --skip-checks to deploy anyway.`)
  }
}

/* 3. Build -------------------------------------------------------------------- */

/**
 * The address the pages are built for: their canonical links, the sitemap and
 * the share images use it. Production is built for the real domain. A staging
 * copy should link to itself, at https://<worker>.<account>.workers.dev. The
 * account's part of that address is asked from Cloudflare when an API token
 * is at hand, and otherwise learned from the first deployment and remembered
 * in .wrangler/ybx-deploy.json.
 */
const stateFile = resolve(root, '.wrangler/ybx-deploy.json')
const state = parseJson(existsSync(stateFile) ? readFileSync(stateFile, 'utf8') : '', {})
const STAGING_WORKER = 'ybxlabs-website-staging'

async function stagingAddress() {
  if (process.env.NUXT_SITE_URL) return process.env.NUXT_SITE_URL
  const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account } = process.env
  if (token && account) {
    try {
      const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/workers/subdomain`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10_000),
      })
      const subdomain = (await response.json())?.result?.subdomain
      if (typeof subdomain === 'string' && /^[\w-]+$/.test(subdomain)) return `https://${STAGING_WORKER}.${subdomain}.workers.dev`
    }
    catch {
      // Not knowing it yet only costs a second build after the first deployment.
    }
  }
  return state[STAGING_WORKER] || PRODUCTION_URL
}

function build(siteUrl) {
  const buildEnv = { NITRO_PRESET: 'cloudflare_module', NUXT_SITE_ENV: siteEnv, NUXT_SITE_URL: siteUrl }
  console.log(`Building for the address ${siteUrl}`)
  if (!run('npx', ['nuxt', 'build'], { env: buildEnv })) stop('The build failed.')
}

step(3, 'Build for Cloudflare')
let builtFor = (production ? productionUrl : await stagingAddress()).replace(/\/+$/, '')
build(builtFor)

const generatedConfig = resolve(root, '.output/server/wrangler.json')
if (!existsSync(generatedConfig)) stop('The build did not produce .output/server/wrangler.json.')
const workerName = JSON.parse(readFileSync(generatedConfig, 'utf8')).name
console.log(`\nWorker name: ${workerName}`)
if (production !== (workerName === 'ybxlabs-website')) {
  stop(`The build produced the Worker name "${workerName}", which does not match a ${siteEnv} deployment.`)
}

/* 4. Deploy ------------------------------------------------------------------- */

step(4, dryRun ? 'Validate with Wrangler (dry run)' : 'Deploy the Worker')
// A dry run with --domain lets Wrangler validate the domain too. A real run
// attaches the domain last, in step 7, after the smoke test.
let deployed = await runAndRead('npx', ['wrangler', 'deploy', ...(dryRun ? ['--dry-run', ...(domain ? ['--domain', domain] : [])] : [])])
if (!deployed.ok) stop('`wrangler deploy` failed. Nothing after this step was run.')

if (dryRun) {
  console.log(`\n${bold('Dry run complete.')} The build is valid and Wrangler accepted the configuration. Nothing was uploaded${domain ? ' and no domain was attached' : ''}.\n`)
  process.exit(0)
}

const workersDevAddress = output => output.match(/https:\/\/[\w.-]+\.workers\.dev/)?.[0] ?? null
const address = option('url') ?? workersDevAddress(deployed.output)

// The first staging deployment could not know its own address while building.
// Now it is known: remember it, and build and deploy once more so that the
// copy's share images and canonical links point at itself.
if (!production && !process.env.NUXT_SITE_URL && workersDevAddress(deployed.output)) {
  const ownAddress = workersDevAddress(deployed.output)
  if (state[workerName] !== ownAddress) {
    mkdirSync(dirname(stateFile), { recursive: true })
    writeFileSync(stateFile, `${JSON.stringify({ ...state, [workerName]: ownAddress }, null, 2)}\n`)
  }
  if (builtFor !== ownAddress) {
    console.log(`\nThis staging copy lives at ${ownAddress}. Building and deploying once more so that its links point there.`)
    builtFor = ownAddress
    build(builtFor)
    deployed = await runAndRead('npx', ['wrangler', 'deploy'])
    if (!deployed.ok) stop('The second `wrangler deploy` failed. The first deployment is live; its share images point to the production address.')
  }
}

/* 5. Database schema ---------------------------------------------------------- */

step(5, 'Database schema')
applySchema()

/**
 * Applies migrations/0001_inquiries.sql to the Worker's D1 database. Every
 * statement in it is "IF NOT EXISTS", so repeating it changes nothing. The
 * database is looked up by the name Wrangler gives it when it creates it.
 *
 * The statements are sent as ordinary queries, not as a file import: an
 * import takes the database offline for a moment, and on production the site
 * may be storing an inquiry at that moment.
 */
function applySchema() {
  const expectedName = `${workerName}-db`
  const databases = parseJson(read('npx', ['wrangler', 'd1', 'list', '--json']), [])
  const database = Array.isArray(databases) ? databases.find(item => item.name === expectedName) : undefined
  if (!database) {
    console.log(`No D1 database named "${expectedName}" was found. That is fine: the Worker creates its table the first time an inquiry arrives.`)
    console.log('To apply the schema by hand: npx wrangler d1 execute <database-name> --remote --file migrations/0001_inquiries.sql')
    return
  }
  const statements = readFileSync(resolve(root, 'migrations/0001_inquiries.sql'), 'utf8')
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  const applied = read('npx', ['wrangler', 'd1', 'execute', database.name, '--remote', '--yes', '--json', '--command', statements])
  console.log(applied === null
    ? 'The schema could not be applied from here. That is fine: the Worker creates its table the first time an inquiry arrives.'
    : `The schema is in place in "${database.name}".`)
}

/* 6. Smoke test --------------------------------------------------------------- */

step(6, 'Smoke test')
let smokeOk = true
// For a moment after a deployment the previous build's pages can still be served. The smoke
// test waits until this build is the one answering, so it never tests the build before.
const buildFile = resolve(root, '.output/public/_nuxt/builds/latest.json')
const buildId = existsSync(buildFile) ? parseJson(readFileSync(buildFile, 'utf8'), {}).id : ''
const buildOption = buildId ? [`--build=${buildId}`] : []
if (flag('no-smoke')) {
  console.log('Skipped (--no-smoke).')
}
else if (!address) {
  console.log('The deployed address could not be read from Wrangler\'s output. Run it yourself: npm run smoke -- <address>')
}
else {
  smokeOk = run('node', ['scripts/smoke.mjs', address, `--expect=${siteEnv}`, ...buildOption, '--wait=120'])
}

/* 7. Going live --------------------------------------------------------------- */

let live = null
if (domain) {
  step(7, `Go live: attach ${domain}`)
  if (!smokeOk || !address) {
    stop(`${domain} was not attached, because the Worker ${address ? 'did not pass its smoke test' : 'could not be smoke tested (its address is unknown; pass --url=)'}. The domain is still served from where it was.`)
  }
  console.log(`Attaching ${domain} to the Worker "${workerName}". From this moment the domain is served by this Worker.`)
  console.log('The DNS record it had is replaced. The way back is in AGENTS.md, "Going back".\n')
  const attached = await runAndRead('npx', ['wrangler', 'deploy', '--domain', domain])
  if (!attached.ok) {
    stop(`\`wrangler deploy --domain ${domain}\` failed. Look at the Worker's "Domains and Routes" in the Cloudflare dashboard to see whether the domain was attached, and at the DNS records of ${domain}.`)
  }
  // A new certificate and the changed record can take a few minutes to be everywhere.
  live = run('node', ['scripts/smoke.mjs', `https://${domain}`, '--expect=production', ...buildOption, '--wait=300'])
}

/* Summary --------------------------------------------------------------------- */

const outcome = live === true
  ? `Live at https://${domain}.`
  : live === false
    ? `${domain} is attached to the Worker, but the smoke test against it found problems (see above). Decide now whether to go back: AGENTS.md, "Going back".`
    : smokeOk ? 'Deployed.' : 'Deployed, but the smoke test found problems (see above).'

console.log(bold(`\n${outcome}`))
if (address) console.log(`  Address:   ${address}`)
console.log(`  Worker:    ${workerName}`)
console.log(`  Logs:      npx wrangler tail --name ${workerName}`)
console.log(`  Roll back: npx wrangler rollback --name ${workerName}   (the code only; it never moves a domain)`)
console.log(`  Settings:  npx wrangler secret put <NAME> --name ${workerName}   (names are listed in .dev.vars.example)`)
if (production && !domain) {
  console.log('\n  This command did not touch any domain. Going live is a separate step: AGENTS.md, "Going live".')
}
console.log('')

// On GitHub Actions, show the result on the run's summary page.
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `### ${outcome} (${siteEnv})`,
    '',
    address ? `- Address: ${address}` : '- Address: see the "Deploy" step',
    `- Worker: \`${workerName}\``,
    `- Roll back the code: \`npx wrangler rollback --name ${workerName}\``,
    production && !domain ? '- No domain was touched. Going live is a separate step: AGENTS.md, "Going live".' : '',
    '',
  ].join('\n'))
}

process.exit(smokeOk && live !== false ? 0 : 1)
