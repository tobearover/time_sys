# TimeSync 小程序后端部署指南

## 一、服务器架构选择建议

### 方案对比：云开发 vs 独立服务器

| 对比维度 | 微信云开发 | 独立服务器（ECS） |
|---------|-----------|------------------|
| **开发难度** | 低，全托管，无需运维 | 中等，需要配置服务器环境 |
| **成本** | 按需付费，初期成本低 | 固定成本，适合长期运行 |
| **扩展性** | 自动弹性伸缩 | 需要手动配置扩展 |
| **定制化** | 有限制 | 完全自定义 |
| **数据库** | 云数据库（NoSQL） | 支持MySQL等多种数据库 |
| **适合场景** | 快速原型、小型应用 | 中大型应用、需要高性能 |

### 推荐方案

**对于 TimeSync 时间同步小程序：**

1. **初创期/小规模使用**：推荐使用 **腾讯云 Serverless + 云数据库 MySQL**
   - 成本低，按需付费
   - 无需运维，专注业务开发

2. **中大规模使用**：推荐使用 **阿里云/腾讯云 ECS + MySQL**
   - 更高性能和定制化能力
   - 适合大量用户访问

---

## 二、独立服务器部署指南

### 2.1 环境要求

- **操作系统**：Ubuntu 22.04 LTS / CentOS 7+
- **Java 版本**：JDK 21（推荐）
- **数据库**：MySQL 8.0+
- **应用服务器**：内置 Tomcat（Spring Boot 内嵌）

### 2.2 服务器配置建议

| 用户规模 | CPU | 内存 | 存储 | 带宽 |
|---------|-----|------|------|------|
| 小型（<1000用户） | 1核 | 2GB | 40GB SSD | 1Mbps |
| 中型（1000-10000用户） | 2核 | 4GB | 80GB SSD | 5Mbps |
| 大型（>10000用户） | 4核+ | 8GB+ | 100GB+ SSD | 10Mbps+ |

### 2.3 部署步骤

#### 步骤1：安装依赖

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 JDK 21
sudo apt install openjdk-21-jdk -y
java -version

# 安装 MySQL 8.0
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### 步骤2：配置 MySQL

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库和用户
CREATE DATABASE timesync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON timesync.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 导入数据库结构
mysql -u admin -p timesync < schema.sql
```

#### 步骤3：配置应用

修改 `backend/src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/timesync?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
    username: admin
    password: your_password

jwt:
  secret: your_jwt_secret_key_must_be_at_least_32_characters
  expire: 86400000

wechat:
  app-id: your_wechat_app_id
  secret: your_wechat_app_secret
```

#### 步骤4：构建项目

```bash
cd backend
mvn clean package -DskipTests
```

#### 步骤5：启动应用

```bash
# 方式1：直接运行
java -jar target/timesync-backend-1.0.0.jar

# 方式2：后台运行（推荐）
nohup java -jar target/timesync-backend-1.0.0.jar > app.log 2>&1 &

# 查看运行状态
ps aux | grep timesync
```

#### 步骤6：配置 Nginx 反向代理（可选）

```bash
sudo apt install nginx -y

# 创建配置文件
sudo nano /etc/nginx/sites-available/timesync

