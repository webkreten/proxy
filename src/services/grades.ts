import type { Grade, SubjectSummary, ClassGroup, SubjectAverage } from '../types/grades'
import makeRequest from './client'
import { getClassGroups } from './classgroups'

async function getSubjectClassAverage(
  token: string,
  code: string,
  studyTaskUid: string,
  subjectUid: string
): Promise<number | null> {
  try {
    const averages = await makeRequest({
      method: 'GET',
      endpoint: 'sajat/Ertekelesek/Atlagok/OsztalyAtlagok',
      accessToken: token,
      instituteCode: code,
      params: {
        oktatasiNevelesiFeladatUid: studyTaskUid,
        tantargyUid: subjectUid,
      },
    })

    const subjectAvg = Array.isArray(averages)
      ? averages.find((a: any) => a.Tantargy?.Uid === subjectUid)
      : averages

    return subjectAvg?.OsztalyCsoportAtlag ?? null
  } catch {
    return null
  }
}

async function getAllGrades(accessToken: string, instituteCode: string): Promise<Grade[]> {
  const grades = await makeRequest({
    method: 'GET',
    endpoint: 'sajat/Ertekelesek',
    accessToken,
    instituteCode,
  })
  return grades.sort(
    (a: any, b: any) => new Date(b.RogzitesDatuma).getTime() - new Date(a.RogzitesDatuma).getTime()
  )
}

export async function getRecentGrades(
  accessToken: string,
  instituteCode: string,
  limit: number = 10
): Promise<Grade[]> {
  const grades = await getAllGrades(accessToken, instituteCode)
  return grades.slice(0, limit)
}

export async function getGradesSummary(token: string, instituteCode: string) {
  const [grades, classGroups] = await Promise.all([
    getAllGrades(token, instituteCode),
    getClassGroups(token, instituteCode),
  ])

  const subjectMap = new Map<
    string,
    {
      name: string
      weightedGrades: { value: number; weight: number }[]
      allGrades: Grade[]
      classGroupUid: string
      subjectUid: string
    }
  >()

  for (const grade of grades) {
    const { Tantargy, OsztalyCsoport, SzamErtek, SulySzazalekErteke } = grade
    if (!Tantargy?.Nev || !OsztalyCsoport?.Uid || !Tantargy?.Uid) continue

    if (!subjectMap.has(Tantargy.Nev)) {
      subjectMap.set(Tantargy.Nev, {
        name: Tantargy.Nev,
        weightedGrades: [],
        allGrades: [],
        classGroupUid: OsztalyCsoport.Uid,
        subjectUid: Tantargy.Uid,
      })
    }

    const subjectData = subjectMap.get(Tantargy.Nev)!
    subjectData.allGrades.push(grade)
    if (SzamErtek >= 1 && SzamErtek <= 5) {
      subjectData.weightedGrades.push({
        value: SzamErtek,
        weight: SulySzazalekErteke || 100,
      })
    }
  }

  const subjects = []

  for (const subject of subjectMap.values()) {
    // Calculate weighted average: Σ(grade × weight) / Σ(weight)
    const studentAvg =
      subject.weightedGrades.length > 0
        ? subject.weightedGrades.reduce((sum, g) => sum + g.value * g.weight, 0) /
          subject.weightedGrades.reduce((sum, g) => sum + g.weight, 0)
        : null

    const classGroup = classGroups.find((cg: any) => cg.Uid === subject.classGroupUid)
    const classAvg = classGroup?.OktatasNevelesiFeladat?.Uid
      ? await getSubjectClassAverage(
          token,
          instituteCode,
          classGroup.OktatasNevelesiFeladat.Uid,
          subject.subjectUid
        )
      : null

    subjects.push({
      subject: subject.name,
      studentAverage: studentAvg,
      classAverage: classAvg,
      grades: subject.allGrades,
    })
  }

  return subjects.sort((a, b) => a.subject.localeCompare(b.subject))
}

export default { getRecentGrades, getGradesSummary }
