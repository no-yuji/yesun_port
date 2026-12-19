import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, BookOpen, Sparkle } from "lucide-react";
import { ABOUT_DATA } from "@/data/portfolio";
import styles from "./AboutResume.module.css";

export function AboutResume({ inDialog = false }: { inDialog?: boolean }) {
  const Title = inDialog ? "h2" : "h1";
  const SectionTitle = inDialog ? "h3" : "h2";

  return (
    <article className={`${styles.sheet}${inDialog ? ` ${styles.inDialog}` : ""}`} aria-labelledby="about-title">
      <header className={styles.topline}>
        <span>YESUN / ABOUT ME</span>
        <Link href={inDialog ? "/about" : "/"}>
          {inDialog ? "Open full page" : "Back to portfolio"}
          {inDialog ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
        </Link>
      </header>

      <div className={styles.grid}>
        <aside className={styles.identity} aria-label="Portrait and identity">
          <div className={styles.portrait}>
            <div className={styles.portraitPlaceholder}>
              <span className={styles.photoCross} aria-hidden="true">+</span>
              <span>{ABOUT_DATA.portrait}</span>
            </div>
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} className={`${styles.handle} ${styles[`handle${index}`]}`} aria-hidden="true" />
            ))}
            <span className={styles.rotationHandle} aria-hidden="true" />
          </div>

          <div className={styles.signature}>
            <span className={styles.wordmark} aria-label="Yesun">YESUN</span>
            <p>{ABOUT_DATA.age}<br />{ABOUT_DATA.location}</p>
          </div>
        </aside>

        <div className={styles.column}>
          <section className={styles.introduction}>
            <Title id="about-title" className={styles.greeting}>{ABOUT_DATA.greeting}</Title>
            <p className={styles.bio}>{ABOUT_DATA.introduction}</p>
          </section>

          <section className={styles.section} aria-labelledby="about-contact">
            <SectionTitle id="about-contact" className={styles.sectionTitle}>Contact</SectionTitle>
            <div className={styles.contactDetails}>
              <p>{ABOUT_DATA.phone}</p>
              <p>{ABOUT_DATA.email}</p>
            </div>
            <div className={styles.socials}>
              <div>
                <h3>{ABOUT_DATA.socials[0].label}</h3>
                <p>{ABOUT_DATA.socials[0].handle}</p>
              </div>
              <div className={styles.socialStack}>
                {ABOUT_DATA.socials.slice(1).map((social) => (
                  <div key={social.label}>
                    <h3>{social.label}</h3>
                    <p>{social.handle}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="about-education">
            <SectionTitle id="about-education" className={styles.sectionTitle}>Education</SectionTitle>
            <div className={styles.education}>
              {ABOUT_DATA.education.map((item) => (
                <div key={item.school} className={styles.educationItem}>
                  <p className={styles.date}>{item.date}</p>
                  <div><h3>{item.qualification}</h3><p>{item.school}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="about-achievement">
            <SectionTitle id="about-achievement" className={styles.sectionTitle}>Achievement</SectionTitle>
            <div className={styles.achievements}>
              {ABOUT_DATA.achievements.map((item) => (
                <div key={item.award}>
                  <h3 className={styles.editorial}>{item.award}</h3>
                  <p>{item.organization} <span className={styles.awardDate}>{item.date}</span></p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={styles.column}>
          <section aria-labelledby="about-experience">
            <SectionTitle id="about-experience" className={styles.sectionTitle}>Experience</SectionTitle>
            <ol className={styles.timeline}>
              {ABOUT_DATA.experience.map((item) => (
                <li key={item.role} className={styles.experienceItem}>
                  <div className={styles.experienceMark} aria-hidden="true">
                    {item.mark === "spark" ? <Sparkle size={29} strokeWidth={1.4} /> : <BookOpen size={27} strokeWidth={1.4} />}
                  </div>
                  <div className={styles.experienceText}>
                    <p className={styles.date}>{item.date}</p>
                    <h3 className={styles.role}>{item.role}</h3>
                    <p className={styles.organization}>{item.organization}</p>
                    <p className={styles.impact}>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className={`${styles.section} ${styles.valuesFields}`}>
            <section aria-labelledby="about-values">
              <SectionTitle id="about-values" className={styles.sectionTitle}>Personal Values</SectionTitle>
              <p>{ABOUT_DATA.values}</p>
            </section>
            <section aria-labelledby="about-fields">
              <SectionTitle id="about-fields" className={styles.sectionTitle}>Focus Fields</SectionTitle>
              <p>{ABOUT_DATA.fields}</p>
            </section>
          </div>

          <section className={styles.section} aria-labelledby="about-skills">
            <SectionTitle id="about-skills" className={styles.sectionTitle}>Technical Skills</SectionTitle>
            <ul className={styles.skills}>
              {ABOUT_DATA.skills.map((skill) => (
                <li key={skill.name}>
                  <span className={styles.skillBadge} aria-hidden="true">{skill.abbreviation}</span>
                  <span className={styles.skillName}>{skill.name}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
