#!/usr/bin/env node

/**
 * 보고서 섹션 이미지 최적화 스크립트
 *
 * PNG 이미지를 WebP 포맷으로 변환하고 압축합니다.
 * - 최대 너비: 1200px (보고서 최대 표시 크기)
 * - 품질: 80% (손실 압축, 육안 구분 어려움)
 * - 포맷: WebP (PNG 대비 30-80% 용량 감소)
 */

const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const INPUT_DIR = path.join(__dirname, '../public/images/report-sections')
const MAX_WIDTH = 1200
const QUALITY = 80

async function optimizeImage(inputPath, outputPath) {
  try {
    const metadata = await sharp(inputPath).metadata()
    const originalSize = fs.statSync(inputPath).size

    console.log(`\n처리 중: ${path.basename(inputPath)}`)
    console.log(`  원본 크기: ${(originalSize / 1024 / 1024).toFixed(2)}MB`)
    console.log(`  원본 해상도: ${metadata.width}x${metadata.height}`)

    await sharp(inputPath)
      .resize(MAX_WIDTH, null, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: QUALITY })
      .toFile(outputPath)

    const optimizedSize = fs.statSync(outputPath).size
    const reduction = ((1 - optimizedSize / originalSize) * 100).toFixed(1)

    console.log(`  최적화 크기: ${(optimizedSize / 1024).toFixed(1)}KB`)
    console.log(`  용량 감소: ${reduction}%`)

    return {
      input: path.basename(inputPath),
      originalSize,
      optimizedSize,
      reduction: parseFloat(reduction),
    }
  } catch (error) {
    console.error(`❌ 오류 발생: ${path.basename(inputPath)}`, error.message)
    return null
  }
}

async function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🎨 보고서 섹션 이미지 최적화 시작')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  const files = fs.readdirSync(INPUT_DIR).filter(file => file.endsWith('.png'))

  if (files.length === 0) {
    console.log('⚠️  최적화할 PNG 파일이 없습니다.')
    return
  }

  console.log(`\n대상 파일: ${files.length}개`)
  console.log(`최대 너비: ${MAX_WIDTH}px`)
  console.log(`WebP 품질: ${QUALITY}%`)

  const results = []

  for (const file of files) {
    const inputPath = path.join(INPUT_DIR, file)
    const outputPath = path.join(INPUT_DIR, file.replace('.png', '.webp'))

    const result = await optimizeImage(inputPath, outputPath)
    if (result) {
      results.push(result)
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 최적화 결과 요약')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  const totalOriginal = results.reduce((sum, r) => sum + r.originalSize, 0)
  const totalOptimized = results.reduce((sum, r) => sum + r.optimizedSize, 0)
  const totalReduction = ((1 - totalOptimized / totalOriginal) * 100).toFixed(1)

  console.log(`총 원본 크기:     ${(totalOriginal / 1024 / 1024).toFixed(2)}MB`)
  console.log(`총 최적화 크기:   ${(totalOptimized / 1024 / 1024).toFixed(2)}MB`)
  console.log(`총 용량 감소:     ${totalReduction}%`)
  console.log(`절약된 용량:     ${((totalOriginal - totalOptimized) / 1024 / 1024).toFixed(2)}MB`)

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('✅ 최적화 완료')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\n다음 단계:')
  console.log('1. frontend/constants/report-section-images.ts 파일 업데이트 (.png → .webp)')
  console.log('2. 브라우저에서 이미지 표시 확인')
  console.log('3. 원본 PNG 파일 삭제 (선택적)')
}

main().catch(console.error)
