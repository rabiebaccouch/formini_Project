import { Component, OnDestroy, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { LocalChatMessage, LocalContact, MessageAttachment, MessageService } from '../../../core/services/message.service';
import { UploadService } from '../../../core/services/upload.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface ChatViewMessage extends LocalChatMessage { mine: boolean; }

@Component({ selector:'app-messages', standalone:true, imports:[CommonModule,FormsModule,IconComponent], template:`
<div class="flex h-[calc(100vh-70px)]" style="background:var(--bg-void)">
  <div class="message-sidebar flex-shrink-0 border-r flex flex-col" [style.width.px]="sidebarWidth()" style="border-color:var(--border-subtle)">
    <div class="p-4 border-b" style="border-color:var(--border-subtle)">
      <div class="flex items-center justify-between gap-2 mb-3">
        <h2 class="font-display font-bold text-lg">Messages</h2>
        <button type="button" (click)="openGroupComposer()" class="message-tool-btn" title="New group" aria-label="New group"><app-icon name="plus" [size]="15"></app-icon></button>
      </div>
      <input [(ngModel)]="searchQuery" type="text" placeholder="Search conversations..." class="form-input py-2 text-sm"/>
      <button type="button" (click)="showArchived.set(!showArchived())" class="message-archive-toggle">
        {{showArchived() ? 'Show active chats' : 'Show archived chats'}}
      </button>
    </div>
    <div class="flex-1 overflow-y-auto">
      @for(c of filteredContacts(); track c.id){
        <div (click)="selectContact(c)" class="flex items-center gap-3 p-4 cursor-pointer transition-colors border-b"
          style="border-color:var(--border-subtle)"
          [style.background]="activeContact()?.id===c.id?'rgba(124,58,237,0.08)':''">
          <div class="relative flex-shrink-0">
            <div class="avatar avatar-sm text-xs font-bold" [style.background]="c.gradient" style="color:#fff">{{c.initials}}</div>
            @if(c.online){<div class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2" style="background:var(--accent-emerald);border-color:var(--bg-void)"></div>}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-0.5">
              <span class="message-contact-name font-semibold text-sm flex items-center gap-1" style="color:var(--text-primary)">@if(c.pinned){<app-icon name="bookmark" [size]="12"></app-icon>}{{c.name}}</span>
              <span class="text-xs flex-shrink-0" style="color:var(--text-muted)">{{getLastTime(c.id)}}</span>
            </div>
            <div class="text-xs truncate" style="color:var(--text-muted)">{{getLastMsg(c.id)}}</div>
          </div>
          <div class="message-contact-actions">
            <button type="button" (click)="togglePin(c, $event)" [title]="c.pinned ? 'Unpin' : 'Pin'"><app-icon name="bookmark" [size]="13"></app-icon></button>
            <button type="button" (click)="toggleArchive(c, $event)" [title]="c.archived ? 'Unarchive' : 'Archive'"><app-icon name="inbox" [size]="13"></app-icon></button>
          </div>
          @if(getUnread(c.id)>0){<div class="w-5 h-5 rounded-full text-white text-[0.6rem] flex items-center justify-center font-bold flex-shrink-0" style="background:var(--accent-rose)">{{getUnread(c.id)}}</div>}
        </div>
      }
    </div>
    <button type="button" class="message-sidebar-resizer" (mousedown)="startSidebarResize($event)" title="Resize conversations sidebar" aria-label="Resize conversations sidebar"></button>
  </div>

  <div class="flex-1 flex flex-col min-w-0">
    @if(activeContact()){
      <div class="p-4 border-b flex items-center gap-3 flex-wrap" style="border-color:var(--border-subtle)">
        <div class="avatar avatar-sm text-xs font-bold" [style.background]="activeContact()!.gradient" style="color:#fff">{{activeContact()!.initials}}</div>
        <div>
          <div class="font-semibold text-sm" style="color:var(--text-primary)">{{activeContact()!.name}}</div>
          <div class="text-xs" [style.color]="activeContact()!.online?'var(--accent-emerald)':'var(--text-muted)'">
            {{activeContact()!.online ? 'Online' : 'Offline'}} - {{activeContact()!.role}}
          </div>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <button type="button" (click)="togglePin(activeContact()!, $event)" class="message-tool-btn" [title]="activeContact()!.pinned ? 'Unpin' : 'Pin'"><app-icon name="bookmark" [size]="15"></app-icon></button>
          <button type="button" (click)="toggleArchive(activeContact()!, $event)" class="message-tool-btn" [title]="activeContact()!.archived ? 'Unarchive' : 'Archive'"><app-icon name="inbox" [size]="15"></app-icon></button>
          @if(activeContact()!.group){<button type="button" (click)="leaveGroup()" class="message-tool-btn danger" title="Leave group"><app-icon name="log-out" [size]="15"></app-icon></button>}
        </div>
        @if(activeContact()!.group){
          <div class="message-group-members">
            @for(member of groupMembers(activeContact()!); track member.id){
              <span class="message-group-member" [title]="member.name">
                <span class="message-group-member-avatar" [style.background]="member.gradient">{{member.initials}}</span>
                <span>{{member.name}}</span>
              </span>
            }
          </div>
        }
      </div>
      <div class="flex-1 overflow-y-auto p-5 space-y-4">
        @for(m of activeMessages(); track m.id){
          <div class="message-row" [class.mine]="m.mine">
            @if(!m.mine){
              <div class="avatar avatar-sm text-xs font-bold mr-3 flex-shrink-0 self-end" [style.background]="activeContact()!.gradient" style="color:#fff">{{activeContact()!.initials}}</div>
            }
            <div class="message-bubble max-w-[65%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
              [style]="m.mine ? 'background:var(--accent-violet);color:#fff;border-bottom-right-radius:4px' : 'background:var(--bg-elevated);color:var(--text-secondary);border-bottom-left-radius:4px;border:1px solid var(--border-subtle)'">
              <div class="message-hover-actions" [class.mine]="m.mine">
                <button type="button" (click)="replyToMessage(m)" title="Reply"><app-icon name="arrow-left" [size]="13"></app-icon></button>
                <button type="button" (click)="forwardMessage(m)" title="Forward"><app-icon name="arrow-right" [size]="13"></app-icon></button>
                @if(m.mine){<button type="button" (click)="editMessage(m)" title="Edit message"><app-icon name="edit" [size]="13"></app-icon></button>}
                @if(m.mine){<button type="button" (click)="deleteMessage(m)" title="Delete message"><app-icon name="trash" [size]="13"></app-icon></button>}
              </div>
              @if(m.replyToMessageId){<div class="message-context-line">Replying to message {{shortId(m.replyToMessageId)}}</div>}
              @if(m.forwarded){<div class="message-context-line">Forwarded</div>}
              @if(m.text){<div class="mb-2">{{m.text}}</div>}
              @if(m.attachment){
                <div class="message-attachment" [class.mine]="m.mine">
                  @if(m.attachment.type==='image'){
                    <a [href]="m.attachment.url" target="_blank" class="message-image-card no-underline">
                      <img [src]="m.attachment.url" [alt]="m.attachment.name" class="message-image"/>
                      <span class="message-image-caption">{{m.attachment.name}}</span>
                    </a>
                  } @else if(m.attachment.type==='audio'){
                    <div class="message-audio-card">
                      <div class="message-audio-body">
                        <audio controls preload="metadata" class="message-audio">
                          <source [src]="m.attachment.url" [type]="m.attachment.mimeType || 'audio/webm'"/>
                        </audio>
                        <div class="message-file-name">{{m.attachment.name}}</div>
                      </div>
                    </div>
                  } @else {
                    <a [href]="m.attachment.url" target="_blank" class="message-file-link no-underline" [download]="m.attachment.name">
                      <span class="message-file-icon"><app-icon name="file" [size]="18"></app-icon></span>
                      <span class="message-file-meta">
                        <strong>{{m.attachment.name}}</strong>
                        <small>{{formatFileSize(m.attachment.size)}} &middot; {{fileKind(m.attachment)}}</small>
                      </span>
                    </a>
                  }
                </div>
              }
              <div class="message-meta-row" [class.mine]="m.mine">
                <span class="message-time">{{m.time}}</span>
                @if(m.editedAt){<span class="message-seen-state">Edited</span>}
                @if(m.mine){<span class="message-seen-state">{{seenState(m)}}</span>}
              </div>
              <div class="message-reaction-row" [class.mine]="m.mine">
                @if(reactionSummary(m)){
                  <button type="button" class="message-reaction-summary" (click)="toggleReaction(m, myReaction(m))" [title]="reactionTitle(m)">
                    {{reactionSummary(m)}}
                  </button>
                }
                <div class="message-reaction-picker">
                  @for(reaction of reactionOptions; track reaction){
                    <button type="button" [class.active]="myReaction(m)===reaction" (click)="toggleReaction(m, reaction)" [title]="'React ' + reaction">{{reaction}}</button>
                  }
                </div>
              </div>
            </div>
          </div>
        }
        @if(typing()){
          <div class="flex">
            <div class="avatar avatar-sm text-xs font-bold mr-3 flex-shrink-0" [style.background]="activeContact()!.gradient" style="color:#fff">{{activeContact()!.initials}}</div>
            <div class="px-4 py-3 rounded-2xl text-sm animate-pulse" style="background:var(--bg-elevated);color:var(--text-muted);border:1px solid var(--border-subtle)">typing...</div>
          </div>
        }
      </div>
      @if(pendingAttachment()){
        <div class="px-4 pt-3 border-t" style="border-color:var(--border-subtle)">
          <div class="flex items-center justify-between gap-3 rounded-xl border px-3 py-2" style="background:var(--bg-glass);border-color:var(--border-subtle)">
            <div class="flex items-center gap-2 min-w-0">
              <app-icon [name]="pendingAttachment()!.type==='image'?'file':pendingAttachment()!.type==='audio'?'play':'file'" [size]="16"></app-icon>
              <span class="truncate text-sm">{{pendingAttachment()!.name}}</span>
            </div>
            <button type="button" (click)="removeAttachment()" class="w-8 h-8 rounded-lg border" style="background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--accent-rose);cursor:pointer"><app-icon name="x" [size]="14"></app-icon></button>
          </div>
        </div>
      }
      <div class="p-4 border-t flex gap-2 items-center" style="border-color:var(--border-subtle)">
        <input #fileInput type="file" class="hidden" accept="image/*,audio/*,.pdf,.doc,.docx,.txt,.zip" (change)="onFileSelected($event)"/>
        <button type="button" (click)="fileInput.click()" class="btn btn-ghost btn-sm px-3" title="Attach image, audio, or file"><app-icon name="file" [size]="16"></app-icon></button>
        <button type="button" (click)="toggleRecording()" class="btn btn-ghost btn-sm px-3" [title]="recording()?'Stop voice recording':'Record voice message'"><app-icon [name]="recording()?'x':'play'" [size]="16"></app-icon>{{recording()?'Stop':'Voice'}}</button>
        <input [(ngModel)]="newMessage" type="text" [placeholder]="replyTo() ? 'Reply to selected message...' : 'Type a message...'" class="form-input flex-1 py-2.5" (keyup.enter)="sendMessage()"/>
        @if(replyTo()){<button type="button" (click)="replyTo.set(null)" class="btn btn-ghost btn-sm px-3" title="Cancel reply"><app-icon name="x" [size]="15"></app-icon></button>}
        <button (click)="sendMessage()" class="btn btn-primary btn-sm px-5" [disabled]="!canSend() || sending()"><app-icon name="send" [size]="16"></app-icon>{{ sending() ? 'Sending' : 'Send' }}</button>
      </div>
    } @else {
      <div class="flex-1 flex items-center justify-center">
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center border text-[var(--accent-cyan)]" style="background:var(--bg-glass);border-color:var(--border-subtle)"><app-icon name="inbox" [size]="34"></app-icon></div>
          <div class="font-display text-xl font-bold mb-2">Select a conversation</div>
          <p style="color:var(--text-secondary)">Choose a contact to start messaging</p>
        </div>
      </div>
    }
  </div>
</div>
@if(groupComposerOpen()){
  <div class="message-modal-backdrop" (click)="closeGroupComposer()">
    <div class="message-modal" (click)="$event.stopPropagation()">
      <div class="message-modal-head">
        <div>
          <div class="message-modal-title">New group</div>
          <div class="message-modal-subtitle">Choose people and start a shared chat</div>
        </div>
        <button type="button" class="message-tool-btn" (click)="closeGroupComposer()"><app-icon name="x" [size]="15"></app-icon></button>
      </div>
      <input [(ngModel)]="groupName" class="form-input py-2 text-sm" placeholder="Group name"/>
      <div class="message-member-list">
        @for(member of availableGroupMembers(); track member.id){
          <label class="message-member-option">
            <input type="checkbox" [checked]="isGroupMemberSelected(member.id)" (change)="toggleGroupMember(member.id)"/>
            <span class="avatar avatar-sm text-xs font-bold" [style.background]="member.gradient" style="color:#fff">{{member.initials}}</span>
            <span>
              <strong>{{member.name}}</strong>
              <small>{{member.role}}</small>
            </span>
          </label>
        }
      </div>
      <div class="message-modal-actions">
        <button type="button" class="btn btn-ghost btn-sm" (click)="closeGroupComposer()">Cancel</button>
        <button type="button" class="btn btn-primary btn-sm" [disabled]="!canCreateGroup()" (click)="createGroup()">Create group</button>
      </div>
    </div>
  </div>
}`
})
export class MessagesComponent implements OnDestroy, OnInit {
  private auth = inject(AuthService);
  private messages = inject(MessageService);
  private upload = inject(UploadService);
  searchQuery = '';
  activeContact = signal<LocalContact | null>(null);
  showArchived = signal(false);
  groupComposerOpen = signal(false);
  typing = signal(false);
  sending = signal(false);
  recording = signal(false);
  pendingAttachment = signal<MessageAttachment | null>(null);
  replyTo = signal<ChatViewMessage | null>(null);
  newMessage = '';
  groupName = '';
  selectedGroupMemberIds = new Set<string>();
  sidebarWidth = signal(this.initialSidebarWidth());
  private unreadMap: Record<string, number> = {};
  private recorder?: MediaRecorder;
  private recordedChunks: Blob[] = [];
  private refreshTimer?: number;
  private readonly minSidebarWidth = 220;
  private readonly maxSidebarWidth = 520;
  private readonly sidebarStorageKey = 'formini_messages_sidebar_width';
  readonly reactionOptions = ['\uD83D\uDC4D', '\u2764\uFE0F', '\uD83D\uDE02', '\uD83D\uDE2E', '\uD83D\uDC4F', '\uD83D\uDD25'];

  ngOnInit(): void {
    this.messages.syncBackendContacts().subscribe();
    this.refreshTimer = window.setInterval(() => this.syncActiveThread(), 5000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) window.clearInterval(this.refreshTimer);
  }

  get currentUserId(): string { return this.auth.currentUser()?.id || this.auth.userRole.toLowerCase() || 'guest'; }
  get contacts(): LocalContact[] { return this.messages.getContacts(this.currentUserId, this.auth.userRole); }

  filteredContacts(): LocalContact[] {
    this.messages.version();
    const contacts = this.contacts.filter((contact) => !!contact.archived === this.showArchived());
    if (!this.searchQuery) return contacts;
    const q = this.searchQuery.toLowerCase();
    return contacts.filter(c => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q));
  }

  activeMessages(): ChatViewMessage[] {
    const c = this.activeContact();
    if (!c) return [];
    this.messages.version();
    return this.messages.getThread(this.currentUserId, c.id).map((message) => ({
      ...message,
      mine: message.senderId === this.currentUserId,
    }));
  }

  getLastMsg(id: string): string { this.messages.version(); return this.messages.getLastMessage(this.currentUserId, id); }
  getLastTime(id: string): string { this.messages.version(); return this.messages.getLastTime(this.currentUserId, id); }
  getUnread(id: string): number {
    this.messages.version();
    if (this.activeContact()?.id === id) return 0;
    const contact = this.contacts.find((item) => item.id === id);
    const readIds = this.readIds();
    return this.messages.getThread(this.currentUserId, id).filter((message) => {
      if (readIds.includes(String(message.id))) return false;
      if (contact?.group) return message.senderId !== this.currentUserId && !message.readBy?.[this.currentUserId];
      return message.recipientId === this.currentUserId;
    }).length;
  }

  selectContact(c: LocalContact): void {
    this.activeContact.set(c);
    this.unreadMap[c.id] = 0;
    this.messages.markThreadRead(this.currentUserId, c.id);
    this.syncActiveThread();
  }

  canSend(): boolean {
    return !!this.newMessage.trim() || !!this.pendingAttachment();
  }

  sendMessage(): void {
    if (!this.canSend() || !this.activeContact()) return;
    const c = this.activeContact()!;
    const text = this.newMessage.trim();
    const attachment = this.pendingAttachment() || undefined;
    this.newMessage = '';
    this.pendingAttachment.set(null);
    this.sending.set(true);
    const reply = this.replyTo();
    this.replyTo.set(null);
    this.messages.sendMessage(this.currentUserId, c.id, text, undefined, attachment, this.currentUserContact(), c, reply ? { replyToMessageId: String(reply.id) } : undefined).subscribe({
      next: () => this.sending.set(false),
      error: () => this.sending.set(false),
    });
  }

  replyToMessage(message: ChatViewMessage): void {
    this.replyTo.set(message);
  }

  editMessage(message: ChatViewMessage): void {
    const next = window.prompt('Edit message', message.text || '');
    const contact = this.activeContact();
    if (next === null || !contact) return;
    this.messages.editMessage(this.currentUserId, contact.id, message.id, next).subscribe(() => this.syncActiveThread());
  }

  forwardMessage(message: ChatViewMessage): void {
    const query = window.prompt('Forward to contact name or email');
    if (!query) return;
    const target = this.contacts.find((contact) => contact.name.toLowerCase().includes(query.toLowerCase()) || contact.email?.toLowerCase() === query.toLowerCase());
    const contact = this.activeContact();
    if (!target || !contact) {
      window.alert('No matching contact found.');
      return;
    }
    this.messages.forwardMessage(this.currentUserId, contact.id, message.id, target).subscribe(() => this.syncActiveThread());
  }

  shortId(id: string): string {
    return String(id).slice(0, 8);
  }

  deleteMessage(message: ChatViewMessage): void {
    const contact = this.activeContact();
    if (!contact) return;
    this.messages.deleteMessage(this.currentUserId, contact.id, message.id).subscribe(() => this.syncActiveThread());
  }

  toggleReaction(message: ChatViewMessage, reaction: string | null | undefined): void {
    const contact = this.activeContact();
    if (!contact) return;
    const nextReaction = this.myReaction(message) === reaction ? null : reaction || null;
    this.messages.reactToMessage(this.currentUserId, contact.id, message.id, nextReaction).subscribe(() => this.syncActiveThread());
  }

  myReaction(message: ChatViewMessage): string | null {
    return message.reactions?.[this.currentUserId] || null;
  }

  reactionSummary(message: ChatViewMessage): string {
    const reactions = Object.values(message.reactions || {});
    if (!reactions.length) return '';
    const counts = reactions.reduce<Record<string, number>>((acc, reaction) => {
      acc[reaction] = (acc[reaction] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([reaction, count]) => count > 1 ? `${reaction} ${count}` : reaction).join(' ');
  }

  reactionTitle(message: ChatViewMessage): string {
    const users = this.messages.reactionUsers(message);
    if (!users.length) return 'No reactions';
    return users.map((user) => `${user.name}: ${user.reaction}`).join('\n');
  }

  seenState(message: ChatViewMessage): string {
    const contact = this.activeContact();
    if (!contact) return '';
    if (contact.group) {
      const readers = Object.keys(message.readBy || {}).filter((id) => id !== this.currentUserId).length;
      return readers ? `Seen by ${readers}` : 'Sent';
    }
    return message.lu ? 'Seen' : 'Delivered';
  }

  groupMembers(group: LocalContact): LocalContact[] {
    const members = group.members || [];
    return members
      .map((member) => typeof member === 'string' ? this.memberContact(member) : this.normalizeGroupMember(member))
      .filter(Boolean) as LocalContact[];
  }

  private memberContact(id: string): LocalContact {
    if (id === this.currentUserId) return this.currentUserContact();
    const contact = this.contacts.find((item) => item.id === id);
    if (contact) return contact;
    return {
      id,
      name: this.nameFromId(id),
      initials: this.initials(this.nameFromId(id)),
      gradient: 'linear-gradient(135deg,#64748b,#334155)',
      online: false,
      role: 'Member',
    };
  }

  private normalizeGroupMember(member: any): LocalContact {
    const name = member.name || `${member.prenom || ''} ${member.nom || ''}`.trim() || member.email || member.id;
    return {
      id: String(member.id),
      email: member.email,
      name,
      initials: member.initials || this.initials(name, member.email),
      gradient: member.gradient || 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: member.online ?? true,
      role: member.role || 'Member',
    };
  }

  openGroupComposer(): void {
    this.groupName = '';
    this.selectedGroupMemberIds = new Set<string>();
    this.groupComposerOpen.set(true);
  }

  closeGroupComposer(): void {
    this.groupComposerOpen.set(false);
  }

  availableGroupMembers(): LocalContact[] {
    return this.contacts.filter((contact) => !contact.group && !contact.archived && contact.id !== this.currentUserId).slice(0, 12);
  }

  isGroupMemberSelected(id: string): boolean {
    return this.selectedGroupMemberIds.has(id);
  }

  toggleGroupMember(id: string): void {
    const next = new Set(this.selectedGroupMemberIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selectedGroupMemberIds = next;
  }

  canCreateGroup(): boolean {
    return !!this.groupName.trim() && this.selectedGroupMemberIds.size > 0;
  }

  createGroup(): void {
    if (!this.canCreateGroup()) return;
    const members = this.availableGroupMembers().filter((member) => this.selectedGroupMemberIds.has(member.id));
    if (!members.length) return;
    this.messages.createGroupPersisted(this.groupName.trim(), members, this.currentUserId).subscribe((group) => {
      this.activeContact.set(group);
      this.closeGroupComposer();
      this.syncActiveThread();
    });
  }

  togglePin(contact: LocalContact, event?: Event): void {
    event?.stopPropagation();
    const pinned = !contact.pinned;
    if (contact.backend && contact.conversationId) {
      this.messages.updateBackendConversationState(contact.conversationId, { pinned }).subscribe((updated) => {
        if (this.activeContact()?.id === contact.id) this.activeContact.set(updated);
      });
      return;
    }
    this.messages.togglePin(contact.id);
    if (this.activeContact()?.id === contact.id) this.activeContact.set({ ...contact, pinned });
  }

  toggleArchive(contact: LocalContact, event?: Event): void {
    event?.stopPropagation();
    const archived = !contact.archived;
    if (contact.backend && contact.conversationId) {
      this.messages.updateBackendConversationState(contact.conversationId, { archived }).subscribe(() => this.activeContact.set(null));
      return;
    }
    this.messages.archiveContact(contact.id, archived);
    if (this.activeContact()?.id === contact.id) this.activeContact.set(null);
  }

  leaveGroup(): void {
    const contact = this.activeContact();
    if (!contact?.group) return;
    if (!window.confirm(`Leave ${contact.name}?`)) return;
    if (contact.backend && contact.conversationId) {
      this.messages.leaveBackendConversation(contact.conversationId).subscribe(() => this.activeContact.set(null));
      return;
    }
    this.messages.leaveGroup(contact.id, this.currentUserId);
    this.activeContact.set(null);
  }

  formatFileSize(size: number): string {
    if (!size) return 'File';
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  fileKind(attachment: MessageAttachment): string {
    if (attachment.mimeType?.includes('pdf')) return 'PDF';
    if (attachment.mimeType?.includes('zip')) return 'ZIP';
    if (attachment.mimeType?.includes('word')) return 'Document';
    if (attachment.mimeType?.startsWith('text/')) return 'Text';
    return attachment.mimeType || 'File';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.prepareAttachment(file);
  }

  removeAttachment(): void {
    this.pendingAttachment.set(null);
  }

  async toggleRecording(): Promise<void> {
    if (this.recording()) {
      this.recorder?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      alert('Voice recording is not supported in this browser.');
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.recordedChunks = [];
    this.recorder = new MediaRecorder(stream);
    this.recorder.ondataavailable = (event) => { if (event.data.size) this.recordedChunks.push(event.data); };
    this.recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      this.recording.set(false);
      const blob = new Blob(this.recordedChunks, { type: this.recorder?.mimeType || 'audio/webm' });
      const file = new File([blob], `voice-${Date.now()}.webm`, { type: blob.type });
      this.prepareAttachment(file);
    };
    this.recording.set(true);
    this.recorder.start();
  }

  private prepareAttachment(file: File): void {
    const type: MessageAttachment['type'] = file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') ? 'audio' : 'file';
    const applyLocal = () => this.fileToDataUrl(file).then((url) => this.pendingAttachment.set({ type, name: file.name, url, mimeType: file.type || 'application/octet-stream', size: file.size }));
    if (this.upload.canUseBackendUpload()) {
      this.upload.uploadMessageFile(file).subscribe({
        next: (uploaded) => this.pendingAttachment.set({ type, name: uploaded.originalName, url: uploaded.url, mimeType: uploaded.mimeType, size: uploaded.size }),
        error: () => applyLocal(),
      });
      return;
    }
    applyLocal();
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private currentUserContact(): LocalContact {
    const user = this.auth.currentUser();
    const name = user ? `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email : this.currentUserId;
    return {
      id: this.currentUserId,
      email: user?.email,
      name,
      initials: this.initials(name, user?.email),
      gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      online: true,
      role: this.auth.userRole === 'FORMATEUR' ? 'Trainer' : this.auth.userRole === 'ADMIN' ? 'Admin' : 'Student',
    };
  }

  private syncActiveThread(): void {
    const contact = this.activeContact();
    if (!contact) return;
    this.messages.syncThreadFromBackend(this.currentUserId, contact.id).subscribe();
  }

  private initials(name: string, email?: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (parts[0]?.slice(0, 2) || email?.slice(0, 2) || 'U').toUpperCase();
  }

  private nameFromId(id: string): string {
    return id.includes('@') ? id : id.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  private readIds(): string[] {
    try { return JSON.parse(localStorage.getItem(`formini_messages_read_${this.currentUserId}`) || '[]'); } catch { return []; }
  }

  startSidebarResize(event: MouseEvent): void {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = this.sidebarWidth();
    const move = (moveEvent: MouseEvent) => {
      const next = Math.min(this.maxSidebarWidth, Math.max(this.minSidebarWidth, startWidth + moveEvent.clientX - startX));
      this.sidebarWidth.set(next);
    };
    const up = () => {
      localStorage.setItem(this.sidebarStorageKey, String(this.sidebarWidth()));
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  private initialSidebarWidth(): number {
    const stored = Number(localStorage.getItem('formini_messages_sidebar_width') || 288);
    return Math.min(520, Math.max(220, stored));
  }
}

