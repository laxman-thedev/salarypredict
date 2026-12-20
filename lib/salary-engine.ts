export type SalaryEstimateRequest = {
  jobRole: string
  experienceYears: number
  educationLevel: string
  skills: string[]
  location: string
  industry: string
  companyType: string
}

export type SalaryFactor = {
  name: string
  impact: string
  direction: "positive" | "negative" | "neutral"
}

export type SalaryEstimateResponse = {
  estimatedAnnualSalary: number
  minimumSalary: number
  maximumSalary: number
  monthlySalary: number
  influencingFactors: SalaryFactor[]
  methodology: string
}

export type SalaryForecastRequest = {
  currentSalary: number
  jobRole: string
  experienceYears: number
  location: string
  durationYears: 1 | 2 | 3 | 5
}

export type SalaryForecastResponse = {
  currentSalary: number
  expectedGrowthPercentage: number
  projections: Array<{ year: number; salary: number; basis: string }>
  methodology: "assumption-based"
}

const roleBaselines: Record<string, number> = {
  "Software Engineer": 850_000,
  "Data Scientist": 950_000,
  "Product Manager": 1_000_000,
  "UX Designer": 720_000,
  "DevOps Engineer": 880_000,
  "Business Analyst": 650_000,
  "Data Engineer": 900_000,
}

const locationFactors: Record<string, number> = {
  Bangalore: 1.14,
  Hyderabad: 1.05,
  Chennai: 0.98,
  Pune: 1,
  Mumbai: 1.13,
  Delhi: 1.08,
}

const educationFactors: Record<string, number> = {
  "High school": 0.86,
  Diploma: 0.92,
  "Bachelor's degree": 1,
  "Master's degree": 1.1,
  Doctorate: 1.16,
}

const industryFactors: Record<string, number> = {
  Technology: 1.05,
  Finance: 1.1,
  Healthcare: 1,
  "E-commerce": 1.04,
  Consulting: 1.03,
  Telecommunications: 0.99,
}

const companyFactors: Record<string, number> = {
  Startup: 0.94,
  "Mid-size company": 1,
  Enterprise: 1.1,
  "Public sector": 0.91,
  Consultancy: 0.98,
}

const highDemandSkills = ["python", "machine learning", "aws", "cloud", "sql", "kubernetes", "react", "data engineering"]
const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value))
const roundToFiveThousand = (value: number) => Math.round(value / 5_000) * 5_000

export function estimateSalary(profile: SalaryEstimateRequest): SalaryEstimateResponse {
  const experience = clamp(profile.experienceYears, 0, 50)
  const experienceFactor = 1 + Math.min(experience, 20) * 0.075
  const matchedSkills = profile.skills.filter((skill) => highDemandSkills.some((keyword) => skill.toLowerCase().includes(keyword))).length
  const skillFactor = 1 + Math.min(matchedSkills * 0.025, 0.15)
  const factors = [
    { name: "Experience", value: experienceFactor },
    { name: "Education", value: educationFactors[profile.educationLevel] ?? 1 },
    { name: "Location", value: locationFactors[profile.location] ?? 1 },
    { name: "Industry", value: industryFactors[profile.industry] ?? 1 },
    { name: "Company type", value: companyFactors[profile.companyType] ?? 1 },
    { name: "In-demand skills", value: skillFactor },
  ]

  const estimatedAnnualSalary = roundToFiveThousand(
    (roleBaselines[profile.jobRole] ?? 700_000) * factors.reduce((total, factor) => total * factor.value, 1),
  )

  return {
    estimatedAnnualSalary,
    minimumSalary: roundToFiveThousand(estimatedAnnualSalary * 0.88),
    maximumSalary: roundToFiveThousand(estimatedAnnualSalary * 1.12),
    monthlySalary: Math.round(estimatedAnnualSalary / 12),
    influencingFactors: factors.map(({ name, value }) => ({
      name,
      impact: `${value >= 1 ? "+" : ""}${Math.round((value - 1) * 100)}%`,
      direction: value > 1 ? "positive" : value < 1 ? "negative" : "neutral",
    })),
    methodology: "Transparent weighted rules; not a trained machine-learning model.",
  }
}

const roleGrowthAssumptions: Record<string, number> = {
  "Software Engineer": 0.065,
  "Data Scientist": 0.07,
  "Product Manager": 0.062,
  "UX Designer": 0.052,
  "DevOps Engineer": 0.067,
  "Business Analyst": 0.05,
  "Data Engineer": 0.068,
}

export function forecastSalary(profile: SalaryForecastRequest): SalaryForecastResponse {
  const baseGrowth = roleGrowthAssumptions[profile.jobRole] ?? 0.055
  const experienceAdjustment = profile.experienceYears < 3 ? 0.012 : profile.experienceYears > 10 ? -0.008 : 0
  const locationAdjustment = profile.location === "Bangalore" || profile.location === "Hyderabad" ? 0.004 : 0
  const annualGrowth = clamp(baseGrowth + experienceAdjustment + locationAdjustment, 0.035, 0.1)
  const projections = Array.from({ length: profile.durationYears }, (_, index) => {
    const year = index + 1
    return {
      year,
      salary: roundToFiveThousand(profile.currentSalary * (1 + annualGrowth) ** year),
      basis: `Assumption-based compound growth · ${(annualGrowth * 100).toFixed(1)}% per year`,
    }
  })
  const projectedSalary = projections.at(-1)?.salary ?? profile.currentSalary

  return {
    currentSalary: profile.currentSalary,
    expectedGrowthPercentage: profile.currentSalary > 0 ? ((projectedSalary / profile.currentSalary) - 1) * 100 : 0,
    projections,
    methodology: "assumption-based",
  }
}
