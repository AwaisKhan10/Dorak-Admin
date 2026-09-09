export function BootScreen({ label = 'Loading Dorak Admin...' }) {
  return (
    <div className="boot-screen">
      <img src="/logo.png" alt="" width={56} height={56} />
      <p>{label}</p>
    </div>
  )
}
