import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAdjacentKeys, getKeyByDate, todayInZambia } from "@dkcn/content";
import { KeyView } from "@/components/dkse/KeyView";

type Props = { params: Promise<{ date: string }> };

/** Rendered on first visit, then cached. Future dates are never served. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = await getKeyByDate((await params).date);
  return k ? { title: k.title, description: k.key, openGraph: { title: k.title, description: k.key } } : {};
}

export default async function KeyPage({ params }: Props) {
  const { date } = await params;
  if (date === "today") redirect("/read/today");
  const dailyKey = await getKeyByDate(date);
  if (!dailyKey || dailyKey.date > todayInZambia()) notFound();
  const { prev, next } = await getAdjacentKeys(dailyKey.date);
  return <KeyView dailyKey={dailyKey} prev={prev} next={next} />;
}
