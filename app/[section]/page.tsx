import { notFound } from "next/navigation";
import { pages, names, type Section } from "../routes";
import Screen from "../screen";
export const dynamicParams = false;
export const generateStaticParams = () =>
  pages.filter((p) => p !== "home").map((section) => ({ section }));
type Props = { params: Promise<{ section: Section }> };
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return { title: names[section] + " — ZEYNEX AI" };
}
export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!pages.includes(section) || section === "home") notFound();
  return <Screen section={section} />;
}
