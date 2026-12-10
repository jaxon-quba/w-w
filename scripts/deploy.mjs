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
 * It never changes DNS and never attaches a domain. Neither Worker is
 * connected to ybxlabs.com until someone follows the cutover steps in
 * AGENTS.md, so both commands are safe to run at any time.
 *
 * Options
 *   --production     deploy the production Worker (the only build search engines may index)
 *   --skip-checks    skip lint, type checks and unit tests
 *   --no-smoke       skip the smoke test
 *   --dry-run        build and let Wrangler validate everything, but upload nothing
 *   --url=<address>  the address to smoke test, when it cannot be read from Wrangler's output
 *
 * Settings read from the environment (all optional)
 *   CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID   needed where `wrangler login` is not possible (CI)
 *   NUXT_SITE_URL                                 the public address of this deployment
 *   HEALTH_TOKEN                                  lets the smoke test list features on production
 */
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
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

const bold = text => (process.stdout.isTTY ? `\u001B[1m${text}\u001B[0m` : text)
const step = (number, title) => console.log(`\n${bold(`[${number}/6] ${title}`)}`)

function stop(message) {
  console.error(`\n${bold('Deployment stopped.')} ${message}\n`)
  process.exit(1)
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

step(3, 'Build for Cloudflare')
const buildEnv = {
  NITRO_PRESET: 'cloudflare_module',
  NUXT_SITE_ENV: siteEnv,
  ...(production && !process.env.NUXT_SITE_URL ? { NUXT_SITE_URL: PRODUCTION_URL } : {}),
}
if (!run('npx', ['nuxt', 'build'], { env: buildEnv })) stop('The build failed.')

const generatedConfig = resolve(root, '.output/server/wrangler.json')
if (!existsSync(generatedConfig)) stop('The build did not produce .output/server/wrangler.json.')
const workerName = JSON.parse(readFileSync(generatedConfig, 'utf8')).name
console.log(`\nWorker name: ${workerName}`)
if (production !== (workerName === 'ybxlabs-website')) {
  stop(`The build produced the Worker name "${workerName}", which does not match a ${siteEnv} deployment.`)
}

/* 4. Deploy ------------------------------------------------------------------- */

step(4, dryRun ? 'Validate with Wrangler (dry run)' : 'Deploy the Worker')
const deployed = await runAndRead('npx', ['wrangler', 'deploy', ...(dryRun ? ['--dry-run'] : [])])
if (!deployed.ok) stop('`wrangler deploy` failed. Nothing after this step was run.')

if (dryRun) {
  console.log(`\n${bold('Dry run complete.')} The build is valid and Wrangler accepted the configuration. Nothing was uploaded.\n`)
  process.exit(0)
}

const address = option('url') ?? deployed.output.match(/https:\/\/[\w.-]+\.workers\.dev/)?.[0] ?? null

/* 5. Database schema ---------------------------------------------------------- */

step(5, 'Database schema')
applySchema()

/**
 * Applies migrations/0001_inquiries.sql to the Worker's D1 database. Every
 * statement in it is "IF NOT EXISTS", so repeating it changes nothing. The
 * database is looked up by the name Wrangler gives it when it creates it.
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
  const applied = run('npx', ['wrangler', 'd1', 'execute', database.name, '--remote', '--yes', '--file', 'migrations/0001_inquiries.sql'])
  if (!applied) console.log('The schema could not be applied from here. That is fine: the Worker creates its table the first time an inquiry arrives.')
}

/* 6. Smoke test --------------------------------------------------------------- */

step(6, 'Smoke test')
let smokeOk = true
if (flag('no-smoke')) {
  console.log('Skipped (--no-smoke).')
}
else if (!address) {
  console.log('The deployed address could not be read from Wrangler\'s output. Run it yourself: npm run smoke -- <address>')
}
else {
  smokeOk = run('node', ['scripts/smoke.mjs', address, `--expect=${siteEnv}`])
}

/* Summary --------------------------------------------------------------------- */

console.log(bold(smokeOk ? '\nDeployed.' : '\nDeployed, but the smoke test found problems (see above).'))
if (address) console.log(`  Address:   ${address}`)
console.log(`  Worker:    ${workerName}`)
console.log(`  Logs:      npx wrangler tail --name ${workerName}`)
console.log(`  Roll back: npx wrangler rollback --name ${workerName}`)
console.log(`  Settings:  npx wrangler secret put <NAME> --name ${workerName}   (names are listed in .dev.vars.example)`)
if (production) {
  console.log('\n  This Worker is not connected to ybxlabs.com. The cutover steps are in AGENTS.md, under "Moving the domain".')
}
console.log('')

// On GitHub Actions, show the result on the run's summary page.
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `### ${smokeOk ? 'Deployed' : 'Deployed, but the smoke test found problems'}: ${siteEnv}`,
    '',
    address ? `- Address: ${address}` : '- Address: see the "Deploy" step',
    `- Worker: \`${workerName}\``,
    `- Roll back: \`npx wrangler rollback --name ${workerName}\``,
    production ? '- This Worker serves ybxlabs.com only after the cutover steps in AGENTS.md.' : '',
    '',
  ].join('\n'))
}

process.exit(smokeOk ? 0 : 1)
