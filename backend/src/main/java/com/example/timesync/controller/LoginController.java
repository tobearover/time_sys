package com.example.timesync.controller;

import com.example.timesync.entity.Group;
import com.example.timesync.entity.GroupMember;
import com.example.timesync.entity.User;
import com.example.timesync.mapper.GroupMapper;
import com.example.timesync.mapper.GroupMemberMapper;
import com.example.timesync.mapper.UserMapper;
import com.example.timesync.service.LoginService;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class LoginController {

    private final LoginService loginService;
    private final JwtUtil jwtUtil;
    private final UserMapper userMapper;
    private final GroupMapper groupMapper;
    private final GroupMemberMapper groupMemberMapper;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestParam String code,
            @RequestParam(required = false) String nickname,
            @RequestParam(required = false) String avatar) {
        
        log.info("用户登录请求, code: {}", code);
        
        try {
            Map<String, Object> result = loginService.login(code, nickname, avatar);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "登录成功");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("登录失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/login/test")
    public ResponseEntity<Map<String, Object>> testLogin(
            @RequestParam String username) {
        
        log.info("测试登录, username: {}", username);
        
        try {
            String openid = "test_" + username;
            User user = userMapper.selectById(openid);
            
            if (user == null) {
                user = new User();
                user.setId(openid);
                user.setNickname(username);
                user.setAvatar("");
                user.setTimezone("Asia/Shanghai");
                user.setCreatedAt(LocalDateTime.now());
                user.setUpdatedAt(LocalDateTime.now());
                userMapper.insert(user);
                
                Group group = new Group();
                group.setId("group_" + UUID.randomUUID().toString().replace("-", ""));
                group.setName(username + "的个人空间");
                group.setType("life");
                group.setMembers("[\"" + openid + "\"]");
                group.setMemberCount(1);
                group.setInviteCode(generateInviteCode());
                group.setCreatedAt(LocalDateTime.now());
                group.setUpdatedAt(LocalDateTime.now());
                groupMapper.insert(group);
                
                GroupMember member = new GroupMember();
                member.setGroupId(group.getId());
                member.setUserId(openid);
                member.setJoinedAt(LocalDateTime.now());
                groupMemberMapper.insert(member);
                
                log.info("测试用户创建: {}", openid);
            }
            
            String token = jwtUtil.generateToken(openid);
            
            Map<String, Object> result = new HashMap<>();
            result.put("token", token);
            result.put("openid", openid);
            result.put("user", user);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "测试登录成功");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("测试登录失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    private String generateInviteCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return sb.toString();
    }
}