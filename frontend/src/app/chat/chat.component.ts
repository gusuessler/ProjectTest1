import { Component, inject, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ChatService, Message, Conversation } from '../chat.service';
import { AuthService } from '../auth.service';
import { ClassService } from '../class.service';
import { Subscription, interval } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-chat',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatCardModule,
        MatListModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTabsModule,
        MatBadgeModule,
        MatDividerModule,
        MatSlideToggleModule
    ],
    template: `
    <div class="chat-container">
      <div class="chat-sidebar">
        <mat-card class="sidebar-card">
          <div class="sidebar-header">
            <mat-card-title>Messages</mat-card-title>
            <mat-slide-toggle 
              [(ngModel)]="showGroups" 
              color="primary">
              Show Classes
            </mat-slide-toggle>
          </div>
          
          <mat-divider></mat-divider>

          <mat-list class="conversation-list">
            <!-- Direct Messages -->
            <mat-list-item 
              *ngFor="let conv of conversations"
              (click)="selectConversation(conv)"
              [class.active]="selectedConversation?.partnerUsername === conv.partnerUsername"
              [class.unread]="conv.unread">
              <img *ngIf="conv.partnerProfileImage" [src]="conv.partnerProfileImage" matListItemIcon class="list-avatar">
              <mat-icon *ngIf="!conv.partnerProfileImage" matListItemIcon>account_circle</mat-icon>
              <div matListItemTitle>{{ conv.partnerUsername }}</div>
              <div matListItemLine class="last-message">{{ conv.lastMessage }}</div>
              <div matListItemMeta class="timestamp">{{ conv.lastMessageTime | date:'short' }}</div>
            </mat-list-item>

            <!-- Group Chats (Shown if toggle is true) -->
            <ng-container *ngIf="showGroups">
              <mat-list-item 
                *ngFor="let cls of myClasses"
                (click)="selectGroupChat(cls)"
                [class.active]="selectedGroupChat?.id === cls.id"
                class="group-chat-item">
                <mat-icon matListItemIcon>school</mat-icon>
                <div matListItemTitle>{{ cls.title }}</div>
                <div matListItemLine>{{ cls.startTime | date:'short' }}</div>
                <div matListItemMeta><mat-icon>groups</mat-icon></div>
              </mat-list-item>
            </ng-container>
            
            <div *ngIf="conversations.length === 0 && (!showGroups || myClasses.length === 0)" class="empty-state">
              <mat-icon>inbox</mat-icon>
              <p>No conversations found</p>
            </div>
          </mat-list>
        </mat-card>
      </div>

      <div class="chat-main">
        <mat-card class="chat-card">
          <!-- Chat Header -->
          <mat-card-header *ngIf="selectedConversation || selectedGroupChat" class="chat-header">
            <img *ngIf="selectedConversation?.partnerProfileImage" [src]="selectedConversation!.partnerProfileImage" mat-card-avatar class="header-avatar">
            <mat-icon *ngIf="!selectedConversation?.partnerProfileImage" mat-card-avatar>
              {{ selectedGroupChat ? 'groups' : 'account_circle' }}
            </mat-icon>
            <mat-card-title>
              {{ selectedGroupChat ? selectedGroupChat.title : selectedConversation?.partnerUsername }}
            </mat-card-title>
            <mat-card-subtitle *ngIf="selectedGroupChat">
              Class Group Chat
            </mat-card-subtitle>
          </mat-card-header>

          <!-- Messages Area -->
          <mat-card-content class="messages-container" #messagesContainer>
            <div *ngIf="!selectedConversation && !selectedGroupChat" class="empty-chat">
              <mat-icon>chat</mat-icon>
              <h3>Select a conversation to start chatting</h3>
            </div>

            <div *ngIf="selectedConversation || selectedGroupChat" class="messages-list">
              <div 
                *ngFor="let msg of messages"
                class="message"
                [class.sent]="msg.senderUsername === currentUsername"
                [class.received]="msg.senderUsername !== currentUsername">
                
                <div class="message-bubble">
                  <div class="message-header" *ngIf="selectedGroupChat">
                    <strong>{{ msg.senderUsername }}</strong>
                  </div>
                  <div class="message-content">{{ msg.content }}</div>
                  <div class="message-time">{{ msg.timestamp | date:'short' }}</div>
                </div>
              </div>
            </div>
          </mat-card-content>

          <!-- Message Input -->
          <mat-card-actions *ngIf="selectedConversation || selectedGroupChat" class="message-input-area">
            <mat-form-field appearance="outline" class="message-input">
              <input 
                matInput 
                [(ngModel)]="newMessage" 
                (keyup.enter)="sendChatMessage()"
                placeholder="Type a message..."
                autocomplete="off">
            </mat-form-field>
            <button mat-fab color="primary" (click)="sendChatMessage()" [disabled]="!newMessage.trim()">
              <mat-icon>send</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
    styles: [`
    .chat-container {
      display: flex;
      height: calc(100vh - 64px);
      gap: 16px;
      padding: 16px;
      background: var(--bg-color);
    }

    .chat-sidebar {
      width: 320px;
      flex-shrink: 0;
    }

    .sidebar-card {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .conversation-list {
      flex: 1;
      overflow-y: auto;
      padding: 0;

      mat-list-item {
        cursor: pointer;
        border-bottom: 1px solid var(--border-color);
        transition: background 0.2s;

        &:hover {
          background: var(--bg-color-hover);
        }

        &.active {
          background: rgba(63, 81, 181, 0.1);
          border-left: 4px solid #3f51b5;
        }

        &.unread {
          font-weight: 600;
          background: rgba(63, 81, 181, 0.05);
        }
      }

      .last-message {
        color: var(--text-muted);
        font-size: 0.85rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .timestamp {
        font-size: 0.75rem;
        color: var(--text-muted);
      }
    }

    .badge {
      background: #f44336;
      color: white;
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 0.75rem;
      margin-left: 8px;
    }

    .chat-main {
      flex: 1;
      display: flex;
    }

    .chat-card {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .chat-header {
      border-bottom: 1px solid var(--border-color);
      padding: 16px;
    }

    .messages-container {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: var(--bg-color);
    }

    .empty-chat {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--text-muted);

      mat-icon {
        font-size: 80px;
        width: 80px;
        height: 80px;
        opacity: 0.3;
        margin-bottom: 16px;
      }
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
      color: var(--text-muted);

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        opacity: 0.3;
      }
    }

    .messages-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .message {
      display: flex;
      
      &.sent {
        justify-content: flex-end;

        .message-bubble {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
      }

      &.received {
        justify-content: flex-start;

        .message-bubble {
          background: var(--menu-bg);
          color: var(--text-color);
          border: 1px solid var(--border-color);
        }
      }
    }

    .message-bubble {
      max-width: 60%;
      padding: 12px 16px;
      border-radius: 16px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .message-header {
      font-size: 0.85rem;
      margin-bottom: 4px;
      opacity: 0.9;
    }

    .message-content {
      word-wrap: break-word;
      line-height: 1.5;
    }

    .message-time {
      font-size: 0.7rem;
      margin-top: 4px;
      opacity: 0.7;
    }

    .message-input-area {
      display: flex;
      gap: 12px;
      padding: 16px;
      border-top: 1px solid var(--border-color);
      align-items: center;
    }

    .message-input {
      flex: 1;
      margin: 0;
    }

    .list-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
      margin-right: 16px;
    }

    .header-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
    }

    ::ng-deep .mat-mdc-tab-labels {
      justify-content: space-around;
    }
  `]
})
export class ChatComponent implements OnInit, OnDestroy {
    private chatService = inject(ChatService);
    private authService = inject(AuthService);
    private classService = inject(ClassService);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    @ViewChild('messagesContainer') messagesContainer!: ElementRef;

    currentUsername: string | null = null;
    conversations: Conversation[] = [];
    myClasses: any[] = [];
    messages: Message[] = [];
    newMessage = '';

    selectedConversation: Conversation | null = null;
    selectedGroupChat: any | null = null;
    unreadCount = 0;
    showGroups = false;
    autoSelectFirst = false;

    private subscriptions = new Subscription();
    private pollInterval = 5000; // Poll every 5 seconds

    ngOnInit() {
        this.currentUsername = this.authService.username();
        if (this.currentUsername) {
            this.loadConversations();
            this.loadMyClasses();
            this.startPolling();
            this.initializeRealTimeUpdates();

            // Check for query parameter to auto-open a conversation
            this.route.queryParams.subscribe(params => {
                const userToMessage = params['user'];
                if (userToMessage && userToMessage !== this.currentUsername) {
                    // Wait a bit for conversations to load, then auto-select
                    setTimeout(() => this.autoSelectConversation(userToMessage), 500);
                } else if (!userToMessage) {
                    // If no specific user requested, select the first conversation
                    this.autoSelectFirst = true;
                }
            });
        }
    }

    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }

    loadConversations() {
        if (!this.currentUsername) return;

        this.chatService.getConversations(this.currentUsername).subscribe({
            next: (convs) => {
                this.conversations = convs;
                this.unreadCount = convs.filter(c => c.unread).length;

                if (this.autoSelectFirst && this.conversations.length > 0) {
                    this.selectConversation(this.conversations[0]);
                    this.autoSelectFirst = false;
                }
            },
            error: (err) => console.error('Failed to load conversations', err)
        });
    }

    loadMyClasses() {
        if (!this.currentUsername) return;

        this.classService.getInstructorClasses(this.currentUsername).subscribe({
            next: (classes) => this.myClasses = classes,
            error: (err) => console.error('Failed to load classes', err)
        });

        this.classService.getParticipantClasses(this.currentUsername).subscribe({
            next: (classes) => {
                this.myClasses = [...this.myClasses, ...classes];
            },
            error: (err) => console.error('Failed to load participant classes', err)
        });
    }

    selectConversation(conv: Conversation) {
        this.selectedConversation = conv;
        this.selectedGroupChat = null;
        this.loadDirectMessages(conv.partnerUsername);

        if (conv.unread && this.currentUsername) {
            this.chatService.markAsRead(conv.partnerUsername, this.currentUsername).subscribe();
        }
    }

    selectGroupChat(cls: any) {
        this.selectedGroupChat = cls;
        this.selectedConversation = null;
        this.loadGroupMessages(cls.id);
    }

    loadDirectMessages(partnerUsername: string) {
        if (!this.currentUsername) return;

        this.chatService.getDirectMessages(this.currentUsername, partnerUsername).subscribe({
            next: (msgs) => {
                this.messages = msgs;
                this.cdr.detectChanges();
                setTimeout(() => this.scrollToBottom(), 100);
            },
            error: (err) => console.error('Failed to load messages', err)
        });
    }

    loadGroupMessages(classId: number) {
        this.chatService.getGroupMessages(classId).subscribe({
            next: (msgs) => {
                this.messages = msgs;
                this.cdr.detectChanges();
                setTimeout(() => this.scrollToBottom(), 100);
            },
            error: (err) => console.error('Failed to load group messages', err)
        });
    }

    sendChatMessage() {
        console.log('sendChatMessage called', {
            newMessage: this.newMessage,
            currentUsername: this.currentUsername,
            selectedConversation: this.selectedConversation,
            selectedGroupChat: this.selectedGroupChat
        });

        if (!this.newMessage.trim() || !this.currentUsername) return;

        if (this.selectedConversation) {
            this.chatService.sendDirectMessage(
                this.currentUsername,
                this.selectedConversation.partnerUsername,
                this.newMessage
            ).subscribe({
                next: (msg) => {
                    console.log('Message sent successfully', msg);
                    this.messages.push(msg);
                    this.newMessage = '';
                    this.cdr.detectChanges();
                    setTimeout(() => this.scrollToBottom(), 100);
                },
                error: (err) => console.error('Failed to send message', err)
            });
        } else if (this.selectedGroupChat) {
            this.chatService.sendGroupMessage(
                this.currentUsername,
                this.selectedGroupChat.id,
                this.newMessage
            ).subscribe({
                next: (msg) => {
                    console.log('Group message sent successfully', msg);
                    this.messages.push(msg);
                    this.newMessage = '';
                    this.cdr.detectChanges();
                    setTimeout(() => this.scrollToBottom(), 100);
                },
                error: (err) => console.error('Failed to send group message', err)
            });
        }
    }

    private autoSelectConversation(username: string) {
        // Check if conversation already exists
        const existingConv = this.conversations.find(c => c.partnerUsername === username);

        if (existingConv) {
            // Select existing conversation
            this.selectConversation(existingConv);
        } else {
            // Create new conversation by loading messages (even if empty)
            const newConv: Conversation = {
                partnerUsername: username,
                partnerRole: 'UNKNOWN',
                lastMessage: '',
                lastMessageTime: new Date(),
                unread: false
            };
            this.selectConversation(newConv);
        }
    }

    private scrollToBottom() {
        if (this.messagesContainer) {
            const element = this.messagesContainer.nativeElement;
            element.scrollTop = element.scrollHeight;
        }
    }

    private startPolling() {
        // Poll for new messages every 5 seconds
        const poll = interval(this.pollInterval).subscribe(() => {
            if (this.selectedConversation && this.currentUsername) {
                this.loadDirectMessages(this.selectedConversation.partnerUsername);
            } else if (this.selectedGroupChat) {
                this.loadGroupMessages(this.selectedGroupChat.id);
            }
            this.loadConversations();
        });

        this.subscriptions.add(poll);
    }

    private initializeRealTimeUpdates() {
        if (!this.currentUsername) return;

        // Connect to WebSocket
        this.chatService.connect(this.currentUsername);

        // Subscribe to new messages
        const sub = this.chatService.newMessage$.subscribe(msg => {
            this.handleNewMessage(msg);
        });
        this.subscriptions.add(sub);
    }

    private handleNewMessage(msg: Message) {
        // Update message list if it belongs to current conversation
        const isCurrentDM = this.selectedConversation &&
            msg.type === 'DIRECT' &&
            (msg.senderUsername === this.selectedConversation.partnerUsername ||
                msg.senderUsername === this.currentUsername);

        const isCurrentGroup = this.selectedGroupChat &&
            msg.type === 'GROUP' &&
            msg.classId === this.selectedGroupChat.id;

        if (isCurrentDM || isCurrentGroup) {
            this.messages.push(msg);
            this.cdr.detectChanges();
            setTimeout(() => this.scrollToBottom(), 100);
        }

        // Refresh conversations list to update last message/unread count
        this.loadConversations();
    }
}
