package com.example.timesync.service;

import com.alibaba.fastjson.JSONObject;
import com.example.timesync.entity.Group;
import com.example.timesync.entity.GroupMember;
import com.example.timesync.entity.User;
import com.example.timesync.mapper.GroupMapper;
import com.example.timesync.mapper.GroupMemberMapper;
import com.example.timesync.mapper.UserMapper;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * 登录服务类
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LoginService {

    private final WeChatService weChatService;
    private final JwtUtil jwtUtil;
    private final UserMapper userMapper;
    private final GroupMapper groupMapper;
    private final GroupMemberMapper groupMemberMapper;

    /**
     * 小程序登录
     */
    @Transactional
    public Map<String, Object> login(String code, String nickname, String avatar) {
        // 调用微信API获取openid
        JSONObject session = weChatService.getSessionKey(code);
        String openid = session.getString("openid");
        
        // 查询用户是否存在
        User user = userMapper.selectById(openid);
        
        if (user == null) {
            // 创建新用户
            user = new User();
            user.setId(openid);
            user.setNickname(nickname);
            user.setAvatar(avatar);
            user.setTimezone("Asia/Shanghai");
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            userMapper.insert(user);
            
            // 创建个人圈子
            createPersonalGroup(openid, nickname);
            log.info("新用户注册: {}", openid);
        } else {
            // 更新用户信息
            user.setNickname(nickname);
            user.setAvatar(avatar);
            user.setUpdatedAt(LocalDateTime.now());
            userMapper.updateById(user);
            log.info("用户登录: {}", openid);
        }
        
        // 生成token
        String token = jwtUtil.generateToken(openid);
        
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("openid", openid);
        result.put("user", user);
        
        return result;
    }

    /**
     * 创建个人圈子
     */
    private void createPersonalGroup(String openid, String nickname) {
        Group group = new Group();
        group.setId("group_" + UUID.randomUUID().toString().replace("-", ""));
        group.setName(nickname + "的个人空间");
        group.setType("life");
        group.setMembers("[\"" + openid + "\"]");
        group.setMemberCount(1);
        group.setInviteCode(generateInviteCode());
        group.setInviteExpireAt(LocalDateTime.now().plusDays(7));
        group.setCreatedAt(LocalDateTime.now());
        group.setUpdatedAt(LocalDateTime.now());
        
        groupMapper.insert(group);
        
        // 添加成员关系
        GroupMember member = new GroupMember();
        member.setGroupId(group.getId());
        member.setUserId(openid);
        member.setJoinedAt(LocalDateTime.now());
        groupMemberMapper.insert(member);
    }

    /**
     * 生成6位邀请码
     */
    private String generateInviteCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return sb.toString();
    }
}