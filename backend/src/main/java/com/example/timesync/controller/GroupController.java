package com.example.timesync.controller;

import com.example.timesync.entity.Group;
import com.example.timesync.entity.User;
import com.example.timesync.service.GroupService;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 圈子控制器
 */
@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
@Slf4j
public class GroupController {

    private final GroupService groupService;
    private final JwtUtil jwtUtil;

    /**
     * 创建圈子
     * POST /api/groups
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createGroup(
            @RequestHeader("Authorization") String token,
            @RequestParam String name,
            @RequestParam(defaultValue = "life") String type) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Group group = groupService.createGroup(openid, name, type);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "圈子创建成功");
            response.put("data", group);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("创建圈子失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取用户圈子列表
     * GET /api/groups
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getUserGroups(
            @RequestHeader(value = "Authorization", required = false) String token) {
        
        try {
            if (token == null || token.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "获取圈子列表成功");
                response.put("data", new java.util.ArrayList<>());
                return ResponseEntity.ok(response);
            }
            
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<Group> groups = groupService.getUserGroups(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取圈子列表成功");
            response.put("data", groups);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取圈子列表失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取圈子详情
     * GET /api/groups/{groupId}
     */
    @GetMapping("/{groupId}")
    public ResponseEntity<Map<String, Object>> getGroup(
            @RequestHeader("Authorization") String token,
            @PathVariable String groupId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Group group = groupService.getGroup(openid, groupId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取圈子详情成功");
            response.put("data", group);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取圈子详情失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 通过邀请码加入圈子
     * POST /api/groups/join
     */
    @PostMapping("/join")
    public ResponseEntity<Map<String, Object>> joinGroup(
            @RequestHeader("Authorization") String token,
            @RequestParam String inviteCode) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Group group = groupService.joinByInviteCode(openid, inviteCode);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "加入圈子成功");
            response.put("data", group);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("加入圈子失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 生成新邀请码
     * POST /api/groups/{groupId}/invite-code
     */
    @PostMapping("/{groupId}/invite-code")
    public ResponseEntity<Map<String, Object>> regenerateInviteCode(
            @RequestHeader("Authorization") String token,
            @PathVariable String groupId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Group group = groupService.regenerateInviteCode(openid, groupId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "邀请码已更新");
            response.put("data", group);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("更新邀请码失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取圈子成员列表
     * GET /api/groups/{groupId}/members
     */
    @GetMapping("/{groupId}/members")
    public ResponseEntity<Map<String, Object>> getGroupMembers(
            @RequestHeader("Authorization") String token,
            @PathVariable String groupId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<User> members = groupService.getGroupMembers(openid, groupId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取成员列表成功");
            response.put("data", members);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取成员列表失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }
}