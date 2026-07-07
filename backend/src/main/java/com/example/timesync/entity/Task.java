package com.example.timesync.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 任务实体类
 */
@Data
@TableName("tasks")
public class Task {

    /**
     * 任务ID，格式 task_xxx
     */
    @TableId(type = IdType.INPUT)
    private String id;

    /**
     * 任务创建者openid
     */
    private String userId;

    /**
     * 所属圈子ID
     */
    private String groupId;

    /**
     * 任务标题
     */
    private String title;

    /**
     * 任务日期，格式 YYYY-MM-DD
     */
    private String date;

    /**
     * 开始时间，格式 HH:MM
     */
    private String startTime;

    /**
     * 结束时间，格式 HH:MM
     */
    private String endTime;

    /**
     * 任务类型：work/study/life/sport/rest/other
     */
    private String category = "other";

    /**
     * 显示颜色，十六进制
     */
    private String color;

    /**
     * 图标emoji
     */
    private String icon;

    /**
     * 备注
     */
    private String note;

    /**
     * 子任务，JSON格式
     */
    private String subtasks;

    /**
     * 是否完成：0=未完成，1=完成
     */
    private Integer isDone = 0;

    /**
     * 是否共同任务：0=否，1=是
     */
    private Integer isJoint = 0;

    /**
     * 是否可见：0=私密，1=可见
     */
    private Integer isVisible = 1;

    /**
     * 来源：manual/import/auto
     */
    private String source = "manual";

    /**
     * 来源信息
     */
    private String sourceInfo;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 最后更新时间
     */
    private LocalDateTime updatedAt;
}