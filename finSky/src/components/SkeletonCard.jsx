export default function SkeletonCard({ height = 'h-24', className = '' }) {
  return (
    <div className={`animate-pulse rounded-xl bg-gray-200 ${height} w-full ${className}`} />
  )
}
