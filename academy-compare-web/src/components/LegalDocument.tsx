import styles from "./LegalDocument.module.css";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export default function LegalDocument({
  title,
  effectiveDate,
  intro,
  sections,
}: {
  title: string;
  effectiveDate: string;
  intro?: string;
  sections: LegalSection[];
}) {
  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.effective}>시행일 {effectiveDate}</p>
      {intro && <p className={styles.intro}>{intro}</p>}
      <ol className={styles.sections}>
        {sections.map((section) => (
          <li key={section.heading} className={styles.section}>
            <h2 className={styles.heading}>{section.heading}</h2>
            {section.paragraphs.map((p, i) => (
              <p key={i} className={styles.paragraph}>
                {p}
              </p>
            ))}
            {section.list && (
              <ul className={styles.list}>
                {section.list.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
