package com.example.timesync.controller;

import com.example.timesync.entity.User;
import com.example.timesync.service.UserService;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 用户控制器
 */
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    /**
     * 获取用户信息
     * GET /api/user/info
     */
    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> getUserInfo(
            @RequestHeader("Authorization") String token) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            User user = userService.getUser(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取用户信息成功");
            response.put("data", user);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取用户信息失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 更新用户信息
     * PUT /api/user/info
     */
    @PutMapping("/info")
    public ResponseEntity<Map<String, Object>> updateUserInfo(
            @RequestHeader("Authorization") String token,
            @RequestBody Map<String, Object> request) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            
            String nickname = (String) request.get("nickname");
            String avatarUrl = (String) request.get("avatarUrl");
            
            User user = userService.updateUser(openid, nickname, avatarUrl);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "更新用户信息成功");
            response.put("data", user);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("更新用户信息失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 更新时区设置
     * PUT /api/user/timezone
     */
    @PutMapping("/timezone")
    public ResponseEntity<Map<String, Object>> updateTimezone(
            @RequestHeader("Authorization") String token,
            @RequestBody Map<String, Object> request) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Integer timezoneOffset = (Integer) request.get("timezoneOffset");
            
            User user = userService.updateTimezone(openid, timezoneOffset);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "更新时区成功");
            response.put("data", user);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("更新时区失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }
}