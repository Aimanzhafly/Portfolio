import { notFound } from "next/navigation";
import { videoCategories } from "@/lib/portfolio-categories";
import VideographyGallery from "../VideographyGallery";

export function generateStaticParams() {
  return videoCategories.map(category => ({ category: category.id }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const selected = videoCategories.find(item => item.id === category);
  if (!selected) notFound();
  return <VideographyGallery category={selected.id} />;
}
