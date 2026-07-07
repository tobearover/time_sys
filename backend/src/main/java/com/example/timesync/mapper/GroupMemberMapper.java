package com.example.timesync.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.timesync.entity.GroupMember;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 圈子成员数据访问接口
 */
@Mapper
public interface GroupMemberMapper extends BaseMapper<GroupMember> {

    /**
     * 根据用户ID查询所属圈子ID列表
     */
    @Select("SELECT group_id FROM group_members WHERE user_id = #{userId}")
    List<String> selectGroupIdsByUserId(@Param("userId") String userId);

    /**
     * 检查用户是否是圈子成员
     */
    @Select("SELECT COUNT(*) FROM group_members WHERE group_id = #{groupId} AND user_id = #{userId}")
    int checkMember(@Param("groupId") String groupId, @Param("userId") String userId);
}