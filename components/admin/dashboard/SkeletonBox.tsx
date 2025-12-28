interface SkeletonBoxProps {
  className?: string
}

export function SkeletonBox({ className }: SkeletonBoxProps) {
  return <div className={`animate-pulse bg-slate-200 rounded ${className || ''}`} />
}
