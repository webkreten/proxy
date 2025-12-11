export interface Lesson {
  Uid: string
  Datum: string
  KezdetIdopont: string
  VegIdopont: string
  Nev: string
  Oraszam: number
  OraEvesSorszama: number
  OsztalyCsoport: {
    Uid: string
  }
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
  Tema: string | null
  IsHaziFeladatMegadva: boolean
  BejelentettSzamonkeresUid: string | null
  HelyettesTanarNeve: string | null
  TanarNeve: string
  Statusz: {
    Uid: string
    Nev: string
    Leiras: string
  }
  TeremNeve: string
  Tipus: {
    Uid: string
    Nev: string
    Leiras: string
  }
}
