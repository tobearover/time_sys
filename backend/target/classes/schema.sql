CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(100) NOT NULL PRIMARY KEY COMMENT '用户ID（微信openid）',
    `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
    `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    `timezone` VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

CREATE INDEX idx_users_created_at ON `users`(`created_at`);

CREATE TABLE IF NOT EXISTS `groups` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT '圈子ID',
    `name` VARCHAR(50) NOT NULL COMMENT '圈子名称',
    `type` VARCHAR(20) NOT NULL DEFAULT 'life' COMMENT '类型：life/study/project/habit',
    `members` TEXT COMMENT '成员openid数组，JSON格式',
    `member_count` INT NOT NULL DEFAULT 1 COMMENT '成员数量',
    `invite_code` VARCHAR(10) NOT NULL UNIQUE COMMENT '邀请码',
    `invite_expire_at` DATETIME DEFAULT NULL COMMENT '邀请码过期时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='圈子表';

CREATE INDEX idx_groups_invite_code ON `groups`(`invite_code`);
CREATE INDEX idx_groups_created_at ON `groups`(`created_at`);

CREATE TABLE IF NOT EXISTS `group_members` (
    `id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    `group_id` VARCHAR(50) NOT NULL COMMENT '圈子ID',
    `user_id` VARCHAR(100) NOT NULL COMMENT '用户ID',
    `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='圈子成员表';

CREATE INDEX idx_group_members_group_id ON `group_members`(`group_id`);
CREATE INDEX idx_group_members_user_id ON `group_members`(`user_id`);
CREATE UNIQUE INDEX idx_group_members_group_user ON `group_members`(`group_id`, `user_id`);

CREATE TABLE IF NOT EXISTS `tasks` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT '任务ID',
    `user_id` VARCHAR(100) NOT NULL COMMENT '用户ID',
    `group_id` VARCHAR(50) NOT NULL COMMENT '圈子ID',
    `title` VARCHAR(200) NOT NULL COMMENT '任务标题',
    `date` VARCHAR(10) COMMENT '任务日期，格式YYYY-MM-DD',
    `start_time` VARCHAR(5) COMMENT '开始时间，格式HH:MM',
    `end_time` VARCHAR(5) COMMENT '结束时间，格式HH:MM',
    `category` VARCHAR(20) NOT NULL DEFAULT 'other' COMMENT '类型：work/study/life/sport/rest/other',
    `color` VARCHAR(20) COMMENT '显示颜色',
    `icon` VARCHAR(20) COMMENT '图标emoji',
    `note` VARCHAR(500) COMMENT '备注',
    `subtasks` TEXT COMMENT '子任务，JSON格式',
    `is_done` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否完成',
    `is_joint` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否共同任务',
    `is_visible` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否可见',
    `source` VARCHAR(20) NOT NULL DEFAULT 'manual' COMMENT '来源',
    `source_info` VARCHAR(255) COMMENT '来源信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

CREATE INDEX idx_tasks_user_id ON `tasks`(`user_id`);
CREATE INDEX idx_tasks_group_id ON `tasks`(`group_id`);
CREATE INDEX idx_tasks_date ON `tasks`(`date`);
CREATE INDEX idx_tasks_is_done ON `tasks`(`is_done`);
CREATE INDEX idx_tasks_category ON `tasks`(`category`);
CREATE INDEX idx_tasks_created_at ON `tasks`(`created_at`);

CREATE TABLE IF NOT EXISTS `notifications` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT '通知ID',
    `user_id` VARCHAR(100) NOT NULL COMMENT '用户ID',
    `type` VARCHAR(20) NOT NULL COMMENT '类型：invite/group_join/task_shared/reminder',
    `title` VARCHAR(100) COMMENT '通知标题',
    `content` VARCHAR(500) NOT NULL COMMENT '通知内容',
    `data` TEXT COMMENT '关联数据，JSON格式',
    `is_read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `expire_at` DATETIME DEFAULT NULL COMMENT '过期时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知表';

CREATE INDEX idx_notifications_user_id ON `notifications`(`user_id`);
CREATE INDEX idx_notifications_is_read ON `notifications`(`is_read`);
CREATE INDEX idx_notifications_type ON `notifications`(`type`);
CREATE INDEX idx_notifications_created_at ON `notifications`(`created_at`);