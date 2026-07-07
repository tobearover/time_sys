package com.example.timesync.service;

import com.example.timesync.entity.Task;
import com.example.timesync.mapper.GroupMemberMapper;
import com.example.timesync.mapper.TaskMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 任务服务类
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskMapper taskMapper;
    private final GroupMemberMapper groupMemberMapper;

    /**
     * 添加任务
     */
    @Transactional
    public Task addTask(Task task) {
        // 验证用户是否是圈子成员
        int count = groupMemberMapper.checkMember(task.getGroupId(), task.getUserId());
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        
        task.setId("task_" + UUID.randomUUID().toString().replace("-", ""));
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        taskMapper.insert(task);
        
        log.info("任务添加成功: {}", task.getId());
        return task;
    }

    /**
     * 获取任务详情
     */
    public Task getTask(String taskId, String userId) {
        Task task = taskMapper.selectById(taskId);
        if (task == null) {
            throw new RuntimeException("任务不存在");
        }
        
        // 验证权限
        if (!task.getUserId().equals(userId)) {
            // 检查是否是圈子成员且任务可见
            int count = groupMemberMapper.checkMember(task.getGroupId(), userId);
            if (count == 0 || task.getIsVisible() == 0) {
                throw new RuntimeException("无权访问该任务");
            }
        }
        
        return task;
    }

    /**
     * 更新任务
     */
    @Transactional
    public Task updateTask(String taskId, Task updateTask, String userId) {
        Task task = taskMapper.selectById(taskId);
        if (task == null) {
            throw new RuntimeException("任务不存在");
        }
        
        // 验证权限
        if (!task.getUserId().equals(userId)) {
            throw new RuntimeException("无权修改该任务");
        }
        
        updateTask.setId(taskId);
        updateTask.setUserId(task.getUserId());
        updateTask.setGroupId(task.getGroupId());
        updateTask.setCreatedAt(task.getCreatedAt());
        updateTask.setUpdatedAt(LocalDateTime.now());
        taskMapper.updateById(updateTask);
        
        log.info("任务更新成功: {}", taskId);
        return taskMapper.selectById(taskId);
    }

    /**
     * 删除任务
     */
    @Transactional
    public void deleteTask(String taskId, String userId) {
        Task task = taskMapper.selectById(taskId);
        if (task == null) {
            throw new RuntimeException("任务不存在");
        }
        
        // 验证权限
        if (!task.getUserId().equals(userId)) {
            throw new RuntimeException("无权删除该任务");
        }
        
        taskMapper.deleteById(taskId);
        log.info("任务删除成功: {}", taskId);
    }

    /**
     * 获取用户任务列表
     */
    public List<Task> getUserTasks(String userId) {
        return taskMapper.selectByUserId(userId);
    }

    /**
     * 获取用户在指定圈子的任务
     */
    public List<Task> getUserTasksByGroup(String userId, String groupId) {
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        return taskMapper.selectByUserIdAndGroupId(userId, groupId);
    }

    /**
     * 获取圈子任务列表（按日期）
     */
    public List<Task> getGroupTasksByDate(String userId, String groupId, String date) {
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        return taskMapper.selectByGroupAndDate(groupId, date);
    }

    /**
     * 获取时间轴数据
     */
    public Map<String, Object> getTimeline(String userId, String groupId, String date) {
        int count = groupMemberMapper.checkMember(groupId, userId);
        if (count == 0) {
            throw new RuntimeException("您不是该圈子成员");
        }
        
        List<Task> tasks = taskMapper.selectByGroupAndDate(groupId, date);
        
        // 构建时间槽位（7:00-23:00，每30分钟一个槽位）
        Map<String, Object> result = new HashMap<>();
        result.put("tasks", tasks);
        result.put("slots", buildTimeSlots());
        result.put("date", date);
        
        return result;
    }

    /**
     * 构建时间槽位
     */
    private List<String> buildTimeSlots() {
        return List.of(
            "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
            "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
            "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
            "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
            "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
            "22:00", "22:30", "23:00"
        );
    }
}