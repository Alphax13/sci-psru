import { T } from "@/components/language";
import { TextLink } from "@/components/ui/links";

export function FacultyVideo() {
  return (
    <section
      className="container faculty-video-section"
      id="faculty-video"
      aria-labelledby="faculty-video-title"
    >
      <div className="faculty-video-panel">
        <div className="faculty-video-copy">
          <h2 id="faculty-video-title">
            <T text="รู้จักหลักสูตรผ่านวิดีโอ" />
          </h2>
          <p>
            <T text="วิดีโอแนะนำหลักสูตรระดับปริญญาตรี จากช่อง scitech psru" />
          </p>
          <TextLink href="https://www.youtube.com/watch?v=x_nQ08CUACU">
            <T text="ดูบน YouTube" />
          </TextLink>
        </div>
        <div className="faculty-video-player">
          <iframe
            src="https://www.youtube-nocookie.com/embed/x_nQ08CUACU?autoplay=1&mute=1&playsinline=1&controls=1&rel=0&hl=th"
            title="หลักสูตรที่เปิดสอนระดับปริญญาตรี คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม"
            width="800"
            height="450"
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
