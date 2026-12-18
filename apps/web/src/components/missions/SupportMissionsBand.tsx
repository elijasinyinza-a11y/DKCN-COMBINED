import { CtaBand } from "@/components/CtaBand";
import { Button } from "@/components/Button";

/** The closing band on every Global Missions page: the same ask, worded once. */
export function SupportMissionsBand() {
  return (
    <CtaBand
      id="support-missions"
      label="Support missions"
      title="Every gift directed to missions goes to missions."
      actions={
        <>
          <Button href="/partner/give">Support missions</Button>
          <Button href="/partner" variant="outline-light">Partner monthly</Button>
        </>
      }
      note="Mobile money (Airtel, MTN, Zamtel) or card"
    />
  );
}
