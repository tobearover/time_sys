package com.example.timesync.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 通知实体类
 */
@Data
@TableName("notifications")
public class Notification {

    /**
     * 通知ID，格式 notify_xxx
     */
    @TableId(type = IdType.INPUT)
    private String id;

    /**
     * 接收者openid
     */
    private String userId;

    /**
     * 通知类型：invite/group_join/task_shared/reminder
     */
    private String type;

    /**
     * 通知标题
     */
    private String title;

    /**
     * 通知内容
     */
    private String content;

    /**
     * 关联数据，JSON格式
     */
    private String data;

    /**
     * 是否已读：0=未读，1=已读
     */
    private Integer isRead = 0;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 过期时间
     */
    private LocalDateTime expireAt;
}