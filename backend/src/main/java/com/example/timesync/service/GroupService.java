package com.example.timesync.service;

import com.example.timesync.entity.Group;
import com.example.timesync.entity.GroupMember;
import com.example.timesync.entity.User;
import com.example.timesync.mapper.GroupMapper;
import com.example.timesync.mapper.GroupMemberMapper;
import com.example.timesync.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * 圈子服务类
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GroupService {

    private final GroupMapper groupMapper;
    private final GroupMemberMapper groupMemberMapper;
    private final UserMapper userMapper;

    /**
     * 创建圈子
     */
    @Transactional
    public Group createGroup(String userId, String name, String type) {
        Group group = new Group();
        group.setId("group_" + UUID.randomUUID().toString().replace("-", ""));
        group.setName(name);
        group.setType(type);
        group.setMembers("[\"" + userId + "\"]");
        group.setMemberCount(1);
        group.setInviteCode(generateInviteCode());
        group.setInviteExpireAt(LocalDateTime.now().plusDays(7));
        group.setCreatedAt(LocalDateTime.now());
        group.setUpdatedAt(LocalDateTime.now());
        
        groupMapper.insert(group);
        
        // 添加创建者为成员
        GroupMember member = new GroupMember();
        member.setGroupId(group.getId());
        member.setUserId(userId);
        member.setJoinedAt(LocalDateTime.now());
        groupMemberMapper.insert(member);
        
        log.info("圈子创建成功: {}", group.getId());
        return group;
    }

    /**
     * 获取用户圈子列表
     */
    public List<Group> getUserGroups(String userId) {
        List<String> groupIds = groupMemberMapper.selectGroupIdsByUserId(userId);
        if (groupIds.isEmpty()) {
            return new ArrayList<>();
        }
        
        List<Group> groups = new ArrayList<>();
        for (String groupId : groupIds) {
            Group group = groupMapper.selectById(groupId);
            if (group != null) {
                groups.add(group);
            }
        }
        
        return groups;
    }

    /**
     * 获取圈子详情
     */
    public Group getGroup(String userId, String groupId) {
        Group group = groupMapper.selectById(groupId);
        if (group == null) {
            throw new RuntimeException("圈子不存在");
        }
        
        // 验证权限
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        
        return group;
    }

    /**
     * 通过邀请码加入圈子
     */
    @Transactional
    public Group joinByInviteCode(String userId, String inviteCode) {
        Group group = groupMapper.selectByInviteCode(inviteCode);
        if (group == null) {
            throw new RuntimeException("邀请码无效或已过期");
        }
        
        // 检查是否已加入
        int count = groupMemberMapper.checkMember(group.getId(), userId);
        if (count > 0) {
            throw new RuntimeException("您已加入该圈子");
        }
        
        // 添加成员
        GroupMember member = new GroupMember();
        member.setGroupId(group.getId());
        member.setUserId(userId);
        member.setJoinedAt(LocalDateTime.now());
        groupMemberMapper.insert(member);
        
        // 更新圈子成员数量
        group.setMemberCount(group.getMemberCount() + 1);
        String members = group.getMembers();
        if (members != null && members.endsWith("]")) {
            members = members.substring(0, members.length() - 1) + ",\"" + userId + "\"]";
        } else {
            members = "[\"" + userId + "\"]";
        }
        group.setMembers(members);
        group.setUpdatedAt(LocalDateTime.now());
        groupMapper.updateById(group);
        
        log.info("用户 {} 加入圈子 {}", userId, group.getId());
        return group;
    }

    /**
     * 生成新的邀请码
     */
    @Transactional
    public Group regenerateInviteCode(String userId, String groupId) {
        Group group = groupMapper.selectById(groupId);
        if (group == null) {
            throw new RuntimeException("圈子不存在");
        }
        
        // 验证权限（只有圈子成员可以生成邀请码）
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        
        group.setInviteCode(generateInviteCode());
        group.setInviteExpireAt(LocalDateTime.now().plusDays(7));
        group.setUpdatedAt(LocalDateTime.now());
        groupMapper.updateById(group);
        
        log.info("圈子 {} 邀请码已更新", groupId);
        return group;
    }

    /**
     * 获取圈子成员列表
     */
    public List<User> getGroupMembers(String userId, String groupId) {
        Group group = groupMapper.selectById(groupId);
        if (group == null) {
            throw new RuntimeException("圈子不存在");
        }
        
        // 验证权限
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        
        // 从members字段解析用户ID列表
        String members = group.getMembers();
        if (members == null || members.isEmpty()) {
            return new ArrayList<>();
        }
        
        // 简单解析JSON数组
        List<String> userIds = parseMembersJson(members);
        List<User> users = new ArrayList<>();
        
        for (String uid : userIds) {
            User user = userMapper.selectById(uid);
            if (user != null) {
                users.add(user);
            }
        }
        
        return users;
    }

    /**
     * 解析members JSON
     */
    private List<String> parseMembersJson(String json) {
        List<String> result = new ArrayList<>();
        if (json != null && json.startsWith("[") && json.endsWith("]")) {
            String content = json.substring(1, json.length() - 1);
            String[] parts = content.split(",");
            for (String part : parts) {
                String userId = part.trim().replace("\"", "");
                if (!userId.isEmpty()) {
                    result.add(userId);
                }
            }
        }
        return result;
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