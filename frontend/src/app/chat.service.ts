import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Client, Message as StompMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface Message {
    id?: number;
    senderUsername: string;
    recipientUsername?: string;
    classId?: number;
    className?: string;
    content: string;
    timestamp: Date;
    type: 'DIRECT' | 'GROUP';
    read?: boolean;
}

export interface Conversation {
    partnerUsername: string;
    partnerRole: string;
    lastMessage: string;
    lastMessageTime: Date;
    unread: boolean;
    partnerProfileImage?: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/chat';
    private WS_URL = 'http://localhost:4000/ws';

    private stompClient: Client;
    private newMessageSubject = new Subject<Message>();
    public newMessage$ = this.newMessageSubject.asObservable();

    // Track subscriptions to avoid duplicates
    private groupSubscriptions: Map<number, any> = new Map();
    private userSubscription: any = null;

    constructor() {
        this.stompClient = new Client({
            // Use SockJS for compatibility
            webSocketFactory: () => new SockJS(this.WS_URL),
            debug: (str) => {
                console.log('STOMP: ' + str);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.stompClient.onConnect = (frame) => {
            console.log('Connected to WebSocket: ' + frame);
            this.resubscribe();
        };

        this.stompClient.onStompError = (frame) => {
            console.error('Broker reported error: ' + frame.headers['message']);
            console.error('Additional details: ' + frame.body);
        };

        this.stompClient.activate();
    }

    // Connect and subscribe to user's personal queue
    connect(username: string) {
        if (this.stompClient.connected) {
            this.subscribeToUser(username);
        } else {
            // Logic handled in onConnect
            this.currentUsername = username;
        }
    }

    private currentUsername: string | null = null;
    private currentGroupIds: number[] = [];

    private resubscribe() {
        if (this.currentUsername) {
            this.subscribeToUser(this.currentUsername);
        }
        this.currentGroupIds.forEach(id => this.subscribeToGroup(id));
    }

    private subscribeToUser(username: string) {
        if (this.userSubscription) {
            this.userSubscription.unsubscribe();
        }

        // Subscribe to specific user queue
        this.userSubscription = this.stompClient.subscribe(`/queue/messages/${username}`, (message: StompMessage) => {
            if (message.body) {
                const parsedMessage: Message = JSON.parse(message.body);
                this.newMessageSubject.next(parsedMessage);
            }
        });
        this.currentUsername = username;
    }

    joinGroupChat(classId: number) {
        if (!this.groupSubscriptions.has(classId)) {
            this.subscribeToGroup(classId);
            this.currentGroupIds.push(classId);
        }
    }

    private subscribeToGroup(classId: number) {
        if (!this.stompClient.connected) return;

        const sub = this.stompClient.subscribe(`/topic/group/${classId}`, (message: StompMessage) => {
            if (message.body) {
                const parsedMessage: Message = JSON.parse(message.body);
                this.newMessageSubject.next(parsedMessage);
            }
        });
        this.groupSubscriptions.set(classId, sub);
    }

    leaveGroupChat(classId: number) {
        if (this.groupSubscriptions.has(classId)) {
            this.groupSubscriptions.get(classId).unsubscribe();
            this.groupSubscriptions.delete(classId);
            this.currentGroupIds = this.currentGroupIds.filter(id => id !== classId);
        }
    }

    // Rest of the API methods
    getDirectMessages(username1: string, username2: string): Observable<Message[]> {
        return this.http.get<Message[]>(`${this.API_URL}/dm/${username1}/${username2}`);
    }

    getGroupMessages(classId: number): Observable<Message[]> {
        // Join the group chat for real-time updates when fetching history
        this.joinGroupChat(classId);
        return this.http.get<Message[]>(`${this.API_URL}/group/${classId}`);
    }

    sendDirectMessage(senderUsername: string, recipientUsername: string, content: string): Observable<Message> {
        return this.http.post<Message>(`${this.API_URL}/dm`, {
            senderUsername,
            recipientUsername,
            content
        });
    }

    sendGroupMessage(senderUsername: string, classId: number, content: string): Observable<Message> {
        return this.http.post<Message>(`${this.API_URL}/group`, {
            senderUsername,
            classId,
            content
        });
    }

    getConversations(username: string): Observable<Conversation[]> {
        return this.http.get<Conversation[]>(`${this.API_URL}/conversations/${username}`);
    }

    markAsRead(senderUsername: string, recipientUsername: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/mark-read`, {
            senderUsername,
            recipientUsername
        });
    }
}
