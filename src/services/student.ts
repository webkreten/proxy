import * as timetable from './timetable'
import * as grades from './grades'

export const getWeeklyTimetable = timetable.getWeeklyTimetable
export const getRecentGrades = grades.getRecentGrades
export const getGradesSummary = grades.getGradesSummary

export default {
  getWeeklyTimetable,
  getRecentGrades,
  getGradesSummary,
}
