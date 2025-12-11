import { Elysia } from 'elysia'
import * as studentService from '../services/student'
import { extractBearer, badRequest, runService } from '../utils'

export default function studentRoutes(app: Elysia) {
  const studentApp = new Elysia({
    prefix: '/student',
    detail: {
      tags: ['student'],
      security: [{ bearerAuth: [] }],
    },
  })

  studentApp.get(
    '/timetable/week',
    async ({ query, headers }) => {
      const token = extractBearer(headers)
      const { institute_code, week_start } = query as any

      if (!token || !institute_code || !week_start) {
        return badRequest({
          error:
            'Missing required parameters: authorization, institute_code, week_start (YYYY-MM-DD format, must be Monday)',
        })
      }

      return await runService(() =>
        studentService.getWeeklyTimetable(token as string, institute_code, week_start)
      )
    },
    {
      detail: {
        tags: ['student'],
        summary: 'Get weekly timetable',
        description:
          'Retrieve all lessons for a specific week (Monday-Sunday). Returns detailed information about each lesson including subject, teacher, room, time, topic, and more.',
        parameters: [
          {
            in: 'query',
            name: 'institute_code',
            required: true,
            schema: { type: 'string' },
            description: 'School institute code (e.g., klik000000000)',
          },
          {
            in: 'query',
            name: 'week_start',
            required: true,
            schema: { type: 'string', format: 'date' },
            description: 'Monday date of the week in YYYY-MM-DD format (e.g., 2025-11-04)',
          },
        ],
        responses: {
          200: {
            description: 'Weekly timetable retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      Uid: { type: 'string', description: 'Unique lesson identifier' },
                      Datum: { type: 'string', description: 'Lesson date' },
                      KezdetIdopont: { type: 'string', description: 'Start time (ISO 8601)' },
                      VegIdopont: { type: 'string', description: 'End time (ISO 8601)' },
                      Nev: { type: 'string', description: 'Subject name' },
                      Oraszam: { type: 'number', description: 'Period number' },
                      TanarNeve: { type: 'string', description: 'Teacher name' },
                      Tema: { type: 'string', description: 'Lesson topic/theme' },
                      TeremNeve: { type: 'string', description: 'Room name' },
                      Tantargy: {
                        type: 'object',
                        description: 'Subject details',
                        properties: {
                          Uid: { type: 'string' },
                          Nev: { type: 'string' },
                          Kategoria: { type: 'object' },
                        },
                      },
                      TanuloJelenlet: { type: 'object', description: 'Student attendance status' },
                      HaziFeladatUid: { type: 'string', description: 'Homework UID if any' },
                      BejelentettSzamonkeresUid: {
                        type: 'string',
                        description: 'Announced test UID if any',
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Missing required parameters' },
          401: { description: 'Invalid or missing authorization token' },
          500: { description: 'Failed to fetch timetable' },
        },
      },
    }
  )

  studentApp.get(
    '/grades',
    async ({ query, headers }) => {
      const token = extractBearer(headers)
      const { institute_code, limit } = query as any

      if (!token || !institute_code) {
        return badRequest({ error: 'Missing required parameters: authorization, institute_code' })
      }

      return await runService(() =>
        studentService.getRecentGrades(
          token as string,
          institute_code,
          limit ? parseInt(limit) : 10
        )
      )
    },
    {
      detail: {
        tags: ['student'],
        summary: 'Get recent grades',
        description:
          'Retrieve the most recent grades for the student. Returns detailed information about each grade including subject, value, teacher, date, and more. Grades are sorted by record date (newest first).',
        parameters: [
          {
            in: 'query',
            name: 'institute_code',
            required: true,
            schema: { type: 'string' },
            description: 'School institute code (e.g., klik000000000)',
          },
          {
            in: 'query',
            name: 'limit',
            required: false,
            schema: { type: 'integer', default: 10 },
            description: 'Maximum number of grades to return (default: 10)',
          },
        ],
        responses: {
          200: {
            description: 'Grades retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      Uid: { type: 'string', description: 'Unique grade identifier' },
                      RogzitesDatuma: { type: 'string', description: 'Record date (ISO 8601)' },
                      KeszitesDatuma: { type: 'string', description: 'Creation date (ISO 8601)' },
                      LattamozasDatuma: {
                        type: 'string',
                        description: 'Acknowledgment date (ISO 8601)',
                      },
                      Tantargy: {
                        type: 'object',
                        description: 'Subject information',
                        properties: {
                          Uid: { type: 'string' },
                          Nev: { type: 'string', description: 'Subject name' },
                          Kategoria: { type: 'object' },
                        },
                      },
                      Tema: { type: 'string', description: 'Topic/theme' },
                      Tipus: { type: 'object', description: 'Grade type' },
                      Mod: { type: 'object', description: 'Grade mode' },
                      ErtekFajta: { type: 'object', description: 'Value type' },
                      ErtekeloTanarNeve: { type: 'string', description: 'Teacher name' },
                      SzamErtek: { type: 'number', description: 'Numeric value (1-5)' },
                      SzovegesErtek: { type: 'string', description: 'Text value' },
                      SulySzazalekErteke: { type: 'number', description: 'Weight percentage' },
                      SzovegesErtekelesRovidNev: {
                        type: 'string',
                        description: 'Short text evaluation',
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Missing required parameters' },
          401: { description: 'Invalid or missing authorization token' },
          500: { description: 'Failed to fetch grades' },
        },
      },
    }
  )

  studentApp.get(
    '/grades/summary',
    async ({ query, headers }) => {
      const token = extractBearer(headers)
      const { institute_code } = query as any

      if (!token || !institute_code) {
        return badRequest({ error: 'Missing required parameters: authorization, institute_code' })
      }

      return await runService(() =>
        studentService.getGradesSummary(token as string, institute_code)
      )
    },
    {
      detail: {
        tags: ['student'],
        summary: 'Get grades summary by subject',
        description:
          'Retrieve all subjects with student/class averages and all grades grouped by subject. Each subject includes the student average, class average, and all individual grades sorted by date.',
        parameters: [
          {
            in: 'query',
            name: 'institute_code',
            required: true,
            schema: { type: 'string' },
            description: 'School institute code (e.g., klik000000000)',
          },
        ],
        responses: {
          200: {
            description: 'Grades summary by subject retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      subject: { type: 'string', description: 'Subject name' },
                      studentAverage: {
                        type: 'number',
                        nullable: true,
                        description: "Student's average grade in this subject (1-5 scale)",
                      },
                      classAverage: {
                        type: 'number',
                        nullable: true,
                        description: 'Class average grade in this subject (1-5 scale)',
                      },
                      grades: {
                        type: 'array',
                        description:
                          'All grades for this subject sorted by record date (newest first)',
                        items: {
                          type: 'object',
                          description: 'Full grade object from eKreta API',
                          properties: {
                            Uid: { type: 'string' },
                            RogzitesDatuma: { type: 'string', format: 'date-time' },
                            Tantargy: {
                              type: 'object',
                              properties: {
                                Uid: { type: 'string' },
                                Nev: { type: 'string' },
                              },
                            },
                            SzamErtek: { type: 'number', description: 'Numeric value (1-5)' },
                            SzovegesErtek: { type: 'string', description: 'Text value' },
                            ErtekeloTanarNeve: { type: 'string', description: 'Teacher name' },
                            Tema: { type: 'string', description: 'Topic' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Missing required parameters' },
          401: { description: 'Invalid or missing authorization token' },
          500: { description: 'Failed to fetch grades summary' },
        },
      },
    }
  )

  app.use(studentApp)
  return app
}
