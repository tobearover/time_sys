package com.example.timesync.controller;

import com.example.timesync.entity.Task;
import com.example.timesync.service.TaskService;
import com.example.timesync.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 任务控制器
 */
@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@Slf4j
public class TaskController {

    private final TaskService taskService;
    private final JwtUtil jwtUtil;

    /**
     * 添加任务
     * POST /api/tasks
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> addTask(
            @RequestHeader("Authorization") String token,
            @RequestBody Task task) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            task.setUserId(openid);
            
            Task result = taskService.addTask(task);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "任务添加成功");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("添加任务失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取任务详情
     * GET /api/tasks/{taskId}
     */
    @GetMapping("/{taskId}")
    public ResponseEntity<Map<String, Object>> getTask(
            @RequestHeader("Authorization") String token,
            @PathVariable String taskId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Task task = taskService.getTask(taskId, openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取任务成功");
            response.put("data", task);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取任务失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 更新任务
     * PUT /api/tasks/{taskId}
     */
    @PutMapping("/{taskId}")
    public ResponseEntity<Map<String, Object>> updateTask(
            @RequestHeader("Authorization") String token,
            @PathVariable String taskId,
            @RequestBody Task task) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Task result = taskService.updateTask(taskId, task, openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "任务更新成功");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("更新任务失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 删除任务
     * DELETE /api/tasks/{taskId}
     */
    @DeleteMapping("/{taskId}")
    public ResponseEntity<Map<String, Object>> deleteTask(
            @RequestHeader("Authorization") String token,
            @PathVariable String taskId) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            taskService.deleteTask(taskId, openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "任务删除成功");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("删除任务失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取用户任务列表
     * GET /api/tasks/user
     */
    @GetMapping("/user")
    public ResponseEntity<Map<String, Object>> getUserTasks(
            @RequestHeader("Authorization") String token) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<Task> tasks = taskService.getUserTasks(openid);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取任务列表成功");
            response.put("data", tasks);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取任务列表失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取圈子任务列表（按日期）
     * GET /api/tasks/group/{groupId}?date=YYYY-MM-DD
     */
    @GetMapping("/group/{groupId}")
    public ResponseEntity<Map<String, Object>> getGroupTasks(
            @RequestHeader("Authorization") String token,
            @PathVariable String groupId,
            @RequestParam String date) {
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            List<Task> tasks = taskService.getGroupTasksByDate(openid, groupId, date);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取圈子任务成功");
            response.put("data", tasks);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取圈子任务失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 获取时间轴数据
     * GET /api/tasks/timeline/{groupId}?date=YYYY-MM-DD
     */
    @GetMapping("/timeline/{groupId}")
    public ResponseEntity<Map<String, Object>> getTimeline(
            @RequestHeader("Authorization") String token,
            @PathVariable String groupId,
            @RequestParam(required = false) String date) {
        
        if (date == null || date.isEmpty()) {
            date = java.time.LocalDate.now().toString();
        }
        
        try {
            String openid = jwtUtil.getOpenidFromToken(token.replace("Bearer ", ""));
            Map<String, Object> result = taskService.getTimeline(openid, groupId, date);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "获取时间轴成功");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("获取时间轴失败", e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }
}