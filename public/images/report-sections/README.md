# 보고서 섹션 이미지

이 폴더에는 운세 보고서의 각 섹션에 표시할 이미지를 저장합니다.

## 파일명 규칙

- `chapter-1.png` - 첫 번째 섹션 이미지
- `chapter-2.png` - 두 번째 섹션 이미지
- `chapter-3.png` - 세 번째 섹션 이미지
- ... (순서대로)

## 이미지 추가 방법

1. 피그마에서 이미지를 export합니다
   - 권장 형식: PNG (투명 배경 지원)
   - 권장 해상도: 최소 800x1000px (3:4 비율 권장)
   - 파일명: `chapter-{번호}.png`

2. 이 폴더에 이미지 파일을 복사합니다

3. `frontend/constants/report-section-images.ts` 파일에서 매핑을 확인합니다
   - 순서 기반 매핑: `SECTION_IMAGES_BY_INDEX` 배열에 자동으로 매핑됩니다
   - 특정 섹션에 고정 이미지를 원하면 `SECTION_IMAGES_BY_ID`에 추가합니다

## 이미지 최적화

- Next.js Image 컴포넌트가 자동으로 최적화합니다
- 큰 이미지는 WebP로 변환되어 제공됩니다
- 필요시 이미지 압축 도구 사용 권장

## 예시

```
report-sections/
  ├── chapter-1.png  (첫 번째 섹션)
  ├── chapter-2.png  (두 번째 섹션)
  ├── chapter-3.png  (세 번째 섹션)
  └── ...
```