# 添加以下内容
server {
    listen 80;
    server_name your_domain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# 启用配置
sudo ln -s /etc/nginx/sites-available/timesync /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 三、云开发 Serverless 部署指南

### 3.1 准备工作

1. 注册腾讯云账号
2. 开通云开发服务
3. 创建云开发环境

### 3.2 部署步骤

#### 步骤1：安装 Serverless CLI

```bash
npm install -g serverless
```

#### 步骤2：创建 serverless.yml

```yaml
# serverless.yml
component: springboot
name: timesync-backend

inputs:
  src: ./target/timesync-backend-1.0.0.jar
  region: ap-guangzhou
  functionName: timesync-function
  runtime: Java21
  memorySize: 512
  timeout: 30
  environment:
    SPRING_PROFILES_ACTIVE: prod
    DB_HOST: your_db_host
    DB_PORT: 3306
    DB_NAME: timesync
    DB_USER: admin
    DB_PASSWORD: your_password
```

#### 步骤3：部署

```bash
serverless deploy
```

---

## 四、数据库索引优化说明

### 已优化的索引

| 表名 | 索引名 | 字段 | 用途 |
|-----|-------|------|------|
| user | idx_user_openid | openid | 微信登录查询 |
| user | idx_user_created_at | created_at | 用户注册时间排序 |
| group | idx_group_invite_code | invite_code | 邀请码查询 |
| group_member | idx_group_member_user_id | user_id | 查询用户所属圈子 |
| group_member | idx_group_member_group_user | group_id, user_id | 唯一性约束 |
| task | idx_task_group_due_date | group_id, due_date | 时间轴查询（核心） |
| task | idx_task_user_status | user_id, status | 用户任务状态筛选 |
| notification | idx_notification_user_read | user_id, is_read | 未读通知查询 |

### 索引使用建议

1. **避免全表扫描**：所有查询都应使用索引
2. **复合索引顺序**：将选择性高的字段放在前面
3. **定期维护**：定期执行 `ANALYZE TABLE` 更新统计信息

---

## 五、安全配置建议

### 5.1 数据库安全

- 使用强密码（至少12位，包含大小写字母、数字、特殊字符）
- 限制数据库访问IP
- 定期备份数据库

### 5.2 应用安全

- 使用 HTTPS（配置 SSL 证书）
- 设置合理的 JWT 过期时间
- 验证所有输入参数
- 防止 SQL 注入（MyBatis Plus 已内置防护）

### 5.3 服务器安全

- 禁用 root 远程登录
- 使用防火墙限制端口访问
- 定期更新系统和依赖

---

## 六、性能优化建议

### 6.1 连接池配置

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      idle-timeout: 30000
      connection-timeout: 30000
```

### 6.2 缓存策略

- 使用 Redis 缓存热门数据
- 缓存用户信息和圈子信息
- 设置合理的缓存过期时间

### 6.3 日志配置

```yaml
logging:
  level:
    com.example.timesync: INFO
    org.springframework: WARN
```

---

## 七、监控与运维

### 7.1 日志监控

- 使用 ELK 栈收集和分析日志
- 配置告警规则

### 7.2 性能监控

- 使用 Spring Boot Actuator
- 监控 JVM 内存和线程
- 监控数据库连接池状态

---

## 八、小程序端 API 对接说明

### 8.1 基础配置

修改小程序 `app.js` 中的 API 地址：

```javascript
// app.js
App({
  globalData: {
    apiBaseUrl: 'https://your-domain.com/api'
  }
})
```

### 8.2 登录流程

```javascript
// 登录示例
wx.login({
  success: (res) => {
    wx.request({
      url: `${apiBaseUrl}/login`,
      method: 'POST',
      data: { code: res.code },
      success: (response) => {
        if (response.data.success) {
          // 保存 token
          wx.setStorageSync('token', response.data.data.token);
        }
      }
    });
  }
});
```

### 8.3 请求头配置

```javascript
// 所有请求添加 Authorization 头
const token = wx.getStorageSync('token');
wx.request({
  url: `${apiBaseUrl}/tasks`,
  header: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## 九、常见问题

### Q1：数据库连接失败

**解决方案**：
- 检查数据库服务是否启动
- 确认数据库用户名和密码正确
- 检查防火墙是否允许 3306 端口

### Q2：JWT 验证失败

**解决方案**：
- 确认 JWT secret 配置正确
- 检查 token 是否过期
- 验证 token 格式是否正确

### Q3：小程序无法访问后端

**解决方案**：
- 检查服务器防火墙配置
- 确认域名已备案
- 检查 HTTPS 证书配置

---

## 附录：参考链接

- [Spring Boot 官方文档](https://spring.io/projects/spring-boot)
- [MyBatis Plus 文档](https://baomidou.com/)
- [腾讯云 Serverless 文档](https://cloud.tencent.com/product/scf)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)