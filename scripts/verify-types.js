/**
 * Supabase 타입 검증 스크립트
 *
 * 용도:
 * - 생성된 타입 파일이 존재하는지 확인
 * - 타입 파일 변경 감지 (CI/CD에서 활용)
 * - 기존 타입 파일과 비교하여 스키마 변경 알림
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const TYPES_PATH = path.join(__dirname, '..', 'types', 'database.ts')
const TYPES_BACKUP_PATH = path.join(__dirname, '..', 'types', 'database.backup.ts')

/**
 * 타입 파일 존재 확인
 */
function checkTypesExist() {
  if (!fs.existsSync(TYPES_PATH)) {
    console.error('[Error] types/database.ts not found.')
    console.log('[Info] Run "npm run db:types" to generate types.')
    process.exit(1)
  }
  console.log('[OK] types/database.ts exists.')
}

/**
 * 타입 파일 내용 해시 생성 (단순 비교용)
 */
function getFileHash(filePath) {
  if (!fs.existsSync(filePath)) {
    return null
  }
  const content = fs.readFileSync(filePath, 'utf-8')
  // 간단한 해시: 줄 수 + 주요 테이블명 추출
  const lines = content.split('\n').length
  const tableMatches = content.match(/Tables:\s*\{([^}]+)\}/s)
  const tables = tableMatches ? tableMatches[1].match(/\w+:/g)?.length || 0 : 0
  return `lines:${lines},tables:${tables}`
}

/**
 * 타입 변경 감지 (백업 파일과 비교)
 */
function detectChanges() {
  const currentHash = getFileHash(TYPES_PATH)
  const backupHash = getFileHash(TYPES_BACKUP_PATH)

  if (!backupHash) {
    console.log('[Info] No backup found. Creating backup...')
    fs.copyFileSync(TYPES_PATH, TYPES_BACKUP_PATH)
    console.log('[OK] Backup created at types/database.backup.ts')
    return false
  }

  if (currentHash !== backupHash) {
    console.log('[Warning] Schema changes detected!')
    console.log(`  Previous: ${backupHash}`)
    console.log(`  Current:  ${currentHash}`)
    return true
  }

  console.log('[OK] No schema changes detected.')
  return false
}

/**
 * 주요 테이블 목록 출력
 */
function listTables() {
  if (!fs.existsSync(TYPES_PATH)) {
    console.log('[Info] Types file not found. Cannot list tables.')
    return
  }

  const content = fs.readFileSync(TYPES_PATH, 'utf-8')
  // Tables 섹션에서 테이블명 추출
  const tableSection = content.match(/Tables:\s*\{([\s\S]*?)\n\s*\}/)?.[1]
  if (tableSection) {
    const tableNames = tableSection.match(/^\s*(\w+):/gm)
    if (tableNames) {
      console.log('\n[Tables]')
      tableNames.forEach((name) => {
        console.log(`  - ${name.trim().replace(':', '')}`)
      })
      console.log(`\nTotal: ${tableNames.length} tables`)
    }
  }
}

/**
 * 메인 실행
 */
function main() {
  const args = process.argv.slice(2)
  const command = args[0] || 'check'

  console.log('=== Supabase Type Verification ===\n')

  switch (command) {
    case 'check':
      checkTypesExist()
      detectChanges()
      break

    case 'list':
      checkTypesExist()
      listTables()
      break

    case 'backup':
      checkTypesExist()
      fs.copyFileSync(TYPES_PATH, TYPES_BACKUP_PATH)
      console.log('[OK] Backup updated.')
      break

    case 'diff':
      checkTypesExist()
      if (detectChanges()) {
        console.log('\n[Hint] Run "npm run db:types" then review changes.')
      }
      break

    default:
      console.log('Usage: node verify-types.js [check|list|backup|diff]')
      console.log('  check  - Verify types exist and detect changes (default)')
      console.log('  list   - List all database tables')
      console.log('  backup - Update backup file')
      console.log('  diff   - Check for schema changes')
  }
}

main()
