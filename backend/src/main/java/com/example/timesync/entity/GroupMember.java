package com.example.timesync.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 圈子成员关系实体类
 */
@Data
@TableName("group_members")
public class GroupMember {

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 圈子ID
     */
    private String groupId;

    /**
     * 用户openid
     */
    private String userId;

    /**
     * 加入时间
     */
    private LocalDateTime joinedAt;
}