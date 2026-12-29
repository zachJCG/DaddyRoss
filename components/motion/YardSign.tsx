/** The approved yard sign on its wire stand. Drops in, sticks in the ground and wobbles. Decorative. */
export default function YardSign({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`sign ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/print/yard-sign-24x18.svg" alt="" width={1200} height={900} className="relative w-full rounded-[2px] shadow-[0_18px_40px_-18px_rgb(0_24_66/0.55)]" />
      <span className="sign-legs" />
    </div>
  );
}
