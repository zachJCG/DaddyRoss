/**
 * The approved yard sign on its wire stand, as wide as its container. Drops in, sticks
 * in the ground and jumps out at you. Decorative.
 */
export default function YardSign({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`sign ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/print/yard-sign-24x18.svg" alt="" width={1200} height={900} className="sign-face" />
      <span className="sign-legs" />
    </div>
  );
}
