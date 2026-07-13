export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  video?: {
    id: number
    youtubeId: string
    tituloPersonalizado: string
    thumbnailUrl: string
    canalNombre: string
    duracion: number
  }
  isAd?: boolean
  createdAt: Date
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}
