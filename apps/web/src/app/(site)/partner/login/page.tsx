import { redirect } from "next/navigation";

/** Partners sign in with the same account as readers. */
export default function PartnerLoginPage() {
  redirect("/account/sign-in?next=/account");
}
