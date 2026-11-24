import { Marquee } from "@/components/ui/marquee";
import { BrandGlyph, SKILL_BRANDS, type SkillBrand } from "@/data/logos";

// Split across 4 diagonal 3D marquee columns so every column showcases distinct monochrome skills
const COL_1: SkillBrand[] = SKILL_BRANDS.filter((_, i) => i % 4 === 0);
const COL_2: SkillBrand[] = SKILL_BRANDS.filter((_, i) => i % 4 === 1);
const COL_3: SkillBrand[] = SKILL_BRANDS.filter((_, i) => i % 4 === 2);
const COL_4: SkillBrand[] = SKILL_BRANDS.filter((_, i) => i % 4 === 3);

function SkillCard3D({ skill }: { skill: SkillBrand }) {
  return (
    <figure className="marquee-3d__card" aria-label={`${skill.name} (${skill.category})`}>
      <div className="marquee-3d__card-row">
        <span className="marquee-3d__icon-box" aria-hidden="true">
          <BrandGlyph icon={skill.icon} size={20} />
        </span>
        <div className="marquee-3d__meta">
          <figcaption className="marquee-3d__title">{skill.name}</figcaption>
          <p className="marquee-3d__cat mono">{skill.category}</p>
        </div>
      </div>
    </figure>
  );
}

export default function TechMarquee3DSection() {
  return (
    <section className="marquee-3d-section" aria-label="Tools and technologies I use">
      <p className="eyebrow tech-loop__label marquee-3d-section__label">
        Tools &amp; technologies I use
      </p>

      <div className="marquee-3d">
        <div className="marquee-3d__plane">
          <Marquee vertical pauseOnHover repeat={3} durationSec={26} gapPx={14} className="marquee-3d__col">
            {COL_1.map((skill) => (
              <SkillCard3D key={skill.name} skill={skill} />
            ))}
          </Marquee>

          <Marquee vertical reverse pauseOnHover repeat={3} durationSec={30} gapPx={14} className="marquee-3d__col">
            {COL_2.map((skill) => (
              <SkillCard3D key={skill.name} skill={skill} />
            ))}
          </Marquee>

          <Marquee vertical reverse pauseOnHover repeat={3} durationSec={28} gapPx={14} className="marquee-3d__col">
            {COL_3.map((skill) => (
              <SkillCard3D key={skill.name} skill={skill} />
            ))}
          </Marquee>

          <Marquee vertical pauseOnHover repeat={3} durationSec={24} gapPx={14} className="marquee-3d__col">
            {COL_4.map((skill) => (
              <SkillCard3D key={skill.name} skill={skill} />
            ))}
          </Marquee>
        </div>

        {/* 4-edge gradient vignette masks fading cleanly into the current light/dark background */}
        <div className="marquee-3d__fade marquee-3d__fade--top" aria-hidden="true" />
        <div className="marquee-3d__fade marquee-3d__fade--bottom" aria-hidden="true" />
        <div className="marquee-3d__fade marquee-3d__fade--left" aria-hidden="true" />
        <div className="marquee-3d__fade marquee-3d__fade--right" aria-hidden="true" />
      </div>
    </section>
  );
}
