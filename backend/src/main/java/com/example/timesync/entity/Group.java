package com.example.timesync.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 圈子实体类
 */
@Data
@TableName("`groups`")
public class Group {

    /**
     * 圈子ID，格式 group_xxx
     */
    @TableId(type = IdType.INPUT)
    private String id;

    /**
     * 圈子名称
     */
    private String name;

    /**
     * 类型：life/study/project/habit
     */
    private String type;

    /**
     * 成员openid数组，JSON格式
     */
    private String members;

    /**
     * 成员数量
     */
    private Integer memberCount = 1;

    /**
     * 6位邀请码（字母数字）
     */
    private String inviteCode;

    /**
     * 邀请码过期时间
     */
    private LocalDateTime inviteExpireAt;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 最后更新时间
     */
    private LocalDateTime updatedAt;
}