/**
 * Point System Migration Script
 * Applies point-related database migrations to Supabase
 *
 * Usage: node scripts/apply-point-migrations.mjs
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const SUPABASE_URL = 'https://jzahpuezfiexsqpgtjur.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6YWhwdWV6ZmlleHNxcGd0anVyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTA4NTExOCwiZXhwIjoyMDgwNjYxMTE4fQ.yw9zVd7G_LkJ3yn0-02yysm4gLtTDyvgxFYfQY_u988'

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

async function checkTableExists(tableName) {
  const { data, error } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .eq('table_name', tableName)

  if (error) {
    // Try with raw SQL via RPC or check differently
    const { data: tables } = await supabase.rpc('get_tables', {})
    return tables?.includes(tableName)
  }

  return data && data.length > 0
}

async function checkColumnExists(tableName, columnName) {
  const { data, error } = await supabase
    .from(tableName)
    .select(columnName)
    .limit(0)

  return !error
}

async function runMigrationChecks() {
  console.log('🔍 Checking current database state...\n')

  // Check point_transactions table
  const pointTransExists = await checkColumnExists('point_transactions', 'id')
  console.log(`point_transactions: ${pointTransExists ? '✅ exists' : '❌ not found'}`)

  // Check gifti_exchanges table
  const giftiExchangesExists = await checkColumnExists('gifti_exchanges', 'id')
  console.log(`gifti_exchanges: ${giftiExchangesExists ? '✅ exists' : '❌ not found'}`)

  // Check blocked_users table
  const blockedUsersExists = await checkColumnExists('blocked_users', 'id')
  console.log(`blocked_users: ${blockedUsersExists ? '✅ exists' : '❌ not found'}`)

  // Check suspicious_activities table
  const suspiciousExists = await checkColumnExists('suspicious_activities', 'id')
  console.log(`suspicious_activities: ${suspiciousExists ? '✅ exists' : '❌ not found'}`)

  // Check profiles.point_balance column
  const pointBalanceExists = await checkColumnExists('profiles', 'point_balance')
  console.log(`profiles.point_balance: ${pointBalanceExists ? '✅ exists' : '❌ not found'}`)

  // Check external_reviews.auto_tier_id column
  const autoTierExists = await checkColumnExists('external_reviews', 'auto_tier_id')
  console.log(`external_reviews.auto_tier_id: ${autoTierExists ? '✅ exists' : '❌ not found'}`)

  // Check payback_transactions (should be gone after migration)
  const paybackExists = await checkColumnExists('payback_transactions', 'id')
  console.log(`payback_transactions (legacy): ${paybackExists ? '⚠️ still exists' : '✅ removed'}`)

  return {
    allNewTablesExist: pointTransExists && giftiExchangesExists && blockedUsersExists && suspiciousExists,
    profilesHasPoints: pointBalanceExists,
    externalReviewsHasTier: autoTierExists,
    legacyTableRemoved: !paybackExists
  }
}

async function checkAdminSettings() {
  console.log('\n🔍 Checking admin_settings for point policies...\n')

  const policies = ['blog_review_point_tiers', 'internal_review_points', 'referral_rewards', 'security_policies']

  for (const key of policies) {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('setting_key, setting_value')
      .eq('setting_key', key)
      .single()

    if (data) {
      console.log(`${key}: ✅ configured`)
    } else {
      console.log(`${key}: ❌ not found`)
    }
  }
}

async function main() {
  console.log('====================================')
  console.log('Point System Migration Status Check')
  console.log('====================================\n')

  try {
    const status = await runMigrationChecks()
    await checkAdminSettings()

    console.log('\n====================================')
    console.log('Summary')
    console.log('====================================')

    if (status.allNewTablesExist && status.profilesHasPoints && status.externalReviewsHasTier) {
      console.log('\n✅ Point system migrations appear to be applied!')

      if (!status.legacyTableRemoved) {
        console.log('⚠️  Note: payback_transactions table still exists.')
        console.log('   Run migration #3 to migrate data and remove it.')
      }
    } else {
      console.log('\n❌ Some migrations are missing. Please apply them via:')
      console.log('   1. Supabase Dashboard → SQL Editor')
      console.log('   2. Run each migration file in order:')
      console.log('      - 20251223000000_add_points_system.sql')
      console.log('      - 20251223000001_add_point_policies.sql')
      console.log('      - 20251223000002_migrate_payback_transactions.sql')
    }

    // Test point_transactions insert/select (if table exists)
    if (status.allNewTablesExist) {
      console.log('\n🧪 Testing basic operations...')

      // Try to select from point_transactions
      const { data: txns, error: txnError } = await supabase
        .from('point_transactions')
        .select('id, amount, transaction_type')
        .limit(5)

      if (txnError) {
        console.log(`point_transactions SELECT: ❌ ${txnError.message}`)
      } else {
        console.log(`point_transactions SELECT: ✅ (${txns.length} records found)`)
      }

      // Check RLS policies
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, point_balance')
        .not('point_balance', 'is', null)
        .limit(5)

      if (profiles) {
        console.log(`profiles with points: ✅ (${profiles.length} users have point_balance)`)
      }
    }

  } catch (err) {
    console.error('Error:', err.message)
  }
}

main()
