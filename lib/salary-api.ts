export type SalaryEstimateRequest = {
  jobRole: string
  experienceYears: number
  educationLevel: string
  skills: string[]
  location: string
  industry: string
  companyType: string
}

export type SalaryEstimateResponse = {
  estimatedAnnualSalary: number
  minimumSalary: number
  maximumSalary: number
  monthlySalary: number
  influencingFactors: Array<{ name: string; impact: string; direction: "positive" | "negative" | "neutral" }>
  modelName?: string
  datasetVersion?: string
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
  projections: Array<{ year: number; salary: number; basis?: string }>
  methodology: "historical-data" | "assumption-based"
  modelName?: string
  datasetVersion?: string
}

export type ApiResult<T> = { data: T; demo: false } | { data: null; demo: true; error: string }

const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")

async function request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  if (!apiBase) return { data: null, demo: true, error: "Flask API is not configured. Add NEXT_PUBLIC_API_URL to connect your model backend." }
  try {
    const response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) throw new Error(`The API returned ${response.status}.`)
    return { data: (await response.json()) as T, demo: false }
  } catch (error) {
    return { data: null, demo: true, error: error instanceof Error ? error.message : "Unable to reach the Flask API." }
  }
}

export const salaryApi = {
  estimate: (payload: SalaryEstimateRequest) => request<SalaryEstimateResponse>("/api/predict-salary", { method: "POST", body: JSON.stringify(payload) }),
  forecast: (payload: SalaryForecastRequest) => request<SalaryForecastResponse>("/api/forecast-salary", { method: "POST", body: JSON.stringify(payload) }),
  dashboard: () => request<Record<string, unknown>>("/api/dashboard"),
  analytics: () => request<Record<string, unknown>>("/api/salary-analytics"),
  performance: () => request<Record<string, unknown>>("/api/model-performance"),
}
