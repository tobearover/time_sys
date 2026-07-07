package com.example.timesync.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.timesync.entity.Group;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 圈子数据访问接口
 */
@Mapper
public interface GroupMapper extends BaseMapper<Group> {

    /**
     * 根据邀请码查询圈子
     */
    @Select("SELECT * FROM groups WHERE invite_code = #{inviteCode} AND invite_expire_at > NOW()")
    Group selectByInviteCode(@Param("inviteCode") String inviteCode);
}