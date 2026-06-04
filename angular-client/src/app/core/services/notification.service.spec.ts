import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    localStorage.removeItem('formini_broadcasts');
    localStorage.removeItem('formini_notifications_read');
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [NotificationService],
    });
    service = TestBed.inject(NotificationService);
  });

  it('adds admin broadcasts to the matching role notifications', () => {
    service.createBroadcast('trainers', 'Trainer meeting at 10:00.');

    const trainerNotifications = service.localNotifications('FORMATEUR');
    const candidateNotifications = service.localNotifications('CANDIDAT');

    expect(trainerNotifications.some((item) => item.message === 'Trainer meeting at 10:00.')).toBeTrue();
    expect(candidateNotifications.some((item) => item.message === 'Trainer meeting at 10:00.')).toBeFalse();
  });
});
