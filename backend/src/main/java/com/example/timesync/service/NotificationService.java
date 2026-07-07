package com.example.timesync.service;

import com.example.timesync.entity.Notification;
import com.example.timesync.mapper.NotificationMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * 通知服务类
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationMapper notificationMapper;

    /**
     * 获取用户未读通知
     */
    public List<Notification> getUnreadNotifications(String userId) {
        return notificationMapper.selectUnreadByUserId(userId);
    }

    /**
     * 获取用户所有通知
     */
    public List<Notification> getAllNotifications(String userId) {
        return notificationMapper.selectByUserId(userId);
    }

    /**
     * 标记所有通知为已读
     */
    @Transactional
    public void markAllAsRead(String userId) {
        notificationMapper.markAllAsRead(userId);
        log.info("用户 {} 所有通知已标记为已读", userId);
    }

    /**
     * 标记单个通知为已读
     */
    @Transactional
    public void markAsRead(String userId, String notificationId) {
        Notification notification = notificationMapper.selectById(notificationId);
        if (notification == null) {
            throw new RuntimeException("通知不存在");
        }
        
        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("无权操作该通知");
        }
        
        notification.setIsRead(1);
        notificationMapper.updateById(notification);
    }

    /**
     * 创建通知
     */
    @Transactional
    public Notification createNotification(String userId, String type, String title, String content, String data) {
        Notification notification = new Notification();
        notification.setId("notify_" + UUID.randomUUID().toString().replace("-", ""));
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setData(data);
        notification.setIsRead(0);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setExpireAt(LocalDateTime.now().plusDays(7));
        
        notificationMapper.insert(notification);
        return notification;
    }

    /**
     * 删除通知
     */
    @Transactional
    public void deleteNotification(String userId, String notificationId) {
        Notification notification = notificationMapper.selectById(notificationId);
        if (notification == null) {
            throw new RuntimeException("通知不存在");
        }
        
        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("无权删除该通知");
        }
        
        notificationMapper.deleteById(notificationId);
        log.info("通知 {} 已删除", notificationId);
    }
}