/**
 * Run Point System Migrations via Supabase Management API
 *
 * This script applies the point system migrations to Supabase
 * using the Management API with a service account token.
 *
 * Usage: SUPABASE_ACCESS_TOKEN=sbp_xxx node scripts/run-migrations.mjs
 */

import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const PROJECT_REF = 'jzahpuezfiexsqpgtjur'
const SUPABASE_ACCESS_TOKEN = process.env.SUPABASE_ACCESS_TOKEN

if (!SUPABASE_ACCESS_TOKEN) {
  console.error('❌ SUPABASE_ACCESS_TOKEN environment variable is required')
  console.log('\nTo get your access token:')
  console.log('1. Go to https://supabase.com/dashboard/account/tokens')
  console.log('2. Create a new access token')
  console.log('3. Run: SUPABASE_ACCESS_TOKEN=your_token node scripts/run-migrations.mjs')
  process.exit(1)
}

const MIGRATIONS = [
  '20251223000000_add_points_system.sql',
  '20251223000001_add_point_policies.sql',
  '20251223000002_migrate_payback_transactions.sql'
]

async function runSQL(sql) {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: sql })
    }
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API Error ${response.status}: ${error}`)
  }

  return response.json()
}

async function applyMigration(filename) {
  console.log(`\n📦 Applying migration: ${filename}`)

  const migrationPath = join(__dirname, '../../supabase/migrations', filename)
  const sql = readFileSync(migrationPath, 'utf-8')

  try {
    const result = await runSQL(sql)
    console.log(`✅ ${filename} applied successfully`)
    return { success: true, filename, result }
  } catch (error) {
    console.error(`❌ ${filename} failed: ${error.message}`)
    return { success: false, filename, error: error.message }
  }
}

async function main() {
  console.log('====================================')
  console.log('Point System Migration Runner')
  console.log('====================================')
  console.log(`Project: ${PROJECT_REF}`)

  const results = []

  for (const migration of MIGRATIONS) {
    const result = await applyMigration(migration)
    results.push(result)

    // Stop if a migration fails
    if (!result.success) {
      console.log('\n⚠️ Migration stopped due to error')
      break
    }
  }

  console.log('\n====================================')
  console.log('Migration Summary')
  console.log('====================================')

  const successful = results.filter(r => r.success).length
  const failed = results.filter(r => !r.success).length

  console.log(`✅ Successful: ${successful}`)
  console.log(`❌ Failed: ${failed}`)

  if (failed === 0 && successful === MIGRATIONS.length) {
    console.log('\n🎉 All migrations applied successfully!')
    console.log('\nRun the check script to verify:')
    console.log('  node scripts/apply-point-migrations.mjs')
  }
}

main().catch(console.error)
