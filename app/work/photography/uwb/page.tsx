
import PhotographyProject from "@/components/photography/PhotographyProject";
import { coverImage, coverPosition } from "@/lib/portfolio-covers";

import { uwbPhotos } from "@/lib/uwb-photos";

export default function UWBPage() {
  return (
    <PhotographyProject
      title="UWB."
      category="STREETWEAR · LIFESTYLE · EDITORIAL"
      year="2026"
      description="A visual exploration of streetwear, identity and contemporary lifestyle through photography."
      photos={uwbPhotos}
      cover={coverImage("photography-uwb-hero")}
      coverPosition={coverPosition("photography-uwb-hero", "center 20%")}
      projectNumber="002"
    />
  );
}
