import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApprovalService } from './approval.service';

describe('ApprovalService', () => {
  let service: ApprovalService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('admin_approvals');
    localStorage.removeItem('admin_users');
    localStorage.removeItem('formini_users');
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApprovalService],
    });
    service = TestBed.inject(ApprovalService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adds trainer applications to pending approvals', () => {
    service.addTrainerApplication({
      id: 'trainer-123',
      prenom: 'Amina',
      nom: 'Trabelsi',
      email: 'amina@example.com',
      role: 'FORMATEUR',
    }, { specialite: 'Data Science' });

    const [approval] = service.getApprovals();

    expect(approval.name).toBe('Amina Trabelsi');
    expect(approval.type).toBe('Trainer application');
    expect(approval.sub).toBe('Data Science');
  });

  it('marks approved trainers active and removes their approval', () => {
    service.addTrainerApplication({ id: 'trainer-123', prenom: 'Amina', nom: 'Trabelsi', email: 'amina@example.com', role: 'FORMATEUR' });
    const approval = service.getApprovals()[0];

    service.approve(approval);
    http.expectOne((request) => request.url.includes('/auth/admin/trainers/trainer-123/status')).flush({ success: true });

    const users = JSON.parse(localStorage.getItem('formini_users') || '[]');
    expect(service.getApprovals().length).toBe(0);
    expect(users[0].statut).toBe('VALIDE');
  });
});
