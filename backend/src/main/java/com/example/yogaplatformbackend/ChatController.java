package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:4200")
public class ChatController {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private YogaClassRepository classRepository;

    @Autowired
    private org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    // Get DM conversation between two users
    @GetMapping("/dm/{username1}/{username2}")
    public ResponseEntity<List<MessageDTO>> getDirectMessages(
            @PathVariable String username1,
            @PathVariable String username2) {
        List<Message> messages = messageRepository.findDirectMessagesBetweenUsers(username1, username2);
        List<MessageDTO> dtos = messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    // Get group chat messages for a class
    @GetMapping("/group/{classId}")
    public ResponseEntity<List<MessageDTO>> getGroupMessages(@PathVariable Long classId) {
        List<Message> messages = messageRepository.findGroupMessagesByClassId(classId);
        List<MessageDTO> dtos = messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    // Send a direct message
    @PostMapping("/dm")
    public ResponseEntity<MessageDTO> sendDirectMessage(@RequestBody SendMessageRequest request) {
        User sender = userRepository.findById(request.getSenderUsername())
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User recipient = userRepository.findById(request.getRecipientUsername())
                .orElseThrow(() -> new RuntimeException("Recipient not found"));

        Message message = new Message();
        message.setSender(sender);
        message.setRecipient(recipient);
        message.setContent(request.getContent());
        message.setType(Message.MessageType.DIRECT);
        message.setTimestamp(LocalDateTime.now());
        message.setRead(false);

        Message saved = messageRepository.save(message);
        MessageDTO dto = convertToDTO(saved);

        // Broadcast to recipient
        messagingTemplate.convertAndSend("/queue/messages/" + request.getRecipientUsername(), dto);
        // Also broadcast to sender
        messagingTemplate.convertAndSend("/queue/messages/" + request.getSenderUsername(), dto);

        return ResponseEntity.ok(dto);
    }

    // Send a group message
    @PostMapping("/group")
    public ResponseEntity<MessageDTO> sendGroupMessage(@RequestBody SendMessageRequest request) {
        User sender = userRepository.findById(request.getSenderUsername())
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        YogaClass yogaClass = classRepository.findById(request.getClassId())
                .orElseThrow(() -> new RuntimeException("Class not found"));

        Message message = new Message();
        message.setSender(sender);
        message.setYogaClass(yogaClass);
        message.setContent(request.getContent());
        message.setType(Message.MessageType.GROUP);
        message.setTimestamp(LocalDateTime.now());

        Message saved = messageRepository.save(message);
        MessageDTO dto = convertToDTO(saved);

        // Broadcast to group topic
        messagingTemplate.convertAndSend("/topic/group/" + request.getClassId(), dto);

        return ResponseEntity.ok(dto);
    }

    // Get conversation list for a user
    @GetMapping("/conversations/{username}")
    public ResponseEntity<List<ConversationDTO>> getConversations(@PathVariable String username) {
        List<Message> messages = messageRepository.findRecentConversations(username);

        // Group by conversation partner
        Map<String, Message> latestMessages = new HashMap<>();
        for (Message msg : messages) {
            String partner = msg.getSender().getUsername().equals(username)
                    ? msg.getRecipient().getUsername()
                    : msg.getSender().getUsername();

            if (!latestMessages.containsKey(partner)) {
                latestMessages.put(partner, msg);
            }
        }

        List<ConversationDTO> conversations = latestMessages.values().stream()
                .map(msg -> {
                    String partner = msg.getSender().getUsername().equals(username)
                            ? msg.getRecipient().getUsername()
                            : msg.getSender().getUsername();
                    User partnerUser = msg.getSender().getUsername().equals(username)
                            ? msg.getRecipient()
                            : msg.getSender();

                    ConversationDTO dto = new ConversationDTO();
                    dto.setPartnerUsername(partner);
                    dto.setPartnerRole(partnerUser.getRole());
                    dto.setPartnerProfileImage(partnerUser.getProfileImage());
                    dto.setLastMessage(msg.getContent());
                    dto.setLastMessageTime(msg.getTimestamp());
                    dto.setUnread(!msg.isRead() && msg.getRecipient().getUsername().equals(username));
                    return dto;
                })
                .sorted((a, b) -> b.getLastMessageTime().compareTo(a.getLastMessageTime()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(conversations);
    }

    // Mark messages as read
    @PostMapping("/mark-read")
    public ResponseEntity<Void> markAsRead(@RequestBody MarkReadRequest request) {
        List<Message> messages = messageRepository.findDirectMessagesBetweenUsers(
                request.getSenderUsername(), request.getRecipientUsername());

        messages.stream()
                .filter(m -> m.getRecipient().getUsername().equals(request.getRecipientUsername()))
                .forEach(m -> {
                    m.setRead(true);
                    messageRepository.save(m);
                });

        return ResponseEntity.ok().build();
    }

    private MessageDTO convertToDTO(Message message) {
        MessageDTO dto = new MessageDTO();
        dto.setId(message.getId());
        dto.setSenderUsername(message.getSender().getUsername());
        dto.setContent(message.getContent());
        dto.setTimestamp(message.getTimestamp());
        dto.setType(message.getType().name());
        dto.setRead(message.isRead());

        if (message.getRecipient() != null) {
            dto.setRecipientUsername(message.getRecipient().getUsername());
        }
        if (message.getYogaClass() != null) {
            dto.setClassId(message.getYogaClass().getId());
            dto.setClassName(message.getYogaClass().getTitle());
        }

        return dto;
    }

    // DTOs
    public static class SendMessageRequest {
        private String senderUsername;
        private String recipientUsername;
        private Long classId;
        private String content;

        public String getSenderUsername() {
            return senderUsername;
        }

        public void setSenderUsername(String senderUsername) {
            this.senderUsername = senderUsername;
        }

        public String getRecipientUsername() {
            return recipientUsername;
        }

        public void setRecipientUsername(String recipientUsername) {
            this.recipientUsername = recipientUsername;
        }

        public Long getClassId() {
            return classId;
        }

        public void setClassId(Long classId) {
            this.classId = classId;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }

    public static class MarkReadRequest {
        private String senderUsername;
        private String recipientUsername;

        public String getSenderUsername() {
            return senderUsername;
        }

        public void setSenderUsername(String senderUsername) {
            this.senderUsername = senderUsername;
        }

        public String getRecipientUsername() {
            return recipientUsername;
        }

        public void setRecipientUsername(String recipientUsername) {
            this.recipientUsername = recipientUsername;
        }
    }

    public static class MessageDTO {
        private Long id;
        private String senderUsername;
        private String recipientUsername;
        private Long classId;
        private String className;
        private String content;
        private LocalDateTime timestamp;
        private String type;
        private boolean read;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getSenderUsername() {
            return senderUsername;
        }

        public void setSenderUsername(String senderUsername) {
            this.senderUsername = senderUsername;
        }

        public String getRecipientUsername() {
            return recipientUsername;
        }

        public void setRecipientUsername(String recipientUsername) {
            this.recipientUsername = recipientUsername;
        }

        public Long getClassId() {
            return classId;
        }

        public void setClassId(Long classId) {
            this.classId = classId;
        }

        public String getClassName() {
            return className;
        }

        public void setClassName(String className) {
            this.className = className;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public boolean isRead() {
            return read;
        }

        public void setRead(boolean read) {
            this.read = read;
        }
    }

    public static class ConversationDTO {
        private String partnerUsername;
        private String partnerRole;
        private String lastMessage;
        private LocalDateTime lastMessageTime;
        private boolean unread;

        public String getPartnerUsername() {
            return partnerUsername;
        }

        public void setPartnerUsername(String partnerUsername) {
            this.partnerUsername = partnerUsername;
        }

        public String getPartnerRole() {
            return partnerRole;
        }

        public void setPartnerRole(String partnerRole) {
            this.partnerRole = partnerRole;
        }

        public String getLastMessage() {
            return lastMessage;
        }

        public void setLastMessage(String lastMessage) {
            this.lastMessage = lastMessage;
        }

        public LocalDateTime getLastMessageTime() {
            return lastMessageTime;
        }

        public void setLastMessageTime(LocalDateTime lastMessageTime) {
            this.lastMessageTime = lastMessageTime;
        }

        public boolean isUnread() {
            return unread;
        }

        public void setUnread(boolean unread) {
            this.unread = unread;
        }

        private String partnerProfileImage;

        public String getPartnerProfileImage() {
            return partnerProfileImage;
        }

        public void setPartnerProfileImage(String partnerProfileImage) {
            this.partnerProfileImage = partnerProfileImage;
        }
    }
}
