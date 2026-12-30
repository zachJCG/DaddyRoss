import { deleteDonation, setDonation } from "@/app/admin/actions";
import type { Donation } from "@/lib/admin/format";
import { quiet } from "./styles";
import { DeleteButton, Submit } from "./ui";

/** What you can do with one donation. */
export default function GiftActions({ gift }: { gift: Pick<Donation, "id" | "thanked_at" | "refunded"> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {!gift.refunded && (
        <form action={setDonation.bind(null, gift.id, gift.thanked_at ? "not-thanked" : "thanked")}>
          <Submit className={quiet}>{gift.thanked_at ? "Undo thanked" : "Mark thanked"}</Submit>
        </form>
      )}
      <form action={setDonation.bind(null, gift.id, gift.refunded ? "not-refunded" : "refunded")}>
        <Submit className={quiet}>{gift.refunded ? "Undo refund" : "Mark refunded"}</Submit>
      </form>
      <DeleteButton action={deleteDonation.bind(null, gift.id)} confirm="Delete this donation?" />
    </div>
  );
}
