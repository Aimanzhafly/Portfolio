
import PhotographyProject from "@/components/photography/PhotographyProject";

import { uwbPhotos } from "@/lib/uwb-photos";

export default function UWBPage() {
  return (
    <PhotographyProject
      title="UWB."
      category="STREETWEAR · LIFESTYLE · EDITORIAL"
      year="2026"
      description="A visual exploration of streetwear, identity and contemporary lifestyle through photography."
      photos={uwbPhotos}
      coverPosition="center 20%"
      projectNumber="002"
    />
  );
}
