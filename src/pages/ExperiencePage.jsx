import { useOutletContext } from 'react-router-dom'
import { usePageMetadata } from '../hooks/usePageMetadata.js'
import { groupExperienceJobs } from '../content/experience.js'
import mandarinChineseCertificate from '../assets/images/certificates/chino-mandarin-certificado40horas.jpeg'
import webDevelopmentCertificate from '../assets/images/certificates/desarrolloweb-coderhouse.jpeg'
import italianB2Certificate from '../assets/images/certificates/italiano-b2-cepac-limpio.png'
import javascriptCertificate from '../assets/images/certificates/javascript-coderhouse.jpeg'
import reactCertificate from '../assets/images/certificates/react-coderhouse.jpeg'
import spanishCv from '../../output/pdf/cv-vanessa-dugarte-es.pdf'
import englishCv from '../../output/pdf/cv-vanessa-dugarte-en.pdf'
import './ExperiencePage.scss'

const certificateFiles = {
  'web-development': webDevelopmentCertificate,
  javascript: javascriptCertificate,
  react: reactCertificate,
  'mandarin-chinese': mandarinChineseCertificate,
  'italian-b2': italianB2Certificate,
}

function ExperiencePage() {
  const { text, language } = useOutletContext()
  const { experience } = text
  const headingRef = usePageMetadata(experience.fullTitle)
  const companies = groupExperienceJobs(experience.jobs)
  const cvFile = language === 'en' ? englishCv : spanishCv

  return (
    <section className="experience-landing" aria-labelledby="experience-title">
      <header className="experience-intro">
        <h1 id="experience-title" ref={headingRef} tabIndex={-1}>{experience.fullTitle}</h1>
        <p>{experience.intro}</p>
        <a className="experience-cv-download" href={cvFile} download={language === 'en' ? 'Vanessa-Dugarte-CV-EN.pdf' : 'Vanessa-Dugarte-CV-ES.pdf'}>{experience.downloadCv}</a>
      </header>

      <section className="experience-block" aria-labelledby="employment-title">
        <h2 id="employment-title">{experience.employmentLabel}</h2>
        <ol className="experience-timeline">
          {companies.map((company) => (
            <li className="experience-timeline-item" key={company.company}>
              <article className="experience-company">
                <h3>{company.company}</h3>
                <div className="experience-company-roles">
                  {company.roles.map((job) => (
                    <section className="experience-job" key={`${job.role}-${job.meta}`}>
                      <p className="experience-job-meta">{job.meta}</p>
                      <h4>{job.role}</h4>
                      <ul className="experience-job-highlights">
                        {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                      </ul>
                    </section>
                  ))}
                </div>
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
