export function groupExperienceJobs(jobs) {
  const groups = []

  for (const job of jobs) {
    const previous = groups.at(-1)

    if (previous?.company === job.company) {
      previous.roles.push(job)
    } else {
      groups.push({ company: job.company, roles: [job] })
    }
  }

  return groups
}
