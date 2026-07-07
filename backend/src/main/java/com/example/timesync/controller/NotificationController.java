package com.example.timesync.controller;

import com.example.timesync.entity.Notification;
import com.example.timesync.service.NotificationService;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 通知控制器
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;
    private final JwtUtil jwtUtil;

    /**
     * 获取未读通知列表
     * GET /api/notifications/unread
     */
    @GetMapping("/unread")
    public ResponseEntity<Map<String, Object>> getUnreadNotifications(
            @RequestHeader("Authorization") String token) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<Notification> notifications = notificationService.getUnreadNotifications(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取未读通知成功");
            response.put("data", notifications);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取未读通知失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取所有通知列表
     * GET /api/notifications
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllNotifications(
            @RequestHeader("Authorization") String token) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<Notification> notifications = notificationService.getAllNotifications(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取通知列表成功");
            response.put("data", notifications);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取通知列表失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 标记所有通知为已读
     * PUT /api/notifications/read-all
     */
    @PutMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(
            @RequestHeader("Authorization") String token) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            notificationService.markAllAsRead(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "所有通知已标记为已读");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("标记通知失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 标记单个通知为已读
     * PUT /api/notifications/{notificationId}/read
     */
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(
            @RequestHeader("Authorization") String token,
            @PathVariable String notificationId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            notificationService.markAsRead(openid, notificationId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "通知已标记为已读");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("标记通知失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 删除通知
     * DELETE /api/notifications/{notificationId}
     */
    @DeleteMapping("/{notificationId}")
    public ResponseEntity<Map<String, Object>> deleteNotification(
            @RequestHeader("Authorization") String token,
            @PathVariable String notificationId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            notificationService.deleteNotification(openid, notificationId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "通知已删除");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("删除通知失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }
}