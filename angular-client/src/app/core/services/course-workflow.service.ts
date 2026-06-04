import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

export type ManagedCourseStatus = 'draft' | 'review' | 'published' | 'rejected';

export interface ManagedCourse {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  description: string;
  category: string;
  level: string;
  language: string;
  price: number;
  promoPrice?: number;
  image: string;
  introVideo?: string;
  objectives: string[];
  sections: { id: number | string; title: string; lessons: any[] }[];
  status: ManagedCourseStatus;
  trainerId: string;
  trainerName: string;
  trainerEmail?: string;
  lessons: number;
  students: number;
  revenue: string;
  rating: string;
  completion: number;
  curriculum: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class CourseWorkflowService {
  private readonly auth = inject(AuthService);
  private readonly storageKey = 'formini_trainer_courses';
  private readonly adminCoursesKey = 'admin_courses';
  private readonly _version = signal(0);
  version = this._version.asReadonly();

  listAll(): ManagedCourse[] {
    return this.read();
  }

  listForCurrentTrainer(): ManagedCourse[] {
    const user = this.auth.currentUser();
    if (!user) return [];
    return this.read().filter((course) => course.trainerId === user.id || course.trainerEmail === user.email);
  }

  get(id: string | null | undefined): ManagedCourse | null {
    if (!id) return null;
    return this.read().find((course) => String(course.id) === String(id)) ?? null;
  }

  saveDraft(input: Partial<ManagedCourse>): ManagedCourse {
    return this.upsert(input, 'draft');
  }

  submitForReview(input: Partial<ManagedCourse>): ManagedCourse {
    return this.upsert(input, 'review');
  }

  submitExistingForReview(id: string | number): void {
    this.updateStatus(String(id), 'review');
  }

  approve(id: string | number): void {
    this.updateStatus(String(id), 'published');
  }

  reject(id: string | number): void {
    this.updateStatus(String(id), 'rejected');
  }

  private upsert(input: Partial<ManagedCourse>, status: ManagedCourseStatus): ManagedCourse {
    const user = this.auth.currentUser();
    const now = new Date().toISOString();
    const courses = this.read();
    const idx = input.id ? courses.findIndex((course) => course.id === input.id) : -1;
    const existing = idx >= 0 ? courses[idx] : null;
    const title = (input.title || existing?.title || 'Untitled course').trim();
    const sections = input.sections || existing?.sections || [];
    const course: ManagedCourse = {
      id: existing?.id || input.id || `course-${Date.now()}`,
      title,
      slug: input.slug || existing?.slug || this.slugify(title),
      shortDesc: input.shortDesc || existing?.shortDesc || '',
      description: input.description || existing?.description || '',
      category: input.category || existing?.category || 'Uncategorized',
      level: input.level || existing?.level || 'Beginner',
      language: input.language || existing?.language || 'English',
      price: Number(input.price ?? existing?.price ?? 0),
      promoPrice: input.promoPrice ?? existing?.promoPrice,
      image: input.image || existing?.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
      introVideo: input.introVideo || existing?.introVideo,
      objectives: (input.objectives || existing?.objectives || []).filter(Boolean),
      sections,
      status,
      trainerId: user?.id || existing?.trainerId || 'local-trainer',
      trainerName: user ? `${user.prenom} ${user.nom}`.trim() : existing?.trainerName || 'Trainer',
      trainerEmail: user?.email || existing?.trainerEmail,
      lessons: this.countLessons(sections),
      students: existing?.students || 0,
      revenue: existing?.revenue || '0',
      rating: existing?.rating || '-',
      completion: existing?.completion || 0,
      curriculum: sections.map((section) => section.title).filter(Boolean).join(', ') || existing?.curriculum || 'Curriculum pending',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    if (idx >= 0) courses[idx] = course;
    else courses.unshift(course);
    this.write(courses);
    this.syncAdminCourses();
    return course;
  }

  private updateStatus(id: string, status: ManagedCourseStatus): void {
    const courses = this.read();
    const idx = courses.findIndex((course) => course.id === id);
    if (idx < 0) return;
    courses[idx] = { ...courses[idx], status, updatedAt: new Date().toISOString() };
    this.write(courses);
    this.syncAdminCourses();
  }

  private syncAdminCourses(): void {
    const existing = this.readRaw<any[]>(this.adminCoursesKey, []);
    const managed = this.read().map((course) => this.toAdminCourse(course));
    const preserved = existing.filter((course) => !managed.some((item) => item.id === course.id));
    localStorage.setItem(this.adminCoursesKey, JSON.stringify([...managed, ...preserved]));
    this.bump();
  }

  private toAdminCourse(course: ManagedCourse): any {
    return {
      id: course.id,
      title: course.title,
      image: course.image,
      gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)',
      trainer: course.trainerName,
      category: course.category,
      students: course.students,
      rating: course.rating,
      status: this.toAdminStatus(course.status),
      lessons: course.lessons,
      curriculum: course.curriculum,
      managed: true,
    };
  }

  private toAdminStatus(status: ManagedCourseStatus): string {
    if (status === 'published') return 'Published';
    if (status === 'review') return 'Under Review';
    if (status === 'rejected') return 'Rejected';
    return 'Draft';
  }

  private read(): ManagedCourse[] {
    return this.readRaw<ManagedCourse[]>(this.storageKey, []);
  }

  private write(courses: ManagedCourse[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(courses));
    this.bump();
  }

  private readRaw<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
  }

  private countLessons(sections: { lessons: any[] }[]): number {
    return sections.reduce((total, section) => total + (section.lessons?.length || 0), 0);
  }

  private slugify(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `course-${Date.now()}`;
  }

  private bump(): void {
    this._version.update((value) => value + 1);
  }
}
