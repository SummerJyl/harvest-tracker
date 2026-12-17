export interface Harvest {
  id: string
  harvested_on: string
  crop: string
  weight_lbs: number
  notes: string | null
}

export interface Recipient {
  id: string
  name: string
  dropoff_hours: string | null
  accepted_items: string | null
}

export interface Donation {
  id: string
  harvest_id: string
  recipient_id: string
  donated_on: string
  weight_lbs: number
}
