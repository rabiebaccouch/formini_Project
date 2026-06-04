import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MessageService } from './message.service';

describe('MessageService', () => {
  let service: MessageService;

  beforeEach(() => {
    localStorage.removeItem('formini_messages');
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MessageService],
    });
    service = TestBed.inject(MessageService);
  });

  it('stores local messages in a shared thread', () => {
    service.sendLocal('trainer-1', 'student-1', 'Great progress this week.');

    const thread = service.getThread('student-1', 'trainer-1');

    expect(thread.at(-1)?.text).toBe('Great progress this week.');
    expect(thread.at(-1)?.senderId).toBe('trainer-1');
    expect(service.getLastMessage('trainer-1', 'student-1')).toBe('Great progress this week.');
  });

  it('does not create fake messages just by opening a thread', () => {
    const thread = service.getThread('student-1', 'trainer-1');

    expect(thread).toEqual([]);
    expect(service.getLastMessage('student-1', 'trainer-1')).toBe('No messages yet');
  });

  it('shows a received message as a contact even when the sender is not pre-seeded', () => {
    service.sendLocal('new-student-42', 'trainer-1', 'Can you review my assignment?');

    const contacts = service.getContacts('trainer-1', 'FORMATEUR');

    expect(contacts.some((contact) => contact.id === 'new-student-42')).toBeTrue();
  });

  it('lets the recipient read a message sent from the other side', () => {
    service.sendLocal('trainer-1', 'student-1', 'Please check the new resource.');

    const recipientThread = service.getThread('student-1', 'trainer-1');

    expect(recipientThread.length).toBe(1);
    expect(recipientThread[0].recipientId).toBe('student-1');
    expect(recipientThread[0].text).toBe('Please check the new resource.');
  });
});
