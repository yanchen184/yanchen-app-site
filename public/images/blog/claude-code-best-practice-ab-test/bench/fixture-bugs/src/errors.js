import { messages } from './messages.js'

export class AppError extends Error {
  constructor(code, details = {}) {
    super(messages.en[code] ?? code)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }

  localized(locale) {
    return messages[locale]?.[this.code] ?? this.message
  }
}
