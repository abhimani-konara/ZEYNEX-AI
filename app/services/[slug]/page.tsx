import { notFound } from "next/navigation";
import { slugs } from "../../advisor";
import { services } from "../../data";
import { Detail } from "../../explore";
export const dynamicParams = false;
export const generateStaticParams = () => slugs.map((slug) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const s = services[slugs.indexOf((await params).slug)];
  return { title: s?.title + " — ZEYNEX AI", description: s?.description };
}
export default async function Page({ params }: Props) {
  const id = slugs.indexOf((await params).slug);
  if (id < 0) notFound();
  return <Detail id={id} />;
}
