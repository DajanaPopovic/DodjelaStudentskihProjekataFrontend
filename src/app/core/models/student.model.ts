export interface Student {
  id: number;
  ime: string;
  prezime: string;
  email: string;
  indexBroj: string;
  godina: number;
  projectId?: number | null;
  projectNaziv?: string | null;
}

export interface StudentCreate {
  ime: string;
  prezime: string;
  email: string;
  indexBroj: string;
  godina: number;
}

export interface AssignProject {
  studentId: number;
  projectId: number;
}
