import { TestBed } from '@angular/core/testing';
import { CourseWorkflowService } from './course-workflow.service';
import { AuthService } from './auth.service';

describe('CourseWorkflowService', () => {
  let service: CourseWorkflowService;

  beforeEach(() => {
    localStorage.removeItem('formini_trainer_courses');
    localStorage.removeItem('admin_courses');
    TestBed.configureTestingModule({
      providers: [
        CourseWorkflowService,
        {
          provide: AuthService,
          useValue: {
            currentUser: () => ({
              id: 'trainer-1',
              prenom: 'Sami',
              nom: 'Mansouri',
              email: 'sami@example.com',
            }),
          },
        },
      ],
    });
    service = TestBed.inject(CourseWorkflowService);
  });

  it('keeps submitted trainer courses in the admin review queue', () => {
    const course = service.submitForReview({
      title: 'Production Angular',
      slug: 'production-angular',
      category: 'Web Development',
      level: 'Advanced',
      language: 'English',
      sections: [{ id: 1, title: 'Foundations', lessons: [{ title: 'Setup' }] }],
    });

    expect(service.listForCurrentTrainer()[0].status).toBe('review');

    const adminCourses = JSON.parse(localStorage.getItem('admin_courses') || '[]');
    expect(adminCourses.some((item: any) => item.id === course.id && item.status === 'Under Review')).toBeTrue();
  });

  it('syncs admin approval back to the trainer course', () => {
    const course = service.submitForReview({ title: 'NestJS APIs', category: 'Backend' });

    service.approve(course.id);

    expect(service.get(course.id)?.status).toBe('published');
    const adminCourses = JSON.parse(localStorage.getItem('admin_courses') || '[]');
    expect(adminCourses.find((item: any) => item.id === course.id).status).toBe('Published');
  });
});
