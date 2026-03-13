package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    // Get all DMs between two users
    @Query("SELECT m FROM Message m WHERE m.type = 'DIRECT' AND " +
            "((m.sender.username = ?1 AND m.recipient.username = ?2) OR " +
            "(m.sender.username = ?2 AND m.recipient.username = ?1)) " +
            "ORDER BY m.timestamp ASC")
    List<Message> findDirectMessagesBetweenUsers(String user1, String user2);

    // Get all group messages for a class
    @Query("SELECT m FROM Message m WHERE m.type = 'GROUP' AND m.yogaClass.id = ?1 ORDER BY m.timestamp ASC")
    List<Message> findGroupMessagesByClassId(Long classId);

    // Get recent conversations for a user (last message from each conversation)
    @Query("SELECT m FROM Message m WHERE m.type = 'DIRECT' AND " +
            "(m.sender.username = ?1 OR m.recipient.username = ?1) " +
            "ORDER BY m.timestamp DESC")
    List<Message> findRecentConversations(String username);

    // Get unread message count for a user
    @Query("SELECT COUNT(m) FROM Message m WHERE m.type = 'DIRECT' AND " +
            "m.recipient.username = ?1 AND m.isRead = false")
    Long countUnreadMessages(String username);
}
