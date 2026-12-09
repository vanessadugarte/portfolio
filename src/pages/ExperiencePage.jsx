import { useOutletContext } from 'react-router-dom'
import { usePageMetadata } from '../hooks/usePageMetadata.js'
import mandarinChineseCertificate from '../assets/images/certificates/chino-mandarin-certificado40horas.jpeg'
import webDevelopmentCertificate from '../assets/images/certificates/desarrolloweb-coderhouse.jpeg'
import italianB2Certificate from '../assets/images/certificates/italiano-b2-cepac-limpio.png'
import javascriptCertificate from '../assets/images/certificates/javascript-coderhouse.jpeg'
import reactCertificate from '../assets/images/certificates/react-coderhouse.jpeg'
import './ExperiencePage.scss'

const certificateFiles = {
  'web-development': webDevelopmentCertificate,
  javascript: javascriptCertificate,
  react: reactCertificate,
  'mandarin-chinese': mandarinChineseCertificate,
  'italian-b2': italianB2Certificate,
}

function ExperiencePage() {
  const { text } = useOutletContext()
  const { experience } = text
  const headingRef = usePageMetadata(experience.fullTitle)

  return (
    <section className="experience-landing" aria-labelledby="experience-title">
      <header className="experience-intro">
        <h1 id="experience-title" ref={headingRef} tabIndex={-1}>{experience.fullTitle}</h1>
        <p>{experience.intro}</p>
      </header>

      <section className="experience-block" aria-labelledby="employment-title">
        <h2 id="employment-title">{experience.employmentLabel}</h2>
        <ol className="experience-timeline">
          {experience.jobs.map((job) => (
            <li className="experience-timeline-item" key={`${job.company}-${job.role}-${job.meta}`}>
              <article className="experience-job">
                <p className="experience-job-meta">{job.meta}</p>
                <h3>{job.role}</h3>
                <p className="experience-job-company">{job.company}</p>
                <ul className="experience-job-highlights">
                  {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section className="experience-block education" aria-labelledby="education-title">
        <h2 id="education-title">{experience.educationLabel}</h2>
        <p className="experience-education-degree">{experience.education.degree}</p>
        <p className="experience-education-school">{experience.education.school}</p>
        <p className="experience-education-meta">{experience.education.meta}</p>
      </section>

      <section className="experience-block certificates" aria-labelledby="certificates-title">
        <h2 id="certificates-title">{experience.certificatesLabel}</h2>
        <ul className="certificates-list">
          {experience.certificates.map((certificate) => (
            <li key={certificate.id}>
              <a
                href={certificateFiles[certificate.id]}
                target="_blank"
                rel="noreferrer"
                aria-label={`${certificate.title}, ${certificate.provider}. ${experience.certificateOpensInNewTab}`}
              >
                {certificate.title} ({certificate.provider})
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="experience-block experience-details" aria-labelledby="skills-title">
        <h2 id="skills-title">{experience.skillsLabel}</h2>
        <ul className="skills-list">
          {experience.skills.map((skill) => (
            <li key={skill.title}>
              <strong>{skill.title}:</strong>{' '}
              <span>{skill.items}</span>
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}

export default ExperiencePage
