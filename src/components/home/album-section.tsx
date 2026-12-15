import { T } from "@/components/language";
import { getFacebookAlbum } from "@/lib/integrations/facebook-album";
import { TextLink } from "@/components/ui/links";
import { AlbumCarousel } from "./album-carousel";
import "@/app/album.css";

export function AlbumSection() {
  const result = getFacebookAlbum();
  return (
    <section
      className="section album-section"
      id="album"
      aria-labelledby="album-title"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <h2 id="album-title">
              <T text="ความภูมิใจของชาว SCI" />
            </h2>
            <p>{result.title || "ภาพจากอัลบั้ม Facebook ของคณะ"}</p>
          </div>
          <TextLink href={result.source}>
            <T text="ดูอัลบั้มทั้งหมด" />
          </TextLink>
        </div>
        {result.items.length ? (
          <AlbumCarousel key={result.checkedAt} photos={result.items} />
        ) : (
          <div className="empty-state" role="status">
            <p>{result.message}</p>
            <TextLink href={result.source}>
              <T text="เปิดอัลบั้ม Facebook" />
            </TextLink>
          </div>
        )}
      </div>
    </section>
  );
}
