import type { Lesson } from '../types/timetable'
import makeRequest from './client'

export async function getWeeklyTimetable(
  accessToken: string,
  instituteCode: string,
  weekStart: string
) {
  const startDate = new Date(weekStart)
  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)

  const formatDate = (date: Date) => date.toISOString().split('T')[0]

  const lessons = await makeRequest({
    method: 'GET',
    endpoint: 'sajat/OrarendElemek',
    accessToken,
    instituteCode,
    params: {
      datumTol: formatDate(startDate),
      datumIg: formatDate(endDate),
    },
  })

  return lessons.sort(
    (a: any, b: any) => new Date(a.KezdetIdopont).getTime() - new Date(b.KezdetIdopont).getTime()
  )
}

export default { getWeeklyTimetable }
