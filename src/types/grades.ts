export interface Grade {
  Uid: string
  RogzitesDatuma: string
  KeszitesDatuma: string
  LattamozasDatuma: string | null
  Tantargy: {
    Uid: string
    Nev: string
    Kategoria: {
      Uid: string
      Nev: string
      Leiras: string
    }
    SortIndex: number
  }
  Tema: string
  Tipus: {
    Uid: string
    Nev: string
    Leiras: string
  }
  Mod: {
    Uid: string
    Nev: string
    Leiras: string
  }
  ErtekFajta: {
    Uid: string
    Nev: string
    Leiras: string
  }
  ErtekeloTanarNeve: string
  Jelleg: string
  SzamErtek: number
  SzovegesErtek: string
  SulySzazalekErteke: number
  SzovegesErtekelesRovidNev: string | null
  OsztalyCsoport: {
    Uid: string
  }
  SortIndex: number
}

export interface SubjectSummary {
  subject: string
  studentAverage: number | null
  classAverage: number | null
}

export interface ClassGroup {
  Uid: string
  Nev: string
  OsztalyFonok: {
    Uid: string
  }
  OsztalyFonokHelyettes: any
  OktatasNevelesiFeladat: {
    Uid: string
    Nev: string
    Leiras: string
  }
  OktatasNevelesiKategoria: {
    Uid: string
    Nev: string
    Leiras: string
  }
  OktatasNevelesiFeladatSortIndex: number
  IsAktiv: boolean
  Tipus: string
  Tagsagok: Array<{
    BesorolasDatuma: string
    KisorolasDatuma: string | null
  }>
}

export interface SubjectAverage {
  Uid: string
  Tantargy: {
    Uid: string
    Nev: string
    Kategoria: {
      Uid: string
      Nev: string
      Leiras: string
    }
    SortIndex: number
  }
  Atlag: number | null
  AtlagAlakulasaIdoFuggvenyeben: Array<{
    Atlag: number
    Datum: string
  }>
  SulyozottOsztalyzatOsszege: number | null
  SulyozottOsztalyzatSzama: number | null
  SortIndex: number
}
