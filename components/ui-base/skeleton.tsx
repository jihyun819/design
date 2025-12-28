import { cn } from '@/lib/utils'

/**
 * Skeleton 기본 컴포넌트
 * shadcn/ui 스타일 기반, 프로젝트 테마 적용
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-[#C5A572]/10',
        className
      )}
      {...props}
    />
  )
}

/**
 * 텍스트 스켈레톤
 * 다양한 너비 옵션 제공
 */
interface SkeletonTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 너비 설정 (full, 3/4, 1/2, 1/4) */
  width?: 'full' | '3/4' | '1/2' | '1/4'
  /** 높이 설정 */
  size?: 'sm' | 'md' | 'lg'
}

function SkeletonText({
  className,
  width = 'full',
  size = 'md',
  ...props
}: SkeletonTextProps) {
  const widthClasses = {
    full: 'w-full',
    '3/4': 'w-3/4',
    '1/2': 'w-1/2',
    '1/4': 'w-1/4',
  }

  const sizeClasses = {
    sm: 'h-3',
    md: 'h-4',
    lg: 'h-6',
  }

  return (
    <Skeleton
      className={cn(widthClasses[width], sizeClasses[size], className)}
      {...props}
    />
  )
}

/**
 * 카드 스켈레톤
 * 일반적인 카드 레이아웃 스켈레톤
 */
interface SkeletonCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 이미지 영역 표시 여부 */
  showImage?: boolean
  /** 이미지 비율 */
  imageAspect?: 'square' | 'video' | 'wide'
  /** 텍스트 라인 수 */
  lines?: number
}

function SkeletonCard({
  className,
  showImage = true,
  imageAspect = 'video',
  lines = 3,
  ...props
}: SkeletonCardProps) {
  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    wide: 'aspect-[21/9]',
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-[#C5A572]/20 bg-[#1A1A2E] p-4 space-y-4',
        className
      )}
      {...props}
    >
      {showImage && (
        <Skeleton className={cn('w-full rounded-lg', aspectClasses[imageAspect])} />
      )}
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <SkeletonText
            key={index}
            width={index === lines - 1 ? '1/2' : index === 0 ? 'full' : '3/4'}
            size={index === 0 ? 'lg' : 'md'}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * 이미지 스켈레톤
 * 다양한 크기와 모양 지원
 */
interface SkeletonImageProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 이미지 비율 */
  aspect?: 'square' | 'video' | 'portrait' | 'wide'
  /** 둥근 모서리 정도 */
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full'
}

function SkeletonImage({
  className,
  aspect = 'square',
  rounded = 'lg',
  ...props
}: SkeletonImageProps) {
  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    wide: 'aspect-[21/9]',
  }

  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  }

  return (
    <Skeleton
      className={cn(
        'w-full',
        aspectClasses[aspect],
        roundedClasses[rounded],
        className
      )}
      {...props}
    />
  )
}

/**
 * 아바타 스켈레톤
 */
interface SkeletonAvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 아바타 크기 */
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

function SkeletonAvatar({
  className,
  size = 'md',
  ...props
}: SkeletonAvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  return (
    <Skeleton
      className={cn('rounded-full', sizeClasses[size], className)}
      {...props}
    />
  )
}

/**
 * 버튼 스켈레톤
 */
interface SkeletonButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 버튼 크기 */
  size?: 'sm' | 'md' | 'lg'
  /** 전체 너비 */
  fullWidth?: boolean
}

function SkeletonButton({
  className,
  size = 'md',
  fullWidth = false,
  ...props
}: SkeletonButtonProps) {
  const sizeClasses = {
    sm: 'h-8 w-20',
    md: 'h-10 w-24',
    lg: 'h-12 w-32',
  }

  return (
    <Skeleton
      className={cn(
        'rounded-lg',
        fullWidth ? 'w-full' : sizeClasses[size],
        fullWidth && (size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10'),
        className
      )}
      {...props}
    />
  )
}

export {
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonImage,
  SkeletonAvatar,
  SkeletonButton,
}
