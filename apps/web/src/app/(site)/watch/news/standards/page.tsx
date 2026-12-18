import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "DKCN News standards",
  description: "How DKCN News gathers, checks and corrects the news.",
};

const standards: { title: string; text: string }[] = [
  { title: "Accuracy first", text: "We confirm the key facts of every story with two independent sources or one primary document before we publish. If we cannot confirm it, it does not run." },
  { title: "We name our sources", text: "Every story lists where its facts came from, so you can check them yourself." },
  { title: "Fairness and right of reply", text: "When a story makes a claim about a person or an organisation, we give them the chance to respond." },
  { title: "News and opinion are kept apart", text: "News reports what happened. Commentary from a biblical view appears only in Kingdom Perspective, which is labelled as opinion." },
  { title: "No party politics", text: "We explain laws and public decisions and what they mean for people. We do not endorse or attack any party or candidate." },
  { title: "Testimony is reported as testimony", text: "Claims of healing, miracles or prophecy are reported as what a person says happened. We never present them in a way that could lead someone to stop medical treatment." },
  { title: "Protecting the vulnerable", text: "We do not name or show children, or victims of abuse, without consent and a clear reason. We protect the people who send us tips." },
  { title: "Corrections", text: "When we get something wrong, we fix it openly and add a dated correction note at the foot of the story." },
  { title: "People write the news", text: "AI tools may help us transcribe, translate or summarise, but a person checks every fact and approves every story." },
];

export default function NewsStandardsPage() {
  return (
    <>
      <PageHeader eyebrow="DKCN News" title="Our standards" intro="How DKCN News gathers, checks and corrects the news." />
      <Container className="py-16 sm:py-20">
        <ol className="grid max-w-4xl gap-6 sm:grid-cols-2">
          {standards.map((s) => (
            <li key={s.title} className="flex flex-col gap-2 rounded-sm border-t-2 border-gold-soft bg-white p-6">
              <h2 className="font-display text-xl font-bold">{s.title}</h2>
              <p className="text-[15px] leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-2xl text-[15px] leading-relaxed text-muted">
          Something we published is wrong, or you have a story for us? <Link href="/watch/news/send-a-story">Tell the news desk</Link>.
        </p>
      </Container>
      <WeeklyKey />
    </>
  );
}
