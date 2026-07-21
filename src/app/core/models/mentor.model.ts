export interface Mentor {
  id: number;
  ime: string;
  prezime: string;
  email: string;
}

export interface MentorCreate {
  ime: string;
  prezime: string;
  email: string;
}
