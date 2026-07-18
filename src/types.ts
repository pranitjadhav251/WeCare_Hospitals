export interface Doctor {
  id: string;
  name: string;
  title: string;
  department: string;
  schedule: string;
  image: string;
  bio?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon: string; // Material symbol name
  bgContainerColor: string;
  textColor: string;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  image: string;
  bgClass: string;
}

export interface Leader {
  id: string;
  name: string;
  role: string;
  detail: string;
  image: string;
}

export type ViewType = 'home' | 'about' | 'depts' | 'doctors' | 'book' | 'admin';
