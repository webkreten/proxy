import makeRequest from './client'

export async function getClassGroups(accessToken: string, instituteCode: string) {
  return makeRequest({
    method: 'GET',
    endpoint: 'sajat/OsztalyCsoportok',
    accessToken,
    instituteCode,
  })
}

export async function getSubjectAverages(
  accessToken: string,
  instituteCode: string,
  classGroupUid: string
) {
  const studyTaskUid = classGroupUid.split(',')[0]

  return makeRequest({
    method: 'GET',
    endpoint: `sajat/Ertekelesek/Atlagok/OsztalyCsoportonkent/${studyTaskUid}`,
    accessToken,
    instituteCode,
  })
}

export default { getClassGroups, getSubjectAverages }
