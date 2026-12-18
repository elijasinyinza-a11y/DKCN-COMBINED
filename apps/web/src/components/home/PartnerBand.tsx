import { Button } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";

/** Partnership and giving band (home page, About). */
export function PartnerBand() {
  return (
    <CtaBand
      id="partner-cta"
      label="Partner with us"
      title="Own the platform with us."
      text="The church is most effective when believers own the platforms. Partner monthly to carry the message of the Kingdom further. Every gift directed to missions goes to missions."
      actions={
        <>
          <Button href="/partner/give">Give now</Button>
          <Button href="/partner" variant="outline-light">Partner monthly</Button>
        </>
      }
      note="Mobile money (Airtel, MTN, Zamtel) or card"
    />
  );
}
