package com.example.timesync.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.timesync.entity.Task;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 任务数据访问接口
 */
@Mapper
public interface TaskMapper extends BaseMapper<Task> {

    /**
     * 根据圈子ID和日期查询任务列表
     */
    @Select("SELECT * FROM tasks WHERE group_id = #{groupId} AND date = #{date} AND is_visible = 1 ORDER BY start_time")
    List<Task> selectByGroupAndDate(@Param("groupId") String groupId, @Param("date") String date);

    /**
     * 根据用户ID查询任务列表
     */
    @Select("SELECT * FROM tasks WHERE user_id = #{userId} ORDER BY date DESC, start_time")
    List<Task> selectByUserId(@Param("userId") String userId);

    /**
     * 查询用户在指定圈子中的任务
     */
    @Select("SELECT * FROM tasks WHERE user_id = #{userId} AND group_id = #{groupId} ORDER BY date DESC, start_time")
    List<Task> selectByUserIdAndGroupId(@Param("userId") String userId, @Param("groupId") String groupId);
}