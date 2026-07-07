package com.example.timesync.service;

import com.example.timesync.entity.User;
import com.example.timesync.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * 用户服务类
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserMapper userMapper;

    /**
     * 获取用户信息
     */
    public User getUser(String userId) {
        return userMapper.selectById(userId);
    }

    /**
     * 更新用户信息
     */
    @Transactional
    public User updateUser(String userId, String nickname, String avatarUrl) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        
        if (nickname != null) {
            user.setNickname(nickname);
        }
        if (avatarUrl != null) {
            user.setAvatar(avatarUrl);
        }
        user.setUpdatedAt(LocalDateTime.now());
        
        userMapper.updateById(user);
        log.info("用户 {} 信息已更新", userId);
        return user;
    }

    /**
     * 更新用户时区
     */
    @Transactional
    public User updateTimezone(String userId, Integer timezoneOffset) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        
        user.setTimezone(timezoneOffset.toString());
        user.setUpdatedAt(LocalDateTime.now());
        userMapper.updateById(user);
        
        log.info("用户 {} 时区已更新为 {}", userId, timezoneOffset);
        return user;
    }
}