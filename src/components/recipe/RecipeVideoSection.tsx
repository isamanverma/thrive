"use client";

interface RecipeVideoSectionProps {
  videos?: Array<{
    title: string;
    youTubeId: string;
    rating: number;
    thumbnail: string;
  }>;
  sourceUrl?: string;
}

export function RecipeVideoSection({ videos }: RecipeVideoSectionProps) {
  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="h-6 w-1 rounded-full bg-primary" aria-hidden="true" />
        <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Watch Recipe Video
        </h3>
      </div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videos[0].youTubeId}`}
          title={videos[0].title}
          frameBorder="0"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
