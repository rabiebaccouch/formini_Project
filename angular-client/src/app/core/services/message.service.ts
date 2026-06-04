import { Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { ApiService } from './api.service';
import { Conversation, Message, ApiResponse } from '../models/index';
import { environment } from '../../../environments/environment';

export interface LocalContact {
  id: string;
  name: string;
  email?: string;
  initials: string;
  gradient: string;
  online: boolean;
  role: string;
  backend?: boolean;
  group?: boolean;
  members?: any[];
  pinned?: boolean;
  archived?: boolean;
  type?: 'DIRECT' | 'GROUP';
  conversationId?: string;
}

export interface MessageAttachment {
  type: 'image' | 'audio' | 'file';
  name: string;
  url: string;
  mimeType: string;
  size: number;
}

export interface LocalChatMessage {
  id: number | string;
  senderId: string;
  recipientId: string;
  text: string;
  time: string;
  createdAt: string;
  attachment?: MessageAttachment;
  senderName?: string;
  senderInitials?: string;
  recipientName?: string;
  reactions?: Record<string, string>;
  lu?: boolean;
  readBy?: Record<string, string>;
  conversationId?: string;
  replyToMessageId?: string;
  forwardedFromMessageId?: string;
  forwarded?: boolean;
  editedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class MessageService extends ApiService {
  private readonly storageKey = 'formini_messages';
  private readonly contactsKey = 'formini_message_contacts';
  private readonly groupsKey = 'formini_message_groups';
  private _version = signal(0);
  version = this._version.asReadonly();

  constructor() {
    super();
    window.addEventListener('storage', (event) => {
      if (event.key === this.storageKey || event.key === 'formini_users' || event.key === 'admin_users') {
        this._version.update((value) => value + 1);
      }
    });
  }

  getConversations(): Observable<ApiResponse<Conversation[]>> { return this.get<Conversation[]>('/messages/conversations'); }
  createBackendConversation(name: string, members: LocalContact[]): Observable<LocalContact> {
    return this.post<any>('/messages/conversations', { type: 'GROUP', titre: name, memberIds: members.map((member) => member.id) }).pipe(
      map((response) => this.normalizeConversation(response.data)),
    );
  }
  getBackendConversations(): Observable<LocalContact[]> {
    return this.get<any[]>('/messages/conversations').pipe(
      map((response) => response.data.filter((item) => item.conversationId || item.group).map((item) => this.normalizeConversation(item))),
    );
  }
  getBackendContacts(): Observable<LocalContact[]> {
    return this.get<any[]>('/messages/contacts').pipe(
      map((response) => response.data.map((contact) => this.normalizeContact(contact))),
    );
  }
  getMessages(userId: string): Observable<ApiResponse<Message[]>> { return this.get<Message[]>(`/messages/${userId}`); }
  getConversationMessages(conversationId: string): Observable<ApiResponse<Message[]>> { return this.get<Message[]>(`/messages/conversations/${conversationId}`); }
  send(destinataireId: string, contenu: string, coursId?: string, attachment?: MessageAttachment, meta?: { replyToMessageId?: string; forwardedFromMessageId?: string }): Observable<ApiResponse<Message>> {
    return this.post<Message>('/messages', { destinataireId, contenu, coursId, attachment, ...meta });
  }
  sendConversation(conversationId: string, contenu: string, coursId?: string, attachment?: MessageAttachment, meta?: { replyToMessageId?: string; forwardedFromMessageId?: string }): Observable<ApiResponse<Message>> {
    return this.post<Message>('/messages', { conversationId, contenu, coursId, attachment, ...meta });
  }
  updateBackendConversationState(conversationId: string, state: { pinned?: boolean; archived?: boolean }): Observable<LocalContact> {
    return this.patch<any>(`/messages/conversations/${conversationId}/state`, state).pipe(
      map((response) => {
        const conversation = this.normalizeConversation(response.data);
        this.upsertContact(conversation);
        return conversation;
      }),
    );
  }
  leaveBackendConversation(conversationId: string): Observable<void> {
    return this.patch<any>(`/messages/conversations/${conversationId}/leave`, {}).pipe(
      map(() => {
        this.archiveContact(conversationId, true);
        return void 0;
      }),
    );
  }
  react(messageId: string | number, reaction: string | null): Observable<ApiResponse<Message>> {
    return this.patch<Message>(`/messages/${messageId}/reaction`, { reaction });
  }
  edit(messageId: string | number, contenu: string): Observable<ApiResponse<Message>> {
    return this.patch<Message>(`/messages/${messageId}`, { contenu });
  }
  forward(messageId: string | number, target: { destinataireId?: string; conversationId?: string; contenu?: string }): Observable<ApiResponse<Message>> {
    return this.post<Message>(`/messages/${messageId}/forward`, target);
  }

  sendMessage(senderId: string, recipientId: string, text: string, coursId?: string, attachment?: MessageAttachment, sender?: Partial<LocalContact>, recipient?: Partial<LocalContact>, meta?: { replyToMessageId?: string; forwardedFromMessageId?: string }): Observable<LocalChatMessage> {
    if (sender) this.upsertContact({ ...sender, id: senderId });
    if (recipient) this.upsertContact({ ...recipient, id: recipientId });
    if (recipient?.group && recipient.conversationId && this.canUseBackend()) {
      return this.sendConversation(recipient.conversationId, text, coursId, attachment, meta).pipe(
        map((response) => this.storeServerMessage(senderId, response.data as any, sender, recipient)),
        catchError(() => of(this.sendLocal(senderId, recipientId, text, attachment, sender, recipient))),
      );
    }
    if (this.shouldUseLocalOnly(senderId, recipientId)) return of(this.sendLocal(senderId, recipientId, text, attachment, sender, recipient));
    return this.send(recipientId, text, coursId, attachment, meta).pipe(
      map((response) => this.storeServerMessage(senderId, response.data as any, sender, recipient)),
      catchError(() => of(this.sendLocal(senderId, recipientId, text, attachment, sender, recipient))),
    );
  }

  syncBackendContacts(): Observable<LocalContact[]> {
    if (!this.canUseBackend()) return of([]);
    return this.getBackendContacts().pipe(
      map((contacts) => {
        this.getBackendConversations().pipe(catchError(() => of([]))).subscribe((conversations) => conversations.forEach((conversation) => this.upsertContact(conversation)));
        contacts.forEach((contact) => this.upsertContact(contact));
        return contacts;
      }),
      catchError(() => of([])),
    );
  }

  syncThreadFromBackend(currentUserId: string, contactId: string): Observable<LocalChatMessage[]> {
    const contact = this.contactById(contactId);
    if (contact?.group && contact.conversationId && this.canUseBackend()) {
      return this.getConversationMessages(contact.conversationId).pipe(
        map((response) => {
          const messages = response.data.map((message: any) => this.serverToLocal(currentUserId, message));
          this.replaceThread(currentUserId, contactId, messages);
          return this.getThread(currentUserId, contactId);
        }),
        catchError(() => of(this.getThread(currentUserId, contactId))),
      );
    }
    if (!this.canUseBackend() || this.isLocalOnlyId(contactId)) return of(this.getThread(currentUserId, contactId));
    return this.getMessages(contactId).pipe(
      map((response) => {
        const messages = response.data.map((message: any) => this.serverToLocal(currentUserId, message));
        this.replaceThread(currentUserId, contactId, messages);
        return this.getThread(currentUserId, contactId);
      }),
      catchError(() => of(this.getThread(currentUserId, contactId))),
    );
  }

  deleteMessage(currentUserId: string, contactId: string, messageId: string | number): Observable<void> {
    this.deleteLocal(currentUserId, contactId, messageId);
    const id = String(messageId);
    if (!this.canUseBackend() || !id.includes('-')) return of(void 0);
    return this.delete<any>(`/messages/${id}`).pipe(
      map(() => void 0),
      catchError(() => of(void 0)),
    );
  }

  reactToMessage(currentUserId: string, contactId: string, messageId: string | number, reaction: string | null): Observable<void> {
    this.updateLocalReaction(currentUserId, contactId, messageId, currentUserId, reaction);
    const id = String(messageId);
    if (!this.canUseBackend() || !id.includes('-')) return of(void 0);
    return this.react(id, reaction).pipe(
      map((response) => {
        const message = this.serverToLocal(currentUserId, response.data as any);
        const otherId = message.conversationId || (message.senderId === currentUserId ? message.recipientId : message.senderId);
        this.mergeThread(currentUserId, otherId, [message]);
        return void 0;
      }),
      catchError(() => of(void 0)),
    );
  }

  editMessage(currentUserId: string, contactId: string, messageId: string | number, text: string): Observable<void> {
    this.updateLocalMessage(currentUserId, contactId, messageId, { text, editedAt: new Date().toISOString() });
    const id = String(messageId);
    if (!this.canUseBackend() || !id.includes('-')) return of(void 0);
    return this.edit(id, text).pipe(
      map((response) => {
        const message = this.serverToLocal(currentUserId, response.data as any);
        const otherId = message.conversationId || (message.senderId === currentUserId ? message.recipientId : message.senderId);
        this.mergeThread(currentUserId, otherId, [message]);
        return void 0;
      }),
      catchError(() => of(void 0)),
    );
  }

  forwardMessage(currentUserId: string, contactId: string, messageId: string | number, target: LocalContact): Observable<void> {
    const targetDto = target.group && target.conversationId ? { conversationId: target.conversationId } : { destinataireId: target.id };
    if (!this.canUseBackend() || !String(messageId).includes('-') || this.isLocalOnlyId(target.id)) {
      const message = this.getThread(currentUserId, contactId).find((item) => String(item.id) === String(messageId));
      if (message) this.sendLocal(currentUserId, target.id, message.text, message.attachment, this.contactById(currentUserId), target);
      return of(void 0);
    }
    return this.forward(String(messageId), targetDto).pipe(
      map((response) => {
        this.storeServerMessage(currentUserId, response.data as any, this.contactById(currentUserId), target);
        return void 0;
      }),
      catchError(() => of(void 0)),
    );
  }

  getContacts(currentUserId: string, currentRole: string): LocalContact[] {
    const backendContacts = Object.values(this.readContactMap()).filter((contact: any) => contact.backend);
    const contacts: LocalContact[] = currentRole === 'FORMATEUR'
      ? [...this.groupContacts(), ...backendContacts, ...this.demoStudents(), ...this.directoryContacts('CANDIDAT')]
      : currentRole === 'ADMIN'
        ? [...this.groupContacts(), ...backendContacts, ...this.directoryContacts('ALL')]
        : [...this.groupContacts(), ...backendContacts, ...this.demoTrainers(), ...this.directoryContacts('FORMATEUR')];
    return this.dedupeContacts([
      ...contacts,
      ...this.contactsFromThreads(currentUserId),
      { id: 'support', name: 'Formini Support', initials: 'FS', gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)', online: true, role: 'Support Team' },
    ])
      .filter((contact) => contact.id !== currentUserId)
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || a.name.localeCompare(b.name));
  }

  userIdForEmail(email: string, fallbackId: string): string {
    const user = this.directoryUsers().find((item) => item.email?.toLowerCase() === email.toLowerCase());
    return user ? this.contactIdForUser(user) : fallbackId;
  }

  contactIdForUser(user: any): string {
    return String(user.id || user.email || user.name);
  }

  upsertContact(contact: Partial<LocalContact> & { id: string }): void {
    const contacts = this.readContactMap();
    const name = contact.name?.trim() || this.nameFromId(contact.id);
    contacts[contact.id] = {
      id: contact.id,
      conversationId: contact.conversationId,
      email: contact.email,
      name,
      initials: contact.initials || this.initials({ name, email: contact.email }),
      gradient: contact.gradient || 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: contact.online ?? true,
      role: contact.role || 'Contact',
      backend: contact.backend,
      group: contact.group,
      members: contact.members,
      pinned: contact.pinned,
      archived: contact.archived,
      type: contact.type,
    };
    localStorage.setItem(this.contactsKey, JSON.stringify(contacts));
    this._version.update((v) => v + 1);
  }

  createGroup(name: string, members: LocalContact[], currentUserId: string): LocalContact {
    const group: LocalContact = {
      id: `group-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      initials: this.initials({ name }),
      gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: true,
      role: `${members.length + 1} members`,
      group: true,
      members: [currentUserId, ...members.map((member) => member.id)],
      pinned: false,
      archived: false,
    };
    const groups = this.readGroups();
    groups[group.id] = group;
    localStorage.setItem(this.groupsKey, JSON.stringify(groups));
    this.upsertContact(group);
    return group;
  }

  createGroupPersisted(name: string, members: LocalContact[], currentUserId: string): Observable<LocalContact> {
    if (!this.canUseBackend()) return of(this.createGroup(name, members, currentUserId));
    return this.createBackendConversation(name, members).pipe(
      map((group) => {
        this.upsertContact(group);
        return group;
      }),
      catchError(() => of(this.createGroup(name, members, currentUserId))),
    );
  }

  togglePin(contactId: string): void {
    this.updateContactFlags(contactId, (contact) => ({ ...contact, pinned: !contact.pinned }));
  }

  archiveContact(contactId: string, archived = true): void {
    this.updateContactFlags(contactId, (contact) => ({ ...contact, archived }));
  }

  leaveGroup(groupId: string, currentUserId: string): void {
    const groups = this.readGroups();
    const group = groups[groupId];
    if (!group) {
      this.archiveContact(groupId, true);
      return;
    }
    group.members = (group.members || []).filter((id) => id !== currentUserId);
    if (!group.members.length) delete groups[groupId];
    else groups[groupId] = { ...group, role: `${group.members.length} members` };
    localStorage.setItem(this.groupsKey, JSON.stringify(groups));
    const contacts = this.readContactMap();
    if (groups[groupId]) contacts[groupId] = groups[groupId];
    else delete contacts[groupId];
    localStorage.setItem(this.contactsKey, JSON.stringify(contacts));
    this._version.update((v) => v + 1);
  }

  getThread(userA: string, userB: string): LocalChatMessage[] {
    const store = this.readStore();
    const key = this.threadKey(userA, userB);
    return [...(store[key] || [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  sendLocal(senderId: string, recipientId: string, text: string, attachment?: MessageAttachment, sender?: Partial<LocalContact>, recipient?: Partial<LocalContact>): LocalChatMessage {
    const store = this.readStore();
    const key = this.threadKey(senderId, recipientId);
    const senderName = sender?.name || this.contactById(senderId)?.name || this.nameFromId(senderId);
    const recipientName = recipient?.name || this.contactById(recipientId)?.name || this.nameFromId(recipientId);
    const message: LocalChatMessage = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      senderId,
      recipientId,
      conversationId: recipient?.conversationId,
      text,
      time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      createdAt: new Date().toISOString(),
      attachment,
      senderName,
      senderInitials: sender?.initials || this.initials({ name: senderName }),
      recipientName,
      reactions: {},
      readBy: { [senderId]: new Date().toISOString() },
    };
    store[key] = [...(store[key] || []), message];
    this.writeStore(store);
    this._version.update((v) => v + 1);
    return message;
  }

  private storeServerMessage(currentUserId: string, message: any, sender?: Partial<LocalContact>, recipient?: Partial<LocalContact>): LocalChatMessage {
    const local = this.serverToLocal(currentUserId, message, sender, recipient);
    const otherId = local.conversationId || recipient?.id || (local.senderId === currentUserId ? local.recipientId : local.senderId);
    this.mergeThread(currentUserId, otherId, [local]);
    return local;
  }

  private serverToLocal(currentUserId: string, message: any, sender?: Partial<LocalContact>, recipient?: Partial<LocalContact>): LocalChatMessage {
    const senderId = message.senderId || message.expediteurId;
    const recipientId = message.recipientId || message.destinataireId;
    const senderName = sender?.id === senderId ? sender?.name : this.contactById(senderId)?.name;
    const recipientName = recipient?.id === recipientId ? recipient?.name : this.contactById(recipientId)?.name;
    return {
      id: message.id,
      senderId,
      recipientId,
      text: message.text || message.contenu || '',
      attachment: this.normalizeAttachment(message.attachment),
      time: new Date(message.createdAt || Date.now()).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      createdAt: message.createdAt || new Date().toISOString(),
      senderName,
      senderInitials: this.initials({ name: senderName || this.nameFromId(senderId) }),
      recipientName,
      reactions: message.reactions || {},
      lu: message.lu,
      readBy: message.readBy || {},
      conversationId: message.conversationId,
      replyToMessageId: message.replyToMessageId,
      forwardedFromMessageId: message.forwardedFromMessageId,
      forwarded: !!message.forwarded,
      editedAt: message.editedAt,
    };
  }

  private mergeThread(currentUserId: string, contactId: string, messages: LocalChatMessage[]): void {
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    const map = new Map<string, LocalChatMessage>();
    [...(store[key] || []), ...messages].forEach((message) => map.set(String(message.id), message));
    store[key] = [...map.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    this.writeStore(store);
    this._version.update((v) => v + 1);
  }

  private replaceThread(currentUserId: string, contactId: string, messages: LocalChatMessage[]): void {
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    store[key] = [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    this.writeStore(store);
    this._version.update((v) => v + 1);
  }

  private deleteLocal(currentUserId: string, contactId: string, messageId: string | number): void {
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    store[key] = (store[key] || []).filter((message) => String(message.id) !== String(messageId));
    this.writeStore(store);
    this._version.update((v) => v + 1);
  }

  private updateLocalReaction(currentUserId: string, contactId: string, messageId: string | number, userId: string, reaction: string | null): void {
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    store[key] = (store[key] || []).map((message) => {
      if (String(message.id) !== String(messageId)) return message;
      const reactions = { ...(message.reactions || {}) };
      if (reaction) reactions[userId] = reaction;
      else delete reactions[userId];
      return { ...message, reactions };
    });
    this.writeStore(store);
    this._version.update((v) => v + 1);
  }

  private updateLocalMessage(currentUserId: string, contactId: string, messageId: string | number, patch: Partial<LocalChatMessage>): void {
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    store[key] = (store[key] || []).map((message) => String(message.id) === String(messageId) ? { ...message, ...patch } : message);
    this.writeStore(store);
    this._version.update((v) => v + 1);
  }

  getLastMessage(userA: string, userB: string): string {
    const messages = this.getThread(userA, userB);
    if (!messages.length) return 'No messages yet';
    const last = messages[messages.length - 1];
    if (last.text) return last.text;
    if (last.attachment?.type === 'image') return `Image: ${last.attachment.name}`;
    if (last.attachment?.type === 'audio') return `Voice: ${last.attachment.name}`;
    if (last.attachment) return `File: ${last.attachment.name}`;
    return 'Attachment';
  }

  getLastTime(userA: string, userB: string): string {
    const messages = this.getThread(userA, userB);
    return messages.length ? messages[messages.length - 1].time : '';
  }

  getUnreadTotal(currentUserId: string): number {
    this.version();
    const read = new Set(this.readIds(currentUserId));
    return Object.values(this.readStore()).flat()
      .filter((message) => message.recipientId === currentUserId && message.senderId !== currentUserId && !read.has(String(message.id)))
      .length;
  }

  markThreadRead(currentUserId: string, contactId: string): void {
    const read = new Set(this.readIds(currentUserId));
    const store = this.readStore();
    const key = this.threadKey(currentUserId, contactId);
    store[key] = (store[key] || []).map((message) => {
      if (message.recipientId === currentUserId || contactId.startsWith('group-')) {
        read.add(String(message.id));
        return { ...message, readBy: { ...(message.readBy || {}), [currentUserId]: new Date().toISOString() } };
      }
      return message;
    });
    this.writeStore(store);
    localStorage.setItem(this.readKey(currentUserId), JSON.stringify([...read]));
    this._version.update((v) => v + 1);
  }

  reactionUsers(message: LocalChatMessage): Array<{ id: string; name: string; reaction: string }> {
    return Object.entries(message.reactions || {}).map(([id, reaction]) => ({
      id,
      reaction,
      name: this.contactById(id)?.name || this.nameFromThread(id) || this.nameFromId(id),
    }));
  }

  private threadKey(userA: string, userB: string): string {
    return [userA, userB].sort().join('__');
  }

  private demoStudents(): LocalContact[] {
    return [
      { id: 'demo-c-001', email: 'ahmed@formini.com', name: 'Ahmed Benali', initials: 'AB', gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)', online: true, role: 'Student' },
      { id: 'student-1', email: 'amine@ex.com', name: 'Amine Ouali', initials: 'AO', gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)', online: true, role: 'Student' },
      { id: 'student-2', email: 'youssef@ex.com', name: 'Youssef Belhaj', initials: 'YB', gradient: 'linear-gradient(135deg,#c2410c,#f97316)', online: true, role: 'Student' },
      { id: 'student-3', email: 'nadia@ex.com', name: 'Nadia Benali', initials: 'NB', gradient: 'linear-gradient(135deg,#15803d,#4ade80)', online: false, role: 'Student' },
    ];
  }

  private demoTrainers(): LocalContact[] {
    return [
      { id: 'demo-f-001', email: 'sami@formini.com', name: 'Sami Mansouri', initials: 'SM', gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)', online: true, role: 'Trainer - ML & AI' },
      { id: 'trainer-marie', email: 'marie@formini.com', name: 'Marie Laurent', initials: 'ML', gradient: 'linear-gradient(135deg,#15803d,#4ade80)', online: false, role: 'Trainer - Design' },
    ];
  }

  private directoryContacts(role: 'CANDIDAT' | 'FORMATEUR' | 'ALL'): LocalContact[] {
    return this.directoryUsers()
      .filter((user) => role === 'ALL' || user.role === role || (role === 'FORMATEUR' && user.role === 'Trainer') || (role === 'CANDIDAT' && user.role === 'Candidate'))
      .map((user) => ({
        id: this.contactIdForUser(user),
        email: user.email,
        name: user.name || `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email,
        initials: user.initials || this.initials(user),
        gradient: user.gradient || 'linear-gradient(135deg,#7c3aed,#00e5ff)',
        online: true,
        role: user.role === 'FORMATEUR' || user.role === 'Trainer' ? `Trainer${user.specialite ? ' - ' + user.specialite : ''}` : user.role === 'ADMIN' ? 'Admin' : 'Student',
      }));
  }

  private directoryUsers(): any[] {
    return [...this.readArray('formini_users'), ...this.readArray('admin_users')]
      .filter((user) => user?.id || user?.email);
  }

  private dedupeContacts(contacts: LocalContact[]): LocalContact[] {
    const map = new Map<string, LocalContact>();
    const seen = new Set<string>();
    contacts.forEach((contact) => {
      const key = (contact.email || contact.name || contact.id).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      map.set(contact.id, contact);
    });
    return [...map.values()];
  }

  private contactsFromThreads(currentUserId: string): LocalContact[] {
    const store = this.readStore();
    const ids = new Set<string>();
    Object.values(store).flat().forEach((message) => {
      if (message.senderId === currentUserId) ids.add(message.recipientId);
      if (message.recipientId === currentUserId) ids.add(message.senderId);
    });
    const known = [...this.demoStudents(), ...this.demoTrainers(), ...this.directoryContacts('ALL'), ...Object.values(this.readContactMap())];
    return [...ids].map((id) => known.find((contact) => contact.id === id) || {
      id,
      name: this.nameFromThread(id) || this.nameFromId(id),
      initials: this.initials({ name: this.nameFromThread(id) || this.nameFromId(id) }),
      gradient: 'linear-gradient(135deg,#64748b,#334155)',
      online: false,
      role: 'Contact',
    });
  }

  private contactById(id: string): LocalContact | undefined {
    return [...this.demoStudents(), ...this.demoTrainers(), ...this.directoryContacts('ALL'), ...Object.values(this.readContactMap())]
      .find((contact) => contact.id === id);
  }

  private nameFromThread(id: string): string {
    const messages = Object.values(this.readStore()).flat();
    const hit = [...messages].reverse().find((message) => message.senderId === id || message.recipientId === id);
    if (!hit) return '';
    return hit.senderId === id ? (hit.senderName || '') : (hit.recipientName || '');
  }

  private nameFromId(id: string): string {
    return id.includes('@') ? id : id.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  private initials(user: any): string {
    const first = user.prenom || user.name?.split(' ')[0] || user.email?.[0] || 'U';
    const last = user.nom || user.name?.split(' ')[1] || '';
    return `${first[0] || 'U'}${last[0] || ''}`.toUpperCase();
  }

  private readArray(key: string): any[] {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  }

  private readStore(): Record<string, LocalChatMessage[]> {
    try { return JSON.parse(localStorage.getItem(this.storageKey) || '{}'); } catch { return {}; }
  }

  private readContactMap(): Record<string, LocalContact> {
    try { return JSON.parse(localStorage.getItem(this.contactsKey) || '{}'); } catch { return {}; }
  }

  private readGroups(): Record<string, LocalContact> {
    try { return JSON.parse(localStorage.getItem(this.groupsKey) || '{}'); } catch { return {}; }
  }

  private groupContacts(): LocalContact[] {
    return Object.values(this.readGroups());
  }

  private updateContactFlags(contactId: string, updater: (contact: LocalContact) => LocalContact): void {
    const contacts = this.readContactMap();
    const groups = this.readGroups();
    const current = contacts[contactId] || groups[contactId];
    if (!current) return;
    const next = updater(current);
    contacts[contactId] = next;
    if (groups[contactId]) groups[contactId] = next;
    localStorage.setItem(this.contactsKey, JSON.stringify(contacts));
    localStorage.setItem(this.groupsKey, JSON.stringify(groups));
    this._version.update((v) => v + 1);
  }

  private writeStore(store: Record<string, LocalChatMessage[]>): void {
    localStorage.setItem(this.storageKey, JSON.stringify(store));
  }

  private readKey(userId: string): string {
    return `formini_messages_read_${userId}`;
  }

  private readIds(userId: string): string[] {
    try { return JSON.parse(localStorage.getItem(this.readKey(userId)) || '[]'); } catch { return []; }
  }

  private normalizeAttachment(attachment?: MessageAttachment): MessageAttachment | undefined {
    if (!attachment) return undefined;
    return { ...attachment, url: this.absoluteMediaUrl(attachment.url) };
  }

  private absoluteMediaUrl(url: string): string {
    if (!url || url.startsWith('data:') || /^https?:\/\//i.test(url)) return url;
    const origin = environment.apiUrl.replace(/\/api\/v\d+\/?$/, '');
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  private shouldUseLocalOnly(senderId: string, recipientId: string): boolean {
    if (this.canUseBackend() && !this.isLocalOnlyId(recipientId) && !this.isLocalOnlyId(senderId)) return false;
    return true;
  }

  private canUseBackend(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token');
  }

  private isLocalOnlyId(id: string): boolean {
    return id === 'admin' || id === 'support' || id.startsWith('group-') || id.startsWith('demo-') || id.startsWith('student-') || id.startsWith('trainer-') || id.includes('@');
  }

  private normalizeContact(contact: any): LocalContact {
    const name = contact.name || `${contact.prenom || ''} ${contact.nom || ''}`.trim() || contact.email || contact.id;
    return {
      id: String(contact.id),
      email: contact.email,
      name,
      initials: contact.initials || this.initials({ name, email: contact.email }),
      gradient: contact.gradient || 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: contact.online ?? true,
      role: contact.role || 'Contact',
      ...(contact.backend ? { backend: true } : {}),
    } as LocalContact;
  }

  private normalizeConversation(conversation: any): LocalContact {
    const name = conversation.name || conversation.titre || 'Group';
    return {
      id: String(conversation.conversationId || conversation.id),
      conversationId: String(conversation.conversationId || conversation.id),
      name,
      initials: conversation.initials || this.initials({ name }),
      gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: true,
      role: conversation.role || `${conversation.members?.length || 0} members`,
      group: conversation.group || conversation.type === 'GROUP',
      type: conversation.type || (conversation.group ? 'GROUP' : 'DIRECT'),
      backend: true,
      pinned: conversation.pinned,
      archived: conversation.archived,
      members: (conversation.members || []).map((member: any) => typeof member === 'string' ? member : {
        id: member.id,
        name: member.name,
        email: member.email,
        initials: member.initials || this.initials(member),
        gradient: member.gradient || 'linear-gradient(135deg,#7c3aed,#00e5ff)',
        online: true,
        role: member.role || 'Member',
      }),
    };
  }
}
