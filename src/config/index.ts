export const EKRETA = {
  IDP_BASE: process.env.EKRETA_IDP_BASE || 'https://idp.e-kreta.hu',
  CLIENT_ID: process.env.EKRETA_CLIENT_ID || 'kreta-ellenorzo-student-mobile-ios',
  TIMEOUT: Number(process.env.EKRETA_TIMEOUT ?? 10000),

  CODE_CHALLENGE: 'HByZRRnPGb-Ko_wTI7ibIba1HQ6lor0ws4bcgReuYSQ',
  CODE_VERIFIER: 'DSpuqj_HhDX4wzQIbtn8lr8NLE5wEi1iVLMtMK0jY6c',
  REDIRECT_URI: 'https://mobil.e-kreta.hu/ellenorzo-student/prod/oauthredirect',
  STATE: 'kreten_student_mobile',
}

export default EKRETA
