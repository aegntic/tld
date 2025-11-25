export interface TLDUser {
  id: string
  email: string
}

export interface Domain {
  id: string
  user_id: string
  domain_name: string
  flipscore: number | null
  analysis_data: string | null
  created_at: string
}

export interface AnalysisResult {
  domain: string
  score: number
  reasoning: string
  estimatedValue?: {
    min: number
    mid: number
    max: number
  }
}

export interface D1Result<T = unknown> {
  results?: T[]
  success: boolean
  error?: string
  meta: {
    duration: number
    changes?: number
    last_row_id?: number
    rows_read?: number
    rows_written?: number
  }
}
