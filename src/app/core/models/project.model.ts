export type ProjectStatus = 'Otvoren' | 'Popunjen' | 'Zatvoren';

export interface Project {
  id: number;
  naziv: string;
  opis: string;
  maxStudenata: number;
  status: ProjectStatus;
  mentorId: number;
  mentorImePrezime?: string | null;
  brojPrijavljenih: number;
}

export interface ProjectCreate {
  naziv: string;
  opis: string;
  maxStudenata: number;
  mentorId: number;
}
