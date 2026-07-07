package com.example.timesync.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.timesync.entity.Notification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 通知数据访问接口
 */
@Mapper
public interface NotificationMapper extends BaseMapper<Notification> {

    /**
     * 查询用户未读通知列表
     */
    @Select("SELECT * FROM notifications WHERE user_id = #{userId} AND is_read = 0 AND expire_at > NOW() ORDER BY created_at DESC")
    List<Notification> selectUnreadByUserId(@Param("userId") String userId);

    /**
     * 查询用户所有通知列表
     */
    @Select("SELECT * FROM notifications WHERE user_id = #{userId} AND expire_at > NOW() ORDER BY created_at DESC")
    List<Notification> selectByUserId(@Param("userId") String userId);

    /**
     * 标记通知为已读
     */
    @Update("UPDATE notifications SET is_read = 1 WHERE user_id = #{userId}")
    int markAllAsRead(@Param("userId") String userId);
}